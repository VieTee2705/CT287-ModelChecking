using System.Diagnostics;
using CalcCheck.Core.Automata;
using CalcCheck.Core.Engine;
using CalcCheck.Core.Lexing;
using CalcCheck.Core.Parsing;

namespace CalcCheck.Tests.Automata;

/// <summary>
/// Kiểm chứng tự động các tính chất hình thức CT287 (P1, P2, P3, P4, P6) theo SRS Mục 5 & SDD Mục 6.1.
/// </summary>
public sealed class FormalPropertiesVerificationTests
{
    [Fact]
    [Trait("Requirement", "P1-Reachability")]
    public void P1_Reachability_BFS_AllEightUiStatesAreReachableFromS0Init()
    {
        // Mô phỏng đồ thị chuyển trạng thái UI DFA bằng thuật toán BFS từ S0_INIT
        var visited = new HashSet<UiState> { UiState.S0_INIT };
        var queue = new Queue<(UiState State, string SeedExpression)>();
        queue.Enqueue((UiState.S0_INIT, string.Empty));

        var samplePayloads = new Dictionary<InputEvent, string>
        {
            [InputEvent.DIGIT] = "5",
            [InputEvent.DOT] = ".",
            [InputEvent.BIN_OP] = "+",
            [InputEvent.MINUS] = "-",
            [InputEvent.LPAREN] = "(",
            [InputEvent.RPAREN] = ")",
            [InputEvent.EQUALS] = "=",
            [InputEvent.BACKSPACE] = "⌫",
            [InputEvent.CLEAR] = "AC"
        };

        while (queue.Count > 0)
        {
            var (current, seedExpr) = queue.Dequeue();

            foreach (var evt in Enum.GetValues<InputEvent>())
            {
                var fsm = CreateMachineAtState(current, seedExpr);
                var result = fsm.Dispatch(evt, samplePayloads[evt]);

                if (result.ShouldEvaluate)
                {
                    // Nhánh 1: Pipeline hợp lệ → S6_RESULT
                    if (visited.Add(UiState.S6_RESULT))
                    {
                        queue.Enqueue((UiState.S6_RESULT, "5"));
                    }

                    // Nhánh 2: Pipeline gặp lỗi (vd chia 0 / thiếu ngoặc) → S7_ERROR
                    if (visited.Add(UiState.S7_ERROR))
                    {
                        queue.Enqueue((UiState.S7_ERROR, "1/0"));
                    }
                }
                else if (visited.Add(result.CurrentState))
                {
                    queue.Enqueue((result.CurrentState, result.Expression));
                }
            }
        }

        var allStates = Enum.GetValues<UiState>();
        Assert.Equal(allStates.Length, visited.Count);
        foreach (var state in allStates)
        {
            Assert.Contains(state, visited);
        }
    }

    [Fact]
    [Trait("Requirement", "P2-NoDeadlock")]
    public void P2_NoDeadlock_ClearAlwaysResetsEveryStateToS0InitInOneStep()
    {
        foreach (var state in Enum.GetValues<UiState>())
        {
            var fsm = CreateMachineAtState(state, "12+3");
            var res = fsm.Dispatch(InputEvent.CLEAR, "AC");

            Assert.Equal(UiState.S0_INIT, res.CurrentState);
            Assert.Equal(UiState.S0_INIT, fsm.CurrentState);
            Assert.Equal(string.Empty, fsm.CurrentExpression);
        }
    }

    [Fact]
    [Trait("Requirement", "P3-DeterminismTotality")]
    public void P3_DeterminismAndTotality_All72StateEventPairsDefinedWithoutException()
    {
        var payloads = new Dictionary<InputEvent, string>
        {
            [InputEvent.DIGIT] = "3",
            [InputEvent.DOT] = ".",
            [InputEvent.BIN_OP] = "*",
            [InputEvent.MINUS] = "-",
            [InputEvent.LPAREN] = "(",
            [InputEvent.RPAREN] = ")",
            [InputEvent.EQUALS] = "=",
            [InputEvent.BACKSPACE] = "⌫",
            [InputEvent.CLEAR] = "AC"
        };

        var pairsTested = 0;
        foreach (var state in Enum.GetValues<UiState>())
        {
            foreach (var evt in Enum.GetValues<InputEvent>())
            {
                var fsm1 = CreateMachineAtState(state, "12.5");
                var fsm2 = CreateMachineAtState(state, "12.5");

                var r1 = fsm1.Dispatch(evt, payloads[evt]);
                var r2 = fsm2.Dispatch(evt, payloads[evt]);

                // Đơn định: cùng trạng thái + cùng sự kiện luôn cho kết quả giống hệt nhau
                Assert.Equal(r1.CurrentState, r2.CurrentState);
                Assert.Equal(r1.Expression, r2.Expression);
                Assert.True(Enum.IsDefined(typeof(UiState), r1.CurrentState));
                pairsTested++;
            }
        }

        Assert.Equal(72, pairsTested);
    }

