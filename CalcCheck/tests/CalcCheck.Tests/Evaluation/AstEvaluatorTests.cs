using CalcCheck.Core.Automata;
using CalcCheck.Core.Engine;
using CalcCheck.Core.Evaluation;
using CalcCheck.Core.Lexing;
using CalcCheck.Core.Parsing;

namespace CalcCheck.Tests.Evaluation;

public sealed class AstEvaluatorTests
{
    private readonly AstEvaluator _evaluator = new();

    [Fact]
    [Trait("Requirement", "FR-04")]
    public void Evaluate_FloatingPointNoiseAndNegativeZero_FormatsCleanly()
    {
        var addAst = new BinaryOpNode(TokenType.PLUS, new NumberNode(0.1, 0), new NumberNode(0.2, 4), 2);
        var addRes = _evaluator.Evaluate(addAst);
        Assert.True(addRes.Success);
        Assert.Equal("0.3", addRes.FormattedValue);
        Assert.Equal(3, addRes.NodeValues.Count);

        var negZeroAst = new UnaryOpNode(TokenType.MINUS, new NumberNode(0.0, 1), 0);
        var negZeroRes = _evaluator.Evaluate(negZeroAst);
        Assert.True(negZeroRes.Success);
        Assert.Equal("0", negZeroRes.FormattedValue);
    }

    [Theory]
    [Trait("Requirement", "P5-ArithmeticSafety")]
    [InlineData("1/0", "chia cho 0")]
    [InlineData("100/(5-5)", "chia cho 0")]
    [InlineData("(-2)^0.5", "NaN")]
    [InlineData("10^500", "Overflow")]
    public void P5_ArithmeticSafety_UnsafeExpressionsTransitionEngineToS7Error(string expr, string expectedReason)
    {
        var engine = new CalculatorEngine();

        var snapshot = engine.EvaluateRawExpression(expr);

        Assert.Equal(UiState.S7_ERROR, snapshot.CurrentState);
        Assert.Contains(expectedReason, snapshot.ErrorMessage);
        Assert.NotNull(snapshot.AstRoot); // Giữ nguyên AST để giảng viên xem phản ví dụ

        // Phục hồi bằng AC về S0_INIT
        var recovered = engine.HandleInput(InputEvent.CLEAR, "AC");
        Assert.Equal(UiState.S0_INIT, recovered.CurrentState);
        Assert.Null(recovered.ErrorMessage);
    }
}
