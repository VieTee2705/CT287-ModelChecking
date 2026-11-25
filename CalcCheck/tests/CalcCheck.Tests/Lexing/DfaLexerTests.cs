using CalcCheck.Core.Lexing;

namespace CalcCheck.Tests.Lexing;

public sealed class DfaLexerTests
{
    private readonly DfaLexer _lexer = new();

    [Fact]
    [Trait("Requirement", "FR-02")]
    public void Tokenize_ValidComplexExpression_ProducesExactTokensAndPositions()
    {
        var result = _lexer.Tokenize("-2.5 * (3 + 4)^2");

        Assert.True(result.Success);
        Assert.Null(result.ErrorMessage);

        var types = result.Tokens.Select(t => t.Type).ToArray();
        Assert.Equal(
            new[]
            {
                TokenType.MINUS, TokenType.NUM, TokenType.MUL,
                TokenType.LPAREN, TokenType.NUM, TokenType.PLUS, TokenType.NUM, TokenType.RPAREN,
                TokenType.POW, TokenType.NUM, TokenType.EOF
            },
            types);

        Assert.Equal("2.5", result.Tokens[1].Lexeme);
        Assert.Equal(1, result.Tokens[1].Position);
        Assert.Equal("$", result.Tokens[^1].Lexeme);
    }

    [Theory]
    [Trait("Requirement", "FR-02")]
    [InlineData("0", "0")]
    [InlineData("42", "42")]
    [InlineData("3.14159", "3.14159")]
    [InlineData("   100.05   ", "100.05")]
    public void Tokenize_ValidNumbers_AcceptedByDfa(string input, string expectedLexeme)
    {
        var result = _lexer.Tokenize(input);

        Assert.True(result.Success);
        Assert.Equal(2, result.Tokens.Count); // NUM + EOF
        Assert.Equal(TokenType.NUM, result.Tokens[0].Type);
        Assert.Equal(expectedLexeme, result.Tokens[0].Lexeme);
    }

    [Theory]
    [Trait("Requirement", "FR-02")]
    [InlineData("12.", 2)]
    [InlineData("12.+3", 2)]
    [InlineData(".5", 0)]
    [InlineData("12.3.4+5", 4)]
    [InlineData("5 @ 2", 2)]
    [InlineData("2 + x", 4)]
    public void Tokenize_InvalidLexicalCounterexamples_EntersTrapStateWithExactPosition(string input, int expectedErrorPos)
    {
        var result = _lexer.Tokenize(input);

        Assert.False(result.Success);
        Assert.Equal(expectedErrorPos, result.ErrorPosition);
        Assert.Contains("qE_LEX_ERROR", result.ErrorMessage);
    }
}
