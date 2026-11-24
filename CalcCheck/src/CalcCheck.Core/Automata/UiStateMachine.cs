using System.Text;
using CalcCheck.Core.Abstractions;

namespace CalcCheck.Core.Automata;

/// <summary>
/// Cài đặt tường minh UI Control DFA 8 trạng thái × 9 sự kiện theo SDD Mục 2.1.
/// Bảo đảm các tính chất P1 (Reachability), P2 (Resettable), P3 (Determinism & Totality).
/// </summary>
public sealed class UiStateMachine : IUIFiniteAutomaton
{
    private readonly StringBuilder _buffer = new();
    private readonly List<TransitionRecord> _history = new();
    private string _lastResult = "0";
    private int _stepCounter;

    public UiState CurrentState { get; private set; } = UiState.S0_INIT;
    public string CurrentExpression => _buffer.ToString();
    public IReadOnlyList<TransitionRecord> History => _history;

    public UiTransitionResult Dispatch(InputEvent evt, string payload = "")
    {
        var from = CurrentState;

        // Tính chất P2: CLEAR (AC) luôn đưa mọi trạng thái về S0_INIT trong đúng 1 bước.
        if (evt == InputEvent.CLEAR)
        {
            _buffer.Clear();
            _lastResult = "0";
            CurrentState = UiState.S0_INIT;
            Record(from, evt, "AC", CurrentState, true, "Đặt lại về trạng thái khởi tạo S0_INIT");
            return new UiTransitionResult(from, CurrentState, CurrentExpression, true, false, "Reset AC");
        }

        // Xử lý BACKSPACE bằng Re-simulation từ S0_INIT để đảm bảo trạng thái khớp 100% chuỗi.
        if (evt == InputEvent.BACKSPACE)
        {
            return HandleBackspace(from);
        }

        // Xử lý sự kiện EQUALS: báo cho CalculatorEngine chạy Pipeline Lex → Parse → Eval.
        if (evt == InputEvent.EQUALS)
        {
            return HandleEqualsRequest(from);
        }

        return from switch
        {
            UiState.S0_INIT => HandleFromInit(from, evt, payload),
            UiState.S1_NUM_INT => HandleFromNumInt(from, evt, payload),
            UiState.S2_NUM_DEC => HandleFromNumDec(from, evt, payload),
            UiState.S3_OP => HandleFromOp(from, evt, payload),
            UiState.S4_OPEN_PAREN => HandleFromOpenParen(from, evt, payload),
            UiState.S5_CLOSE_PAREN => HandleFromCloseParen(from, evt, payload),
            UiState.S6_RESULT => HandleFromResult(from, evt, payload),
            UiState.S7_ERROR => HandleFromError(from, evt, payload),
            _ => Ignore(from, evt, payload, "Trạng thái không xác định")
        };
    }

    public void ForceError(string message)
    {
        var from = CurrentState;
        CurrentState = UiState.S7_ERROR;
        Record(from, InputEvent.EQUALS, "=", UiState.S7_ERROR, false, $"Pipeline lỗi → S7_ERROR: {message}");
    }

    public void SetResult(string formattedResult)
    {
        var from = CurrentState;
        _lastResult = formattedResult;
        CurrentState = UiState.S6_RESULT;
        Record(from, InputEvent.EQUALS, "=", UiState.S6_RESULT, true, $"Tính thành công → S6_RESULT ({formattedResult})");
    }

    public void LoadRawExpression(string expression)
    {
        _buffer.Clear();
        _buffer.Append(expression);
        var from = CurrentState;
        CurrentState = ReSimulate(expression);
        Record(from, InputEvent.CLEAR, "PRESET", CurrentState, true, $"Nạp biểu thức mẫu: {expression}");
    }

