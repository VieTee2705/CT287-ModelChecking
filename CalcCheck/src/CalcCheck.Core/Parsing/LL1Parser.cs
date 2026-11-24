using System.Globalization;
using CalcCheck.Core.Abstractions;
using CalcCheck.Core.Lexing;

namespace CalcCheck.Core.Parsing;

public sealed record ParseTraceStep(
    int Step,
    string StackSnapshot,
    string RemainingInput,
    string Action);

public sealed record ParseResult(
    bool Success,
    AstNode? AstRoot,
    IReadOnlyList<ParseTraceStep> Trace,
    string? ErrorMessage = null,
    int? ErrorPosition = null)
{
    public static ParseResult Ok(AstNode root, IReadOnlyList<ParseTraceStep> trace) =>
        new(true, root, trace);

    public static ParseResult Failure(string message, int position, IReadOnlyList<ParseTraceStep> trace) =>
        new(false, null, trace, message, position);
}

/// <summary>
/// Bộ phân tích cú pháp dự đoán LL(1) chạy bằng ngăn xếp & bảng LL(1) tường minh (SDD Mục 2.3).
/// Dùng Semantic Action Markers (SDT) để dựng cây AST chuẩn tính kết hợp trái/phải ngay trong một lần quét O(n).
/// </summary>
public sealed class LL1Parser : IParser
{
    public LL1Grammar Grammar { get; }

    public LL1Parser(LL1Grammar? grammar = null)
    {
        Grammar = grammar ?? new LL1Grammar();
    }

