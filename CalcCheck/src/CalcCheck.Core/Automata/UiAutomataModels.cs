namespace CalcCheck.Core.Automata;

/// <summary>
/// 8 trạng thái tường minh của UI Control DFA (M_UI) theo SDD Mục 2.1.
/// </summary>
public enum UiState
{
    S0_INIT,
    S1_NUM_INT,
    S2_NUM_DEC,
    S3_OP,
    S4_OPEN_PAREN,
    S5_CLOSE_PAREN,
    S6_RESULT,
    S7_ERROR
}

/// <summary>
/// Bảng chữ cái sự kiện đầu vào (Sigma_evt — 9 sự kiện) của UI Control DFA.
/// </summary>
public enum InputEvent
{
    DIGIT,
    DOT,
    BIN_OP,
    MINUS,
    LPAREN,
    RPAREN,
    EQUALS,
    BACKSPACE,
    CLEAR
}

/// <summary>
/// Bản ghi một bước chuyển trạng thái của UI DFA để hiển thị trong Academic Inspector.
/// </summary>
public sealed record TransitionRecord(
    int Step,
    UiState FromState,
    InputEvent Event,
    string Payload,
    UiState ToState,
    bool Accepted,
    string Note);

/// <summary>
/// Kết quả trả về sau khi đẩy một sự kiện vào UI Control DFA.
/// </summary>
public sealed record UiTransitionResult(
    UiState PreviousState,
    UiState CurrentState,
    string Expression,
    bool Accepted,
    bool ShouldEvaluate,
    string Note);
