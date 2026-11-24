using CalcCheck.Core.Abstractions;

namespace CalcCheck.Core.Lexing;

/// <summary>
/// Bộ phân tích từ vựng tự cài đặt bằng DFA tường minh (SDD Mục 2.2).
/// Không dùng thư viện ngoài; triển khai đầy đủ trạng thái q0_START, q1_INT, q2_DOT_PENDING, q3_FLOAT, q4_SINGLE_OP, qE_LEX_ERROR.
/// </summary>
public sealed class DfaLexer : ILexer
{
    private enum LexerState
    {
        q0_START,
        q1_INT,
        q2_DOT_PENDING,
        q3_FLOAT,
        q4_SINGLE_OP,
        qE_LEX_ERROR
    }

    public LexResult Tokenize(string expression)
    {
        if (expression is null)
        {
            return LexResult.Failure("Biểu thức đầu vào không được null.", 0);
        }

        var tokens = new List<Token>();
        var i = 0;
        var n = expression.Length;

        while (i < n)
        {
            var state = LexerState.q0_START;
            var ch = expression[i];

            // Bỏ qua khoảng trắng tại q0_START
            if (char.IsWhiteSpace(ch))
            {
                i++;
                continue;
            }

            var startPos = i;

            // Nhánh 1: Nhận dạng NUM theo Regex [0-9]+(\.[0-9]+)?
            if (char.IsDigit(ch))
            {
                state = LexerState.q1_INT;
                i++;

                while (i < n && char.IsDigit(expression[i]))
                {
                    i++;
                }

                // Gặp dấu thập phân '.' → chuyển sang trạng thái trung gian q2_DOT_PENDING (không chấp nhận)
                if (i < n && expression[i] == '.')
                {
                    state = LexerState.q2_DOT_PENDING;
                    var dotPos = i;
                    i++;

                    if (i >= n || !char.IsDigit(expression[i]))
                    {
                        state = LexerState.qE_LEX_ERROR;
                        return LexResult.Failure(
                            $"Lỗi từ vựng [{state}]: thiếu chữ số sau dấu thập phân '.' tại vị trí {dotPos}.",
                            dotPos,
                            tokens);
                    }

                    state = LexerState.q3_FLOAT;
                    while (i < n && char.IsDigit(expression[i]))
                    {
                        i++;
                    }

                    // Nếu gặp dấu '.' thứ hai (vd: 12.3.4) → trạng thái bẫy qE_LEX_ERROR
                    if (i < n && expression[i] == '.')
                    {
                        state = LexerState.qE_LEX_ERROR;
                        return LexResult.Failure(
                            $"Lỗi từ vựng [{state}]: số thực chứa nhiều hơn một dấu '.' tại vị trí {i}.",
                            i,
                            tokens);
                    }
                }

                if (state is LexerState.q1_INT or LexerState.q3_FLOAT)
                {
                    var lexeme = expression[startPos..i];
                    tokens.Add(new Token(TokenType.NUM, lexeme, startPos));
                }
                continue;
            }

            // Nhánh 2: Nhận dạng toán tử & dấu ngoặc đơn ký tự (q4_SINGLE_OP)
            TokenType? singleToken = ch switch
            {
                '+' => TokenType.PLUS,
                '-' => TokenType.MINUS,
                '*' => TokenType.MUL,
                '/' => TokenType.DIV,
                '^' => TokenType.POW,
                '(' => TokenType.LPAREN,
                ')' => TokenType.RPAREN,
                _ => null
            };

            if (singleToken is not null)
            {
                state = LexerState.q4_SINGLE_OP;
                if (state == LexerState.q4_SINGLE_OP)
                {
                    tokens.Add(new Token(singleToken.Value, ch.ToString(), startPos));
                }
                i++;
                continue;
            }

            // Nhánh 3: Ký tự lạ hoặc dấu '.' đứng đầu không có phần nguyên → qE_LEX_ERROR
            state = LexerState.qE_LEX_ERROR;
            return LexResult.Failure(
                $"Lỗi từ vựng [{state}]: ký tự không hợp lệ '{ch}' tại vị trí {startPos}.",
                startPos,
                tokens);
        }

        tokens.Add(new Token(TokenType.EOF, "$", n));
        return LexResult.Ok(tokens);
    }
}