    /// <summary>
    /// Mô phỏng lại chuỗi ký tự từ S0_INIT (dùng cho BACKSPACE và đồng bộ biểu thức mẫu).
    /// </summary>
    public UiState ReSimulate(string expression)
    {
        var trimmed = expression.Trim();
        if (trimmed.Length == 0)
        {
            return UiState.S0_INIT;
        }

        var state = UiState.S0_INIT;
        foreach (var ch in trimmed)
        {
            if (char.IsWhiteSpace(ch))
            {
                continue;
            }

            if (char.IsDigit(ch))
            {
                state = state == UiState.S2_NUM_DEC ? UiState.S2_NUM_DEC : UiState.S1_NUM_INT;
            }
            else if (ch == '.')
            {
                state = UiState.S2_NUM_DEC;
            }
            else if (ch is '+' or '-' or '*' or '/' or '^')
            {
                state = UiState.S3_OP;
            }
            else if (ch == '(')
            {
                state = UiState.S4_OPEN_PAREN;
            }
            else if (ch == ')')
            {
                state = UiState.S5_CLOSE_PAREN;
            }
            else
            {
                // Ký tự lạ (vd từ preset lỗi từ vựng): giữ trạng thái gần nhất để Lexer bắt lỗi khi nhấn '='
                state = UiState.S1_NUM_INT;
            }
        }

        return state;
    }

    private UiTransitionResult HandleBackspace(UiState from)
    {
        if (from is UiState.S0_INIT or UiState.S6_RESULT or UiState.S7_ERROR)
        {
            _buffer.Clear();
            CurrentState = UiState.S0_INIT;
            var note = from == UiState.S0_INIT ? "Biểu thức đang rỗng" : "Xóa về S0_INIT";
            Record(from, InputEvent.BACKSPACE, "⌫", CurrentState, from != UiState.S0_INIT, note);
            return new UiTransitionResult(from, CurrentState, CurrentExpression, from != UiState.S0_INIT, false, note);
        }

        if (_buffer.Length > 0)
        {
            _buffer.Length--;
        }

        CurrentState = ReSimulate(CurrentExpression);
        var msg = $"Xóa 1 ký tự & Re-simulate → {CurrentState}";
        Record(from, InputEvent.BACKSPACE, "⌫", CurrentState, true, msg);
        return new UiTransitionResult(from, CurrentState, CurrentExpression, true, false, msg);
    }

    private UiTransitionResult HandleEqualsRequest(UiState from)
    {
        if (from is UiState.S0_INIT or UiState.S7_ERROR)
        {
            return Ignore(from, InputEvent.EQUALS, "=", "Không có biểu thức hợp lệ để tính");
        }

        if (from == UiState.S6_RESULT)
        {
            return Ignore(from, InputEvent.EQUALS, "=", "Đang hiển thị kết quả");
        }

        // Ở S1, S2, S3, S4, S5 đều cho chạy Pipeline để hoặc tính kết quả (S6_RESULT) hoặc sinh phản ví dụ lỗi (S7_ERROR).
        return new UiTransitionResult(from, from, CurrentExpression, true, true, "Kích hoạt Pipeline Lex → Parse LL(1) → Eval");
    }

    private UiTransitionResult HandleFromInit(UiState from, InputEvent evt, string payload) => evt switch
    {
        InputEvent.DIGIT => AppendAndMove(from, evt, payload, payload, UiState.S1_NUM_INT, "Bắt đầu nhập số nguyên"),
        InputEvent.DOT => AppendAndMove(from, evt, ".", "0.", UiState.S2_NUM_DEC, "Tự bổ sung '0.' khi bắt đầu bằng dấu thập phân"),
        InputEvent.MINUS => AppendAndMove(from, evt, "-", "-", UiState.S3_OP, "Bắt đầu bằng dấu âm một ngôi"),
        InputEvent.LPAREN => AppendAndMove(from, evt, "(", "(", UiState.S4_OPEN_PAREN, "Mở ngoặc biểu thức"),
        _ => Ignore(from, evt, payload, $"Chặn '{payload}' tại S0_INIT")
    };

    private UiTransitionResult HandleFromNumInt(UiState from, InputEvent evt, string payload) => evt switch
    {
        InputEvent.DIGIT => AppendAndMove(from, evt, payload, payload, UiState.S1_NUM_INT, "Tiếp tục nhập chữ số nguyên"),
        InputEvent.DOT => AppendAndMove(from, evt, ".", ".", UiState.S2_NUM_DEC, "Chuyển sang nhập phần thập phân"),
        InputEvent.BIN_OP => AppendAndMove(from, evt, payload, payload, UiState.S3_OP, $"Nhập toán tử hai ngôi '{payload}'"),
        InputEvent.MINUS => AppendAndMove(from, evt, "-", "-", UiState.S3_OP, "Nhập phép trừ '-'"),
        InputEvent.RPAREN => AppendAndMove(from, evt, ")", ")", UiState.S5_CLOSE_PAREN, "Đóng ngoặc (kiểm tra cân bằng ở tầng CFG)"),
        _ => Ignore(from, evt, payload, $"Chặn '{payload}' ngay sau số nguyên")
    };

