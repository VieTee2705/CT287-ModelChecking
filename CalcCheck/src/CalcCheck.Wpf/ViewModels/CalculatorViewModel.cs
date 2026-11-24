using System.Collections.ObjectModel;
using System.Windows.Input;
using CalcCheck.Core.Abstractions;
using CalcCheck.Core.Automata;
using CalcCheck.Core.Engine;
using CalcCheck.Core.Lexing;
using CalcCheck.Core.Parsing;
using CalcCheck.Wpf.Commands;

namespace CalcCheck.Wpf.ViewModels;

public sealed record TokenDisplayRow(int Index, string Type, string Lexeme, int Position);

public sealed class CalculatorViewModel : ViewModelBase
{
    private readonly ICalculatorEngine _engine;

    private string _displayExpression = string.Empty;
    private string _displayResult = "0";
    private UiState _currentState = UiState.S0_INIT;
    private string _stateDescription = "S0_INIT — Trạng thái khởi tạo, sẵn sàng nhận biểu thức mới.";
    private string? _errorMessage;
    private bool _isInspectorVisible = true;
    private PresetDemo? _selectedPreset;
    private string _timingSummary = "Sẵn sàng | Zero-Eval Engine: Pure DFA + LL(1) O(n)";

    public string DisplayExpression
    {
        get => _displayExpression;
        private set => SetProperty(ref _displayExpression, value);
    }

    public string DisplayResult
    {
        get => _displayResult;
        private set => SetProperty(ref _displayResult, value);
    }

    public UiState CurrentState
    {
        get => _currentState;
        private set
        {
            if (SetProperty(ref _currentState, value))
            {
                StateDescription = DescribeState(value);
            }
        }
    }

    public string StateDescription
    {
        get => _stateDescription;
        private set => SetProperty(ref _stateDescription, value);
    }

    public string? ErrorMessage
    {
        get => _errorMessage;
        private set => SetProperty(ref _errorMessage, value);
    }

    public bool IsInspectorVisible
    {
        get => _isInspectorVisible;
        set
        {
            if (SetProperty(ref _isInspectorVisible, value))
            {
                OnPropertyChanged(nameof(InspectorToggleLabel));
            }
        }
    }

    public string InspectorToggleLabel => IsInspectorVisible ? "Inspector Mode: ON" : "Inspector Mode: OFF";

    public PresetDemo? SelectedPreset
    {
        get => _selectedPreset;
        set => SetProperty(ref _selectedPreset, value);
    }

    public string TimingSummary
    {
        get => _timingSummary;
        private set => SetProperty(ref _timingSummary, value);
    }

    public IReadOnlyList<PresetDemo> Presets => _engine.Presets;
    public IReadOnlyList<FirstFollowRow> FirstFollowRows { get; }

    public ObservableCollection<TransitionRecord> DfaHistory { get; } = new();
    public ObservableCollection<TokenDisplayRow> Tokens { get; } = new();
    public ObservableCollection<ParseTraceStep> LL1Trace { get; } = new();
    public ObservableCollection<AstTreeNodeViewModel> AstRoots { get; } = new();

    public ICommand KeyPressCommand { get; }
    public ICommand ToggleInspectorCommand { get; }
    public ICommand RunSelectedPresetCommand { get; }

    public CalculatorViewModel() : this(new CalculatorEngine())
    {
    }

    public CalculatorViewModel(ICalculatorEngine engine)
    {
        _engine = engine ?? throw new ArgumentNullException(nameof(engine));
        FirstFollowRows = _engine.Grammar.GetFirstFollowSummary();
        SelectedPreset = _engine.Presets.FirstOrDefault();

        KeyPressCommand = new RelayCommand(p => HandleKeyParameter(p?.ToString() ?? string.Empty));
        ToggleInspectorCommand = new RelayCommand(_ => IsInspectorVisible = !IsInspectorVisible);
        RunSelectedPresetCommand = new RelayCommand(_ =>
        {
            if (SelectedPreset is not null)
            {
                ApplySnapshot(_engine.RunPreset(SelectedPreset));
            }
        });

        ApplySnapshot(_engine.CurrentSnapshot);
    }

    public void SendEvent(InputEvent evt, string payload = "") =>
        ApplySnapshot(_engine.HandleInput(evt, payload));