    public ParseResult Parse(IReadOnlyList<Token> tokens)
    {
        var trace = new List<ParseTraceStep>();
        if (tokens.Count == 0 || (tokens.Count == 1 && tokens[0].Type == TokenType.EOF))
        {
            return ParseResult.Failure("Lỗi cú pháp: biểu thức rỗng.", 0, trace);
        }

        // Khởi tạo ngăn xếp LL(1) với E ở đỉnh và $ ở đáy.
        var parseStack = new Stack<StackItem>();
        parseStack.Push(new TerminalItem(TokenType.EOF));
        parseStack.Push(new NonTerminalItem(Grammar.StartSymbol));

        var astStack = new Stack<AstNode>();
        var cursor = 0;
        var step = 0;

        while (parseStack.Count > 0)
        {
            var top = parseStack.Peek();

            // Thực thi hành động ngữ nghĩa (SDT) nội bộ — không ghi nhiễu vào bảng vết LL(1) học thuật
            if (top is SemanticActionItem actionItem)
            {
                parseStack.Pop();
                ExecuteSemanticAction(actionItem.Action, astStack, tokens[Math.Max(0, cursor - 1)].Position);
                continue;
            }

            var lookahead = cursor < tokens.Count
                ? tokens[cursor]
                : new Token(TokenType.EOF, "$", tokens[^1].Position);

            var stackSnapshot = FormatGrammarStack(parseStack);
            var remainingInput = FormatRemainingTokens(tokens, cursor);
            step++;

            // Trường hợp 1: Đỉnh stack là Terminal → bước MATCH
            if (top is TerminalItem expectedTerm)
            {
                if (expectedTerm.Token == lookahead.Type)
                {
                    parseStack.Pop();

                    if (expectedTerm.Token == TokenType.EOF)
                    {
                        trace.Add(new ParseTraceStep(step, stackSnapshot, remainingInput, "ACCEPT — Hoàn tất cây AST"));
                        break;
                    }

                    if (expectedTerm.Token == TokenType.NUM)
                    {
                        var val = double.Parse(lookahead.Lexeme, CultureInfo.InvariantCulture);
                        astStack.Push(new NumberNode(val, lookahead.Position));
                    }

                    trace.Add(new ParseTraceStep(
                        step,
                        stackSnapshot,
                        remainingInput,
                        $"Match '{lookahead.Lexeme}' ({LL1Grammar.FormatToken(expectedTerm.Token)})"));
                    cursor++;
                }
                else
                {
                    var expectedText = LL1Grammar.FormatToken(expectedTerm.Token);
                    var foundText = lookahead.Type == TokenType.EOF ? "cuối biểu thức ($)" : $"'{lookahead.Lexeme}'";
                    var err = $"Lỗi cú pháp tại vị trí {lookahead.Position}: kỳ vọng '{expectedText}' nhưng gặp {foundText}.";
                    trace.Add(new ParseTraceStep(step, stackSnapshot, remainingInput, $"ERROR — {err}"));
                    return ParseResult.Failure(err, lookahead.Position, trace);
                }

                continue;
            }

            // Trường hợp 2: Đỉnh stack là NonTerminal → tra bảng T[A, lookahead] (bước PREDICT)
            if (top is NonTerminalItem nonTerm)
            {
                if (Grammar.TryLookup(nonTerm.Symbol, lookahead.Type, out var production) && production is not null)
                {
                    parseStack.Pop();
                    for (var i = production.ExecutionRhs.Count - 1; i >= 0; i--)
                    {
                        parseStack.Push(production.ExecutionRhs[i]);
                    }

                    trace.Add(new ParseTraceStep(
                        step,
                        stackSnapshot,
                        remainingInput,
                        $"Predict {production.DisplayText}"));
                }
                else
                {
                    var ntName = LL1Grammar.FormatNonTerminal(nonTerm.Symbol);
                    var tokName = LL1Grammar.FormatToken(lookahead.Type);
                    var expectedList = string.Join(", ", Grammar.GetExpectedTokens(nonTerm.Symbol).Select(LL1Grammar.FormatToken));
                    var foundDesc = lookahead.Type == TokenType.EOF ? "cuối biểu thức ($)" : $"'{lookahead.Lexeme}'";
                    var err = $"Lỗi cú pháp tại vị trí {lookahead.Position} (ô bảng T[{ntName}, {tokName}] trống): gặp {foundDesc}, kỳ vọng một trong {{ {expectedList} }}.";
                    trace.Add(new ParseTraceStep(step, stackSnapshot, remainingInput, $"ERROR — T[{ntName}, {tokName}] trống"));
                    return ParseResult.Failure(err, lookahead.Position, trace);
                }
            }
        }

        if (astStack.Count != 1)
        {
            return ParseResult.Failure("Lỗi nội bộ: ngăn xếp AST không hợp lệ sau khi phân tích.", 0, trace);
        }

        return ParseResult.Ok(astStack.Pop(), trace);
    }

    private static void ExecuteSemanticAction(SemanticActionKind action, Stack<AstNode> astStack, int position)
    {
        if (action == SemanticActionKind.BuildUnaryMinus)
        {
            var operand = astStack.Pop();
            astStack.Push(new UnaryOpNode(TokenType.MINUS, operand, position));
            return;
        }

        var right = astStack.Pop();
        var left = astStack.Pop();
        var op = action switch
        {
            SemanticActionKind.BuildBinaryPlus => TokenType.PLUS,
            SemanticActionKind.BuildBinaryMinus => TokenType.MINUS,
            SemanticActionKind.BuildBinaryMul => TokenType.MUL,
            SemanticActionKind.BuildBinaryDiv => TokenType.DIV,
            SemanticActionKind.BuildBinaryPow => TokenType.POW,
            _ => throw new InvalidOperationException($"Hành động ngữ nghĩa không hỗ trợ: {action}")
        };

        astStack.Push(new BinaryOpNode(op, left, right, position));
    }

    private static string FormatGrammarStack(Stack<StackItem> stack)
    {
        var visible = stack.Where(item => item is not SemanticActionItem).Select(item => item.ToString());
        return string.Join(" ", visible);
    }

    private static string FormatRemainingTokens(IReadOnlyList<Token> tokens, int startIndex)
    {
        var items = new List<string>();
        for (var i = startIndex; i < tokens.Count; i++)
        {
            items.Add(tokens[i].Lexeme);
        }

        return string.Join(" ", items);
    }
}
