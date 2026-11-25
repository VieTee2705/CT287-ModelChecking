using CalcCheck.Core.Automata;

namespace CalcCheck.Tests.Automata;

public sealed class UiStateMachineTests
{
    [Fact]
    [Trait("Requirement", "FR-01")]
    public void InitialState_ShouldBeS0InitWithEmptyExpression()
    {
        var fsm = new UiStateMachine();

        Assert.Equal(UiState.S0_INIT, fsm.CurrentState);
        Assert.Equal(string.Empty, fsm.CurrentExpression);
    }

    [Fact]
    [Trait("Requirement", "FR-01")]
    public void LeadingDotAtInit_ShouldAutoPrefixZeroAndMoveToNumDec()
    {
        var fsm = new UiStateMachine();

        var res = fsm.Dispatch(InputEvent.DOT, ".");

        Assert.True(res.Accepted);
        Assert.Equal(UiState.S2_NUM_DEC, fsm.CurrentState);
        Assert.Equal("0.", fsm.CurrentExpression);
    }

    [Fact]
    [Trait("Requirement", "FR-01")]
    public void DoubleDotInDecimalNumber_ShouldBeBlockedByDfaGuard()
    {
        var fsm = new UiStateMachine();
        fsm.Dispatch(InputEvent.DIGIT, "3");
        fsm.Dispatch(InputEvent.DOT, ".");
        fsm.Dispatch(InputEvent.DIGIT, "1");

        var blocked = fsm.Dispatch(InputEvent.DOT, ".");

        Assert.False(blocked.Accepted);
        Assert.Equal(UiState.S2_NUM_DEC, fsm.CurrentState);
        Assert.Equal("3.1", fsm.CurrentExpression);
    }

    [Fact]
    [Trait("Requirement", "FR-01")]
    public void ConsecutiveBinaryOperators_ShouldReplacePreviousOperator()
    {
        var fsm = new UiStateMachine();
        fsm.Dispatch(InputEvent.DIGIT, "5");
        fsm.Dispatch(InputEvent.BIN_OP, "+");

        var replaced = fsm.Dispatch(InputEvent.BIN_OP, "*");

        Assert.True(replaced.Accepted);
        Assert.Equal(UiState.S3_OP, fsm.CurrentState);
        Assert.Equal("5*", fsm.CurrentExpression);
    }

    [Fact]
    [Trait("Requirement", "FR-01")]
    public void UnaryMinusAfterBinaryOperator_ShouldBeAllowed()
    {
        var fsm = new UiStateMachine();
        fsm.Dispatch(InputEvent.DIGIT, "2");
        fsm.Dispatch(InputEvent.BIN_OP, "^");

        var unary = fsm.Dispatch(InputEvent.MINUS, "-");
        fsm.Dispatch(InputEvent.DIGIT, "3");

        Assert.True(unary.Accepted);
        Assert.Equal(UiState.S1_NUM_INT, fsm.CurrentState);
        Assert.Equal("2^-3", fsm.CurrentExpression);
    }

    [Fact]
    [Trait("Requirement", "FR-01")]
    public void BinaryOperatorAfterOpenParenUnaryMinus_ShouldBeBlocked()
    {
        var fsm = new UiStateMachine();
        fsm.Dispatch(InputEvent.LPAREN, "(");
        fsm.Dispatch(InputEvent.MINUS, "-");

        var blocked = fsm.Dispatch(InputEvent.BIN_OP, "*");

        Assert.False(blocked.Accepted);
        Assert.Equal("(-", fsm.CurrentExpression);
    }

    [Fact]
    [Trait("Requirement", "FR-01")]
    public void BackspaceAfterDot_ShouldReSimulateBackToNumInt()
    {
        var fsm = new UiStateMachine();
        fsm.Dispatch(InputEvent.DIGIT, "1");
        fsm.Dispatch(InputEvent.DIGIT, "2");
        fsm.Dispatch(InputEvent.DOT, ".");
        Assert.Equal(UiState.S2_NUM_DEC, fsm.CurrentState);

        fsm.Dispatch(InputEvent.BACKSPACE, "⌫");

        Assert.Equal(UiState.S1_NUM_INT, fsm.CurrentState);
        Assert.Equal("12", fsm.CurrentExpression);
    }

    [Fact]
    [Trait("Requirement", "FR-01")]
    public void FromResultState_DigitStartsFreshExpression_OperatorContinuesFromAnswer()
    {
        var fsm = new UiStateMachine();
        fsm.Dispatch(InputEvent.DIGIT, "7");
        fsm.SetResult("42");

        // Nhấn toán tử nối Ans
        fsm.Dispatch(InputEvent.BIN_OP, "+");
        Assert.Equal(UiState.S3_OP, fsm.CurrentState);
        Assert.Equal("42+", fsm.CurrentExpression);

        // Quay lại S6_RESULT rồi nhấn số mới → reset biểu thức
        fsm.SetResult("50");
        fsm.Dispatch(InputEvent.DIGIT, "9");
        Assert.Equal(UiState.S1_NUM_INT, fsm.CurrentState);
        Assert.Equal("9", fsm.CurrentExpression);
    }

    [Fact]
    [Trait("Requirement", "FR-01")]
    public void FromNegativeResult_PowerOperatorWrapsAnswerInParentheses()
    {
        var fsm = new UiStateMachine();
        fsm.SetResult("-14");

        fsm.Dispatch(InputEvent.BIN_OP, "^");

        Assert.Equal(UiState.S3_OP, fsm.CurrentState);
        Assert.Equal("(-14)^", fsm.CurrentExpression);
    }

    [Fact]
    [Trait("Requirement", "FR-01")]
    public void FromErrorState_ClearAndDigitRecoverCleanly()
    {
        var fsm = new UiStateMachine();
        fsm.ForceError("Division by zero");
        Assert.Equal(UiState.S7_ERROR, fsm.CurrentState);

        // Chặn toán tử hai ngôi tại S7_ERROR
        var blocked = fsm.Dispatch(InputEvent.BIN_OP, "+");
        Assert.False(blocked.Accepted);
        Assert.Equal(UiState.S7_ERROR, fsm.CurrentState);

        // Nhấn số mới phục hồi sang S1_NUM_INT
        var recovered = fsm.Dispatch(InputEvent.DIGIT, "5");
        Assert.True(recovered.Accepted);
        Assert.Equal(UiState.S1_NUM_INT, fsm.CurrentState);
        Assert.Equal("5", fsm.CurrentExpression);
    }
}