    private UiTransitionResult HandleFromNumDec(UiState from, InputEvent evt, string payload) => evt switch
    {
        InputEvent.DIGIT => AppendAndMove(from, evt, payload, payload, UiState.S2_NUM_DEC, "Tiếp tục nhập chữ số thập phân"),
        InputEvent.DOT => Ignore(from, evt, ".", "Chặn dấu '.' thứ hai trên cùng toán hạng (DFA Guard)"),
        InputEvent.BIN_OP => AppendAndMove(from, evt, payload, payload, UiState.S3_OP, $"Nhập toán tử hai ngôi '{payload}'"),
        InputEvent.MINUS => AppendAndMove(from, evt, "-", "-", UiState.S3_OP, "Nhập phép trừ '-'"),
        InputEvent.RPAREN => AppendAndMove(from, evt, ")", ")", UiState.S5_CLOSE_PAREN, "Đóng ngoặc"),
        _ => Ignore(from, evt, payload, $"Chặn '{payload}' tại S2_NUM_DEC")
    };

    private UiTransitionResult HandleFromOp(UiState from, InputEvent evt, string payload)
    {
        switch (evt)
        {
            case InputEvent.DIGIT:
                return AppendAndMove(from, evt, payload, payload, UiState.S1_NUM_INT, "Nhập toán hạng mới sau toán tử");
            case InputEvent.DOT:
                return AppendAndMove(from, evt, ".", "0.", UiState.S2_NUM_DEC, "Tự bổ sung '0.' sau toán tử");
            case InputEvent.LPAREN:
                return AppendAndMove(from, evt, "(", "(", UiState.S4_OPEN_PAREN, "Mở ngoặc sau toán tử");
            case InputEvent.BIN_OP:
                // Chỉ thay toán tử liền trước nếu trước toán tử đó là một toán hạng (tránh biến '(-' thành '(*').
                if (_buffer.Length >= 2 && (char.IsDigit(_buffer[^2]) || _buffer[^2] == ')'))
                {
                    var oldOp = _buffer[^1];
                    _buffer[^1] = payload[0];
                    CurrentState = UiState.S3_OP;
                    var note = $"Thay toán tử '{oldOp}' bằng '{payload}' (tránh lặp toán tử)";
                    Record(from, evt, payload, CurrentState, true, note);
                    return new UiTransitionResult(from, CurrentState, CurrentExpression, true, false, note);
                }

                return Ignore(from, evt, payload, $"Chặn toán tử '{payload}' sau dấu âm/ngoặc mở");

            case InputEvent.MINUS:
                // Cho phép dấu âm một ngôi sau toán tử (vd: 5*-3, 2^-3, 5--2) nhưng tránh lặp 3 dấu trừ '---'.
                if (_buffer.Length >= 2 && _buffer[^1] == '-' && _buffer[^2] == '-')
                {
                    return Ignore(from, evt, "-", "Chặn lặp quá 2 dấu '-' liên tiếp");
                }

                return AppendAndMove(from, evt, "-", "-", UiState.S3_OP, "Nhập dấu âm một ngôi sau toán tử");

            default:
                return Ignore(from, evt, payload, $"Chặn '{payload}' ngay sau toán tử");
        }
    }

    private UiTransitionResult HandleFromOpenParen(UiState from, InputEvent evt, string payload) => evt switch
    {
        InputEvent.DIGIT => AppendAndMove(from, evt, payload, payload, UiState.S1_NUM_INT, "Nhập số trong ngoặc"),
        InputEvent.DOT => AppendAndMove(from, evt, ".", "0.", UiState.S2_NUM_DEC, "Tự bổ sung '0.' trong ngoặc"),
        InputEvent.MINUS => AppendAndMove(from, evt, "-", "-", UiState.S3_OP, "Nhập dấu âm một ngôi trong ngoặc"),
        InputEvent.LPAREN => AppendAndMove(from, evt, "(", "(", UiState.S4_OPEN_PAREN, "Mở ngoặc lồng nhau"),
        _ => Ignore(from, evt, payload, $"Chặn '{payload}' ngay sau '('")
    };

