using CalcCheck.Core.Automata;
using CalcCheck.Core.Engine;
using CalcCheck.Core.Evaluation;
using CalcCheck.Core.Lexing;
using CalcCheck.Core.Parsing;

namespace CalcCheck.Core.Abstractions;

public interface IUIFiniteAutomaton
{
    UiState CurrentState { get; }
    string CurrentExpression { get; }
    IReadOnlyList<TransitionRecord> History { get; }
    UiTransitionResult Dispatch(InputEvent evt, string payload = "");
    void ForceError(string message);
    void SetResult(string formattedResult);
    void LoadRawExpression(string expression);
    UiState ReSimulate(string expression);
}

public interface ILexer
{
    LexResult Tokenize(string expression);
}

public interface IParser
{
    LL1Grammar Grammar { get; }
    ParseResult Parse(IReadOnlyList<Token> tokens);
}

public interface IEvaluator
{
    EvalResult Evaluate(AstNode root);
}

public interface ICalculatorEngine
{
    LL1Grammar Grammar { get; }
    IReadOnlyList<PresetDemo> Presets { get; }
    EngineSnapshot CurrentSnapshot { get; }
    EngineSnapshot HandleInput(InputEvent evt, string payload = "");
    EngineSnapshot RunPreset(PresetDemo preset);
    EngineSnapshot EvaluateRawExpression(string rawExpression);
}
