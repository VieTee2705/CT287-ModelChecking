using System.Diagnostics;
using CalcCheck.Core.Abstractions;
using CalcCheck.Core.Automata;
using CalcCheck.Core.Evaluation;
using CalcCheck.Core.Lexing;
using CalcCheck.Core.Parsing;

namespace CalcCheck.Core.Engine;

public sealed record TimingInfo(double LexMs, double ParseMs, double EvalMs)
{
    public static TimingInfo Zero { get; } = new(0, 0, 0);
}

public sealed record PresetDemo(string Title, string Expression, string Description);

public sealed record EngineSnapshot(
    string Expression,
    string DisplayValue,
    UiState CurrentState,
    string? ErrorMessage,
    int? ErrorPosition,
    IReadOnlyList<TransitionRecord> DfaHistory,
    IReadOnlyList<Token> Tokens,
    IReadOnlyList<ParseTraceStep> LL1Trace,
    AstNode? AstRoot,
    IReadOnlyDictionary<AstNode, double> AstNodeValues,
    TimingInfo Timing);

/// <summary>
/// Bộ điều phối Pipeline hình thức: UI DFA → DfaLexer → LL1Parser → AstEvaluator.
/// </summary>
public sealed class CalculatorEngine : ICalculatorEngine
{
    private readonly IUIFiniteAutomaton _fsm;
    private readonly ILexer _lexer;
    private readonly IParser _parser;
    private readonly IEvaluator _evaluator;

    private string _displayValue = "0";
    private string? _errorMessage;
    private int? _errorPosition;
    private IReadOnlyList<Token> _tokens = Array.Empty<Token>();
    private IReadOnlyList<ParseTraceStep> _ll1Trace = Array.Empty<ParseTraceStep>();
    private AstNode? _astRoot;
    private IReadOnlyDictionary<AstNode, double> _astNodeValues = new Dictionary<AstNode, double>();
    private TimingInfo _timing = TimingInfo.Zero;

    public LL1Grammar Grammar => _parser.Grammar;

    public IReadOnlyList<PresetDemo> Presets { get; } = new List<PresetDemo>
    {
        new(
            "1. Ưu tiên & Kết hợp trái (= 16)",
            "-2^2+(10-3-2)*4",
            "Kiểm chứng ưu tiên ^ trước -, kết hợp trái (10-3)-2=5 và nhân trước cộng."),
        new(
            "2. Lũy thừa kết hợp phải & mũ âm (= 512.125)",
            "2^3^2+2^-3",
            "Kiểm chứng 2^(3^2)=512 (kết hợp phải) và số mũ âm 2^-3=0.125."),
        new(
            "3. Phản ví dụ lỗi Từ vựng (Lexer Trap)",
            "12.3.4+5",
            "Bẫy qE_LEX_ERROR khi số thập phân có 2 dấu chấm tại vị trí 4."),
        new(
            "4. Phản ví dụ lỗi Cú pháp LL(1)",
            "(3+*2)",
            "Xung đột ô bảng T[T, *] trống, báo chính xác tập token kỳ vọng {num, (, -}."),
        new(
            "5. Phản ví dụ Chia cho 0 (An toàn P5)",
            "100/(5-5)",
            "Lexer & Parser hợp lệ, Evaluator bắt lỗi chia 0 → chuyển S7_ERROR, bấm AC phục hồi.")
    };

    public EngineSnapshot CurrentSnapshot => BuildSnapshot();

    public CalculatorEngine(
        IUIFiniteAutomaton? fsm = null,
        ILexer? lexer = null,
        IParser? parser = null,
        IEvaluator? evaluator = null)
    {
        _fsm = fsm ?? new UiStateMachine();
        _lexer = lexer ?? new DfaLexer();
        _parser = parser ?? new LL1Parser();
        _evaluator = evaluator ?? new AstEvaluator();
    }

