using CalcCheck.Core.Evaluation;
using CalcCheck.Core.Lexing;
using CalcCheck.Core.Parsing;

namespace CalcCheck.Tests.Parsing;

public sealed class LL1ParserTests
{
    private readonly DfaLexer _lexer = new();
    private readonly LL1Parser _parser = new();
    private readonly AstEvaluator _evaluator = new();

    [Theory]
    [Trait("Requirement", "FR-03")]
    [InlineData("2+3*4", 14)]                    // Ưu tiên * trước +
    [InlineData("(2+3)*4", 20)]                  // Ngoặc thay đổi ưu tiên
    [InlineData("10-3-2", 5)]                    // Kết hợp trái: (10-3)-2 = 5
    [InlineData("24/6/2", 2)]                    // Kết hợp trái: (24/6)/2 = 2
    [InlineData("2^3^2", 512)]                   // Kết hợp phải: 2^(3^2) = 512
    [InlineData("-2^2", -4)]                     // Ưu tiên ^ cao hơn dấu âm: -(2^2) = -4
    [InlineData("(-2)^2", 4)]                    // Dấu âm trong ngoặc: (-2)^2 = 4
    [InlineData("2^-3", 0.125)]                  // Số mũ âm không cần ngoặc
    [InlineData("--5", 5)]                       // Dấu âm kép
    [InlineData("-2*(3+4)", -14)]                // Biểu thức minh họa SDD Mục 2.3
    [InlineData("-2^2+(10-3-2)*4", 16)]          // Preset Demo 1
    [InlineData("2^3^2+2^-3", 512.125)]          // Preset Demo 2
    [InlineData("((((1+2))))", 3)]               // Ngoặc lồng nhau sâu
    public void ParseAndEvaluate_ValidExpressions_RespectsPrecedenceAndAssociativity(string expr, double expected)
    {
        var lex = _lexer.Tokenize(expr);
        Assert.True(lex.Success);

        var parse = _parser.Parse(lex.Tokens);
        Assert.True(parse.Success, parse.ErrorMessage);
        Assert.NotNull(parse.AstRoot);
        Assert.Contains(parse.Trace, step => step.Action.StartsWith("ACCEPT"));

        var eval = _evaluator.Evaluate(parse.AstRoot!);
        Assert.True(eval.Success, eval.ErrorMessage);
        Assert.Equal(expected, eval.Value, precision: 10);
    }

    [Fact]
    [Trait("Requirement", "FR-03")]
    public void Parse_SampleExpressionFromSDD_BuildsExactAstStructure()
    {
        var lex = _lexer.Tokenize("-2 * (3 + 4)");
        var parse = _parser.Parse(lex.Tokens);

        Assert.True(parse.Success);
        var mul = Assert.IsType<BinaryOpNode>(parse.AstRoot);
        Assert.Equal(TokenType.MUL, mul.Operator);

        var unary = Assert.IsType<UnaryOpNode>(mul.Left);
        Assert.Equal(TokenType.MINUS, unary.Operator);
        Assert.Equal(2, Assert.IsType<NumberNode>(unary.Operand).Value);

        var add = Assert.IsType<BinaryOpNode>(mul.Right);
        Assert.Equal(TokenType.PLUS, add.Operator);
        Assert.Equal(3, Assert.IsType<NumberNode>(add.Left).Value);
        Assert.Equal(4, Assert.IsType<NumberNode>(add.Right).Value);
    }

    [Theory]
    [Trait("Requirement", "FR-03")]
    [InlineData("()", "T[E, )]")]
    [InlineData("(3+*2)", "T[T, *]")]
    [InlineData("3+", "T[T, $]")]
    [InlineData("*5", "T[E, *]")]
    [InlineData("(1+2", "kỳ vọng ')'")]
    [InlineData("1+2)", "kỳ vọng '$'")]
    public void Parse_SyntaxErrorCounterexamples_FailsWithPreciseLL1Diagnostic(string expr, string expectedDiagnosticFragment)
    {
        var lex = _lexer.Tokenize(expr);
        Assert.True(lex.Success);

        var parse = _parser.Parse(lex.Tokens);

        Assert.False(parse.Success);
        Assert.Null(parse.AstRoot);
        Assert.Contains(expectedDiagnosticFragment, parse.ErrorMessage);
    }
}
