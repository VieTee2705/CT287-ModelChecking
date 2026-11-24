namespace CalcCheck.Core.Lexing;

/// <summary>
/// Các loại Token của ngôn ngữ biểu thức số học theo SDD Mục 2.2.
/// </summary>
public enum TokenType
{
    NUM,
    PLUS,
    MINUS,
    MUL,
    DIV,
    POW,
    LPAREN,
    RPAREN,
    EOF
}

public sealed record Token(TokenType Type, string Lexeme, int Position);

public sealed record LexResult(
    bool Success,
    IReadOnlyList<Token> Tokens,
    string? ErrorMessage = null,
    int? ErrorPosition = null)
{
    public static LexResult Ok(IReadOnlyList<Token> tokens) => new(true, tokens);

    public static LexResult Failure(string message, int position, IReadOnlyList<Token>? partialTokens = null) =>
        new(false, partialTokens ?? Array.Empty<Token>(), message, position);
}