    public EngineSnapshot HandleInput(InputEvent evt, string payload = "")
    {
        if (evt == InputEvent.CLEAR)
        {
            _fsm.Dispatch(InputEvent.CLEAR, "AC");
            ClearPipelineArtifacts("0");
            return BuildSnapshot();
        }

        var transition = _fsm.Dispatch(evt, payload);

        if (!transition.ShouldEvaluate)
        {
            if (_fsm.CurrentState != UiState.S7_ERROR)
            {
                _errorMessage = null;
                _errorPosition = null;
            }

            _displayValue = string.IsNullOrEmpty(_fsm.CurrentExpression) ? "0" : _fsm.CurrentExpression;
            return BuildSnapshot();
        }

        return RunEvaluationPipeline(_fsm.CurrentExpression);
    }

    public EngineSnapshot RunPreset(PresetDemo preset) => EvaluateRawExpression(preset.Expression);

    public EngineSnapshot EvaluateRawExpression(string rawExpression)
    {
        ClearPipelineArtifacts("0");
        _fsm.LoadRawExpression(rawExpression);
        return RunEvaluationPipeline(rawExpression);
    }

    private EngineSnapshot RunEvaluationPipeline(string expression)
    {
        _errorMessage = null;
        _errorPosition = null;
        _tokens = Array.Empty<Token>();
        _ll1Trace = Array.Empty<ParseTraceStep>();
        _astRoot = null;
        _astNodeValues = new Dictionary<AstNode, double>();

        var sw = Stopwatch.StartNew();

        // 1. Lexer DFA
        var lexResult = _lexer.Tokenize(expression);
        var lexMs = sw.Elapsed.TotalMilliseconds;
        _tokens = lexResult.Tokens;

        if (!lexResult.Success)
        {
            _timing = new TimingInfo(lexMs, 0, 0);
            _errorMessage = lexResult.ErrorMessage;
            _errorPosition = lexResult.ErrorPosition;
            _displayValue = "Lex Error";
            _fsm.ForceError(_errorMessage ?? "Lỗi từ vựng");
            return BuildSnapshot();
        }

        // 2. LL(1) Parser + AST Builder
        sw.Restart();
        var parseResult = _parser.Parse(lexResult.Tokens);
        var parseMs = sw.Elapsed.TotalMilliseconds;
        _ll1Trace = parseResult.Trace;

        if (!parseResult.Success || parseResult.AstRoot is null)
        {
            _timing = new TimingInfo(lexMs, parseMs, 0);
            _errorMessage = parseResult.ErrorMessage;
            _errorPosition = parseResult.ErrorPosition;
            _displayValue = "Syntax Error";
            _fsm.ForceError(_errorMessage ?? "Lỗi cú pháp");
            return BuildSnapshot();
        }

        _astRoot = parseResult.AstRoot;

        // 3. Safe Post-order AST Evaluator
        sw.Restart();
        var evalResult = _evaluator.Evaluate(parseResult.AstRoot);
        var evalMs = sw.Elapsed.TotalMilliseconds;
        _timing = new TimingInfo(lexMs, parseMs, evalMs);
        _astNodeValues = evalResult.NodeValues;

        if (!evalResult.Success)
        {
            _errorMessage = evalResult.ErrorMessage;
            _displayValue = "Math Error";
            _fsm.ForceError(_errorMessage ?? "Lỗi toán học");
            return BuildSnapshot();
        }

        _displayValue = evalResult.FormattedValue;
        _fsm.SetResult(evalResult.FormattedValue);
        return BuildSnapshot();
    }

    private void ClearPipelineArtifacts(string displayValue)
    {
        _displayValue = displayValue;
        _errorMessage = null;
        _errorPosition = null;
        _tokens = Array.Empty<Token>();
        _ll1Trace = Array.Empty<ParseTraceStep>();
        _astRoot = null;
        _astNodeValues = new Dictionary<AstNode, double>();
        _timing = TimingInfo.Zero;
    }

    private EngineSnapshot BuildSnapshot() => new(
        _fsm.CurrentExpression,
        _displayValue,
        _fsm.CurrentState,
        _errorMessage,
        _errorPosition,
        _fsm.History.ToList(),
        _tokens,
        _ll1Trace,
        _astRoot,
        _astNodeValues,
        _timing);
}