    private void HandleKeyParameter(string key)
    {
        switch (key)
        {
            case "AC":
                SendEvent(InputEvent.CLEAR, "AC");
                break;
            case "BACK":
                SendEvent(InputEvent.BACKSPACE, "⌫");
                break;
            case "=":
                SendEvent(InputEvent.EQUALS, "=");
                break;
            case ".":
                SendEvent(InputEvent.DOT, ".");
                break;
            case "-":
                SendEvent(InputEvent.MINUS, "-");
                break;
            case "+" or "*" or "/" or "^":
                SendEvent(InputEvent.BIN_OP, key);
                break;
            case "(":
                SendEvent(InputEvent.LPAREN, "(");
                break;
            case ")":
                SendEvent(InputEvent.RPAREN, ")");
                break;
            default:
                if (key.Length == 1 && char.IsDigit(key[0]))
                {
                    SendEvent(InputEvent.DIGIT, key);
                }
                break;
        }
    }

    private void ApplySnapshot(EngineSnapshot snapshot)
    {
        DisplayExpression = string.IsNullOrEmpty(snapshot.Expression) ? "Nhập biểu thức..." : snapshot.Expression;
        DisplayResult = snapshot.DisplayValue;
        CurrentState = snapshot.CurrentState;
        ErrorMessage = snapshot.ErrorMessage;

        // Cập nhật bảng lịch sử UI DFA (hiển thị mới nhất ở cuối)
        DfaHistory.Clear();
        foreach (var item in snapshot.DfaHistory)
        {
            DfaHistory.Add(item);
        }

        // Cập nhật danh sách Token từ DfaLexer
        Tokens.Clear();
        for (var i = 0; i < snapshot.Tokens.Count; i++)
        {
            var tok = snapshot.Tokens[i];
            Tokens.Add(new TokenDisplayRow(i + 1, tok.Type.ToString(), tok.Lexeme, tok.Position));
        }

        // Cập nhật vết ngăn xếp LL(1)
        LL1Trace.Clear();
        foreach (var step in snapshot.LL1Trace)
        {
            LL1Trace.Add(step);
        }

        // Cập nhật cây AST
        AstRoots.Clear();
        if (snapshot.AstRoot is not null)
        {
            AstRoots.Add(AstTreeNodeViewModel.FromAst(snapshot.AstRoot, snapshot.AstNodeValues));
        }

        // Cập nhật thanh trạng thái hiệu năng O(n)
        var t = snapshot.Timing;
        var status = snapshot.CurrentState == UiState.S7_ERROR ? "LỖI [S7_ERROR]" : "OK";
        TimingSummary =
            $"Trạng thái: {status} | O(n) — Lex: {t.LexMs:F3} ms | Parse LL(1): {t.ParseMs:F3} ms | Eval: {t.EvalMs:F3} ms | Zero-Eval Engine";
    }

    private static string DescribeState(UiState state) => state switch
    {
        UiState.S0_INIT => "S0_INIT — Trạng thái khởi tạo, sẵn sàng nhận số, '(', '-' hoặc '0.'.",
        UiState.S1_NUM_INT => "S1_NUM_INT — Đang nhập phần nguyên toán hạng số.",
        UiState.S2_NUM_DEC => "S2_NUM_DEC — Đang nhập phần thập phân (DFA chặn dấu '.' thứ hai).",
        UiState.S3_OP => "S3_OP — Vừa nhập toán tử; chờ toán hạng số, '(' hoặc dấu âm '-'.",
        UiState.S4_OPEN_PAREN => "S4_OPEN_PAREN — Vừa mở ngoặc '('; chờ biểu thức bên trong.",
        UiState.S5_CLOSE_PAREN => "S5_CLOSE_PAREN — Vừa đóng ngoặc ')'; chờ toán tử, ')' hoặc '='.",
        UiState.S6_RESULT => "S6_RESULT — Đã tính thành công! Nhấn số để làm mới, nhấn toán tử để nối Ans.",
        UiState.S7_ERROR => "S7_ERROR — Trạng thái bẫy an toàn! Nhấn AC hoặc số mới để phục hồi sạch.",
        _ => state.ToString()
    };
}
