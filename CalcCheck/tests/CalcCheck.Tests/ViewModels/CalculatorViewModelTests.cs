using CalcCheck.Core.Abstractions;
using CalcCheck.Core.Automata;
using CalcCheck.Core.Engine;
using CalcCheck.Core.Lexing;
using CalcCheck.Core.Parsing;
using CalcCheck.Wpf.ViewModels;
using Moq;

namespace CalcCheck.Tests.ViewModels;

public sealed class CalculatorViewModelTests
{
    [Fact]
    [Trait("Requirement", "FR-05")]
    public void KeyPressCommand_DispatchesMappedInputEventsToMockedEngine()
    {
        var mockEngine = CreateMockEngine(out var grammar);
        var snapshotAfterDigit = new EngineSnapshot(
            "7", "7", UiState.S1_NUM_INT, null, null,
            new[] { new TransitionRecord(1, UiState.S0_INIT, InputEvent.DIGIT, "7", UiState.S1_NUM_INT, true, "OK") },
            Array.Empty<Token>(),
            Array.Empty<ParseTraceStep>(),
            null,
            new Dictionary<AstNode, double>(),
            TimingInfo.Zero);

        mockEngine.Setup(e => e.HandleInput(InputEvent.DIGIT, "7")).Returns(snapshotAfterDigit);

        var vm = new CalculatorViewModel(mockEngine.Object);
        vm.KeyPressCommand.Execute("7");

        mockEngine.Verify(e => e.HandleInput(InputEvent.DIGIT, "7"), Times.Once);
        Assert.Equal("7", vm.DisplayExpression);
        Assert.Equal("7", vm.DisplayResult);
        Assert.Equal(UiState.S1_NUM_INT, vm.CurrentState);
        Assert.Single(vm.DfaHistory);
        Assert.Equal(8, vm.FirstFollowRows.Count);
        Assert.NotNull(grammar);
    }

    [Fact]
    [Trait("Requirement", "FR-05")]
    public void NormalAndDevModeCommands_SwitchModesAndRecordHistoryCleanly()
    {
        var engine = new CalculatorEngine();
        var vm = new CalculatorViewModel(engine);

        // Mặc định khởi động ở Normal Mode (chỉ hiện History giống Windows Calculator)
        Assert.True(vm.IsNormalMode);
        Assert.False(vm.IsDevMode);
        Assert.True(vm.IsHistoryEmpty);

        // Chuyển sang Dev Mode
        vm.SetDevModeCommand.Execute(null);
        Assert.True(vm.IsDevMode);
        Assert.False(vm.IsNormalMode);
        Assert.Equal("Inspector Mode: ON", vm.InspectorToggleLabel);

        // Tính 2 + 3 = 5 → tự động lưu vào CalculationHistory
        vm.KeyPressCommand.Execute("2");
        vm.KeyPressCommand.Execute("+");
        vm.KeyPressCommand.Execute("3");
        vm.KeyPressCommand.Execute("=");

        Assert.True(vm.HasHistory);
        Assert.Single(vm.CalculationHistory);
        Assert.Equal("2+3 =", vm.CalculationHistory[0].ExpressionWithEquals);
        Assert.Equal("5", vm.CalculationHistory[0].ResultText);

        // Xóa lịch sử và chuyển về Normal Mode
        vm.ClearHistoryCommand.Execute(null);
        Assert.True(vm.IsHistoryEmpty);

        vm.SetNormalModeCommand.Execute(null);
        Assert.True(vm.IsNormalMode);
        Assert.Equal("Inspector Mode: OFF", vm.InspectorToggleLabel);
    }

    [Fact]
    [Trait("Requirement", "FR-05")]
    public void ErrorSnapshotFromMockedEngine_ExposesErrorMessageAndErrorState()
    {
        var mockEngine = CreateMockEngine(out _);
        var errorSnap = new EngineSnapshot(
            "10/0", "Math Error", UiState.S7_ERROR, "Lỗi chia cho 0 [P5]", null,
            Array.Empty<TransitionRecord>(),
            Array.Empty<Token>(),
            Array.Empty<ParseTraceStep>(),
            null,
            new Dictionary<AstNode, double>(),
            new TimingInfo(0.1, 0.2, 0.05));

        mockEngine.Setup(e => e.HandleInput(InputEvent.EQUALS, "=")).Returns(errorSnap);

        var vm = new CalculatorViewModel(mockEngine.Object);
        vm.KeyPressCommand.Execute("=");

        Assert.Equal(UiState.S7_ERROR, vm.CurrentState);
        Assert.Equal("Lỗi chia cho 0 [P5]", vm.ErrorMessage);
        Assert.Contains("LỖI [S7_ERROR]", vm.TimingSummary);
    }

    [Theory]
    [Trait("Requirement", "FR-06")]
    [InlineData(0, UiState.S6_RESULT, "16")]
    [InlineData(1, UiState.S6_RESULT, "512.125")]
    [InlineData(2, UiState.S7_ERROR, "Lex Error")]
    [InlineData(3, UiState.S7_ERROR, "Syntax Error")]
    [InlineData(4, UiState.S7_ERROR, "Math Error")]
    public void BuiltInPresets_AllFiveDefenseDemosProduceExpectedOutcome(int presetIndex, UiState expectedState, string expectedDisplay)
    {
        var engine = new CalculatorEngine();
        var vm = new CalculatorViewModel(engine);

        vm.SelectedPreset = vm.Presets[presetIndex];
        vm.RunSelectedPresetCommand.Execute(null);

        Assert.Equal(expectedState, vm.CurrentState);
        Assert.Equal(expectedDisplay, vm.DisplayResult);
    }

    private static Mock<ICalculatorEngine> CreateMockEngine(out LL1Grammar grammar)
    {
        grammar = new LL1Grammar();
        var initialSnap = new EngineSnapshot(
            string.Empty, "0", UiState.S0_INIT, null, null,
            Array.Empty<TransitionRecord>(),
            Array.Empty<Token>(),
            Array.Empty<ParseTraceStep>(),
            null,
            new Dictionary<AstNode, double>(),
            TimingInfo.Zero);

        var mock = new Mock<ICalculatorEngine>();
        mock.SetupGet(e => e.Grammar).Returns(grammar);
        mock.SetupGet(e => e.Presets).Returns(Array.Empty<PresetDemo>());
        mock.SetupGet(e => e.CurrentSnapshot).Returns(initialSnap);
        return mock;
    }
}