    private UiTransitionResult HandleFromCloseParen(UiState from, InputEvent evt, string payload) => evt switch
    {
        InputEvent.BIN_OP => AppendAndMove(from, evt, payload, payload, UiState.S3_OP, $"Nhập toán tử '{payload}' sau ')'"),
        InputEvent.MINUS => AppendAndMove(from, evt, "-", "-", UiState.S3_OP, "Nhập phép trừ '-' sau ')'"),
        InputEvent.RPAREN => AppendAndMove(from, evt, ")", ")", UiState.S5_CLOSE_PAREN, "Đóng ngoặc lồng nhau"),
        _ => Ignore(from, evt, payload, $"Cần toán tử trước '{payload}' sau dấu ')'")
    };

    private UiTransitionResult HandleFromResult(UiState from, InputEvent evt, string payload) => evt switch
    {
        InputEvent.DIGIT => ResetAndAppend(from, evt, payload, payload, UiState.S1_NUM_INT, "Bắt đầu biểu thức mới từ S6_RESULT"),
        InputEvent.DOT => ResetAndAppend(from, evt, ".", "0.", UiState.S2_NUM_DEC, "Bắt đầu số thập phân mới '0.'"),
        InputEvent.LPAREN => ResetAndAppend(from, evt, "(", "(", UiState.S4_OPEN_PAREN, "Bắt đầu ngoặc mới từ S6_RESULT"),
        InputEvent.BIN_OP => ContinueFromAnswer(from, evt, payload, $"Nối tiếp kết quả ({_lastResult}) với '{payload}'"),
        InputEvent.MINUS => ContinueFromAnswer(from, evt, "-", $"Nối tiếp kết quả ({_lastResult}) với '-'"),
        _ => Ignore(from, evt, payload, $"Bỏ qua '{payload}' tại S6_RESULT")
    };

    private UiTransitionResult HandleFromError(UiState from, InputEvent evt, string payload) => evt switch
    {
        InputEvent.DIGIT => ResetAndAppend(from, evt, payload, payload, UiState.S1_NUM_INT, "Tự phục hồi từ S7_ERROR với số mới"),
        InputEvent.DOT => ResetAndAppend(from, evt, ".", "0.", UiState.S2_NUM_DEC, "Tự phục hồi từ S7_ERROR với '0.'"),
        InputEvent.MINUS => ResetAndAppend(from, evt, "-", "-", UiState.S3_OP, "Tự phục hồi từ S7_ERROR với dấu âm '-'"),
        InputEvent.LPAREN => ResetAndAppend(from, evt, "(", "(", UiState.S4_OPEN_PAREN, "Tự phục hồi từ S7_ERROR với '('"),
        _ => Ignore(from, evt, payload, "Đang ở trạng thái bẫy S7_ERROR — nhấn AC hoặc nhập số mới")
    };

    private UiTransitionResult AppendAndMove(UiState from, InputEvent evt, string payload, string textToAppend, UiState to, string note)
    {
        _buffer.Append(textToAppend);
        CurrentState = to;
        Record(from, evt, payload, to, true, note);
        return new UiTransitionResult(from, to, CurrentExpression, true, false, note);
    }

    private UiTransitionResult ResetAndAppend(UiState from, InputEvent evt, string payload, string textToAppend, UiState to, string note)
    {
        _buffer.Clear();
        _buffer.Append(textToAppend);
        CurrentState = to;
        Record(from, evt, payload, to, true, note);
        return new UiTransitionResult(from, to, CurrentExpression, true, false, note);
    }

    private UiTransitionResult ContinueFromAnswer(UiState from, InputEvent evt, string opPayload, string note)
    {
        _buffer.Clear();
        if (opPayload == "^" && _lastResult.StartsWith('-'))
        {
            _buffer.Append('(').Append(_lastResult).Append(')');
        }
        else
        {
            _buffer.Append(_lastResult);
        }

        _buffer.Append(opPayload);
        CurrentState = UiState.S3_OP;
        Record(from, evt, opPayload, CurrentState, true, note);
        return new UiTransitionResult(from, CurrentState, CurrentExpression, true, false, note);
    }

    private UiTransitionResult Ignore(UiState from, InputEvent evt, string payload, string note)
    {
        Record(from, evt, payload, from, false, note);
        return new UiTransitionResult(from, from, CurrentExpression, false, false, note);
    }

    private void Record(UiState from, InputEvent evt, string payload, UiState to, bool accepted, string note)
    {
        _stepCounter++;
        _history.Add(new TransitionRecord(_stepCounter, from, evt, payload, to, accepted, note));
    }
}