    [Fact]
    [Trait("Requirement", "P4-LL1ConflictFree")]
    public void P4_LL1Grammar_ZeroConflictsAndExactFirstFollowSets()
    {
        // Constructor sẽ ném InvalidOperationException nếu bất kỳ ô bảng LL(1) nào bị xung đột
        var grammar = new LL1Grammar();

        Assert.Equal(15, grammar.Productions.Count);
        Assert.NotEmpty(grammar.ParseTable);

        // Xác minh chính xác tập FIRST tính bởi Fixed-Point Iteration khớp SDD Mục 2.3
        AssertSetEquals(grammar.FirstSets[NonTerminal.E], TokenType.NUM, TokenType.LPAREN, TokenType.MINUS);
        AssertSetEquals(grammar.FirstSets[NonTerminal.EPrime], TokenType.PLUS, TokenType.MINUS);
        Assert.Contains(NonTerminal.EPrime, grammar.NullableNonTerminals);

        AssertSetEquals(grammar.FirstSets[NonTerminal.T], TokenType.NUM, TokenType.LPAREN, TokenType.MINUS);
        AssertSetEquals(grammar.FirstSets[NonTerminal.TPrime], TokenType.MUL, TokenType.DIV);
        Assert.Contains(NonTerminal.TPrime, grammar.NullableNonTerminals);

        AssertSetEquals(grammar.FirstSets[NonTerminal.U], TokenType.NUM, TokenType.LPAREN, TokenType.MINUS);
        AssertSetEquals(grammar.FirstSets[NonTerminal.P], TokenType.NUM, TokenType.LPAREN);
        AssertSetEquals(grammar.FirstSets[NonTerminal.PPrime], TokenType.POW);
        Assert.Contains(NonTerminal.PPrime, grammar.NullableNonTerminals);
        AssertSetEquals(grammar.FirstSets[NonTerminal.A], TokenType.NUM, TokenType.LPAREN);

        // Xác minh chính xác tập FOLLOW tính bởi Fixed-Point Iteration khớp SDD Mục 2.3
        AssertSetEquals(grammar.FollowSets[NonTerminal.E], TokenType.RPAREN, TokenType.EOF);
        AssertSetEquals(grammar.FollowSets[NonTerminal.EPrime], TokenType.RPAREN, TokenType.EOF);
        AssertSetEquals(grammar.FollowSets[NonTerminal.T], TokenType.PLUS, TokenType.MINUS, TokenType.RPAREN, TokenType.EOF);
        AssertSetEquals(grammar.FollowSets[NonTerminal.TPrime], TokenType.PLUS, TokenType.MINUS, TokenType.RPAREN, TokenType.EOF);
        AssertSetEquals(grammar.FollowSets[NonTerminal.U], TokenType.MUL, TokenType.DIV, TokenType.PLUS, TokenType.MINUS, TokenType.RPAREN, TokenType.EOF);
        AssertSetEquals(grammar.FollowSets[NonTerminal.A], TokenType.POW, TokenType.MUL, TokenType.DIV, TokenType.PLUS, TokenType.MINUS, TokenType.RPAREN, TokenType.EOF);
    }

    [Fact]
    [Trait("Requirement", "P6-Termination")]
    public void P6_Termination_Fuzz1000RandomExpressionsAlwaysTerminateFastWithoutCrash()
    {
        var engine = new CalculatorEngine();
        var rng = new Random(287); // Seed cố định theo mã môn CT287 để tái lập 100%
        const string alphabet = "0123456789.+-*/^() @#";

        var sw = Stopwatch.StartNew();
        for (var i = 0; i < 1000; i++)
        {
            var len = rng.Next(5, 250);
            var chars = new char[len];
            for (var j = 0; j < len; j++)
            {
                chars[j] = alphabet[rng.Next(alphabet.Length)];
            }

            var snapshot = engine.EvaluateRawExpression(new string(chars));
            Assert.True(snapshot.CurrentState is UiState.S6_RESULT or UiState.S7_ERROR);
        }

        sw.Stop();
        // Toàn bộ 1.000 lượt chạy phải dừng nhanh chóng (xa dưới ngưỡng 5 giây, trung bình < 5ms/biểu thức)
        Assert.True(sw.ElapsedMilliseconds < 5000, $"Fuzz test mất quá nhiều thời gian: {sw.ElapsedMilliseconds} ms");
    }

    private static UiStateMachine CreateMachineAtState(UiState target, string seed)
    {
        var fsm = new UiStateMachine();
        switch (target)
        {
            case UiState.S0_INIT:
                break;
            case UiState.S1_NUM_INT:
                fsm.LoadRawExpression("12");
                break;
            case UiState.S2_NUM_DEC:
                fsm.LoadRawExpression("12.5");
                break;
            case UiState.S3_OP:
                fsm.LoadRawExpression("12+");
                break;
            case UiState.S4_OPEN_PAREN:
                fsm.LoadRawExpression("(");
                break;
            case UiState.S5_CLOSE_PAREN:
                fsm.LoadRawExpression("(1+2)");
                break;
            case UiState.S6_RESULT:
                fsm.LoadRawExpression(string.IsNullOrEmpty(seed) ? "5" : seed);
                fsm.SetResult("5");
                break;
            case UiState.S7_ERROR:
                fsm.ForceError("Simulated error");
                break;
        }

        Assert.Equal(target, fsm.CurrentState);
        return fsm;
    }

    private static void AssertSetEquals(IReadOnlySet<TokenType> actual, params TokenType[] expected)
    {
        Assert.Equal(expected.Length, actual.Count);
        foreach (var token in expected)
        {
            Assert.Contains(token, actual);
        }
    }
}
