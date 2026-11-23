# Đặc tả Thiết kế Phần mềm (SDD)
## Đồ án cuối kỳ CT287 – Ứng dụng Máy tính Cá nhân (Hybrid Formal Calculator)

> **Thông tin tài liệu**
> - **Tên dự án:** CalcCheck — Ứng dụng Máy tính Cá nhân Hybrid tích hợp Trực quan hóa Otomat & Bộ phân tích cú pháp `LL(1)`
> - **Học phần:** CT287 – Kiểm chứng mô hình (*Model Checking*) — Trường CNTT&TT (CICT), Đại học Cần Thơ
> - **Chuẩn áp dụng:** IEEE Std 1016 (Software Design Description)
> - **Nền tảng triển khai:** Desktop .NET 8 (C# WPF — MVVM) + Kiểm thử tự động (xUnit + Moq)
> - **Tài liệu liên quan:** [SRS.md](file:///d:/CTU_SubjectFile/CT287/SRS.md) · [CT287_Model_Checking_Knowledge.md](file:///d:/CTU_SubjectFile/CT287/CT287_Model_Checking_Knowledge.md)
> - **Phiên bản:** 1.0

---

## 1. Giới thiệu & Kiến trúc tổng thể (System Architecture)

### 1.1. Mục tiêu thiết kế
Tài liệu SDD này chuyển hóa toàn bộ yêu cầu trong [SRS.md](file:///d:/CTU_SubjectFile/CT287/SRS.md) thành bản thiết kế kỹ thuật có thể lập trình trực tiếp trên **.NET 8 (C# WPF)**. Thiết kế tuân thủ 3 nguyên tắc cốt lõi:
1. **Trung thực về mặt hình thức (*Formal Fidelity*):** Mỗi thành phần lõi (`UiStateMachine`, `DfaLexer`, `LL1Parser`) cài đặt đúng theo các định nghĩa toán học đã học trong CT287 — không dùng `eval()` hay thư viện phân tích ngoài.
2. **Tách biệt hoàn toàn miền lõi và giao diện (*Separation of Concerns*):** Toàn bộ thuật toán nằm trong thư viện lớp thuần C# (`CalcCheck.Core`), không phụ thuộc WPF, cho phép viết Unit Test cô lập bằng **xUnit + Moq** và dễ dàng chuyển sang WinForms nếu cần.
3. **Quan sát được (*Observability*):** Mọi bước chuyển trạng thái DFA, danh sách Token, vết ngăn xếp `LL(1)` và cây AST đều được trả về dưới dạng bản ghi bất biến (*immutable records*) để giao diện **Academic Inspector Mode** hiển thị trực tiếp.

### 1.2. Cấu trúc Solution .NET 8
```text
CalcCheck.sln
├── src/
│   ├── CalcCheck.Core/                 # Thư viện lớp thuần C# (.NET 8) — Không phụ thuộc UI
│   │   ├── Automata/                   # UI Control DFA (UiState, InputEvent, UiStateMachine)
│   │   ├── Lexing/                     # Lexer DFA (Token, TokenType, DfaLexer)
│   │   ├── Parsing/                    # CFG & LL(1) Parser (Grammar, LL1Table, LL1Parser, AstNodes)
│   │   ├── Evaluation/                 # Bộ định giá AST an toàn (AstEvaluator, EvaluationResult)
│   │   ├── Engine/                     # Bộ điều phối Pipeline (CalculatorEngine, InspectionReport)
│   │   └── Abstractions/               # Interfaces (IUIFiniteAutomaton, ILexer, IParser, IEvaluator)
│   └── CalcCheck.Wpf/                  # Ứng dụng Desktop WPF (.NET 8 Windows)
│       ├── ViewModels/                 # CalculatorViewModel, InspectorViewModel, AstTreeNodeVm
│       ├── Views/                      # MainWindow.xaml, InspectorPanel.xaml
│       ├── Commands/                   # RelayCommand
│       └── Converters/                 # StateToColorConverter, BoolToVisibilityConverter
└── tests/
    └── CalcCheck.Tests/                # Dự án kiểm thử xUnit + Moq
        ├── Automata/                   # UiStateMachineTests, FormalPropertiesVerificationTests (P1-P3)
        ├── Lexing/                     # DfaLexerTests
        ├── Parsing/                    # LL1TableConflictTests (P4), LL1ParserTests
        ├── Evaluation/                 # AstEvaluatorTests (P5-P6)
        └── ViewModels/                 # CalculatorViewModelTests (dùng Moq)
```

### 1.3. Sơ đồ kiến trúc phân tầng & MVVM

```mermaid
flowchart TD
    subgraph WPF["CalcCheck.Wpf — Presentation Layer (MVVM)"]
        V["Views (MainWindow.xaml & InspectorPanel.xaml)"]
        VM["ViewModels (CalculatorViewModel & InspectorViewModel)"]
        V <-->|"Data Binding & ICommand"| VM
    end

    subgraph CORE["CalcCheck.Core — Pure Domain & Formal Engine"]
        ENG["CalculatorEngine (Orchestrator)"]
        FSM["UiStateMachine (UI Control DFA — 8 trạng thái)"]
        LEX["DfaLexer (Regex / DFA Tokenizer)"]
        PAR["LL1Parser (Bảng LL(1) + AST Builder + Trace)"]
        EVA["AstEvaluator (Post-order Safe Evaluator)"]

        ENG --> FSM
        ENG --> LEX
        ENG --> PAR
        ENG --> EVA
    end

    subgraph TEST["CalcCheck.Tests — Verification Layer"]
        XU["xUnit + Moq Test Suites (Unit Tests & Kiểm chứng P1-P6)"]
    end

    VM -->|"ICalculatorEngine"| ENG
    XU -.->|"Test độc lập qua Interfaces"| CORE
    XU -.->|"Test ViewModel bằng Mock"| VM
```

---

## 2. Thiết kế Mô hình Hình thức — Trái tim CT287

Đây là phần thiết kế quan trọng nhất để bảo vệ đồ án CT287, mô tả chính xác 4 thành phần hình thức của ứng dụng.

### 2.1. Thiết kế UI Control DFA ($M_{\text{UI}}$)

#### Định nghĩa hình thức (5-tuple)
$$M_{\text{UI}} = (Q_{\text{UI}},\; \Sigma_{\text{evt}},\; S_0,\; \delta_{\text{UI}},\; F_{\text{UI}})$$

- **Tập trạng thái $Q_{\text{UI}}$ (8 trạng thái):**
  - `S0_INIT`: Khởi tạo / sau `AC` (biểu thức rỗng, hiển thị `0`).
  - `S1_NUM_INT`: Đang nhập phần nguyên của toán hạng số (vd: `12`).
  - `S2_NUM_DEC`: Đang nhập phần thập phân sau dấu `.` (vd: `12.` hoặc `12.5`).
  - `S3_OP`: Vừa nhập một toán tử (`+`, `-`, `*`, `/`, `^`).
  - `S4_OPEN_PAREN`: Vừa nhập dấu mở ngoặc `(`.
  - `S5_CLOSE_PAREN`: Vừa nhập dấu đóng ngoặc `)`.
  - `S6_RESULT`: Vừa tính thành công khi nhấn `=`.
  - `S7_ERROR`: Trạng thái bẫy lỗi (lỗi từ vựng, lỗi cú pháp, chia 0, tràn số).
- **Bảng chữ cái sự kiện $\Sigma_{\text{evt}}$ (9 loại sự kiện):**
  `DIGIT` (`0–9`), `DOT` (`.`), `BIN_OP` (`+`, `*`, `/`, `^`), `MINUS` (`-`), `LPAREN` (`(`), `RPAREN` (`)`), `EQUALS` (`=`), `BACKSPACE` (`⌫`), `CLEAR` (`AC`).
- **Trạng thái bắt đầu:** $q_0 = \text{S0\_INIT}$.
- **Tập trạng thái chấp nhận biểu thức sẵn sàng tính ($F_{\text{UI}}$):** $\{ \text{S1\_NUM\_INT},\; \text{S2\_NUM\_DEC},\; \text{S5\_CLOSE\_PAREN},\; \text{S6\_RESULT} \}$ *(lưu ý: tính hợp lệ cuối cùng về dấu chấm lẻ như `12.` hay cân bằng ngoặc tiếp tục được Lexer & Parser `LL(1)` kiểm chứng chặt chẽ khi nhấn `=`)*.

#### Sơ đồ chuyển trạng thái UI DFA

```mermaid
stateDiagram-v2
    [*] --> S0_INIT

    S0_INIT --> S1_NUM_INT : DIGIT
    S0_INIT --> S2_NUM_DEC : DOT (tự thêm 0.)
    S0_INIT --> S3_OP : MINUS (dấu âm)
    S0_INIT --> S4_OPEN_PAREN : LPAREN

    S1_NUM_INT --> S1_NUM_INT : DIGIT
    S1_NUM_INT --> S2_NUM_DEC : DOT
    S1_NUM_INT --> S3_OP : BIN_OP / MINUS
    S1_NUM_INT --> S5_CLOSE_PAREN : RPAREN
    S1_NUM_INT --> S6_RESULT : EQUALS (OK)
    S1_NUM_INT --> S7_ERROR : EQUALS (Fail)

    S2_NUM_DEC --> S2_NUM_DEC : DIGIT (chặn DOT)
    S2_NUM_DEC --> S3_OP : BIN_OP / MINUS
    S2_NUM_DEC --> S5_CLOSE_PAREN : RPAREN
    S2_NUM_DEC --> S6_RESULT : EQUALS (OK)
    S2_NUM_DEC --> S7_ERROR : EQUALS (Fail)

    S3_OP --> S1_NUM_INT : DIGIT
    S3_OP --> S2_NUM_DEC : DOT (tự thêm 0.)
    S3_OP --> S3_OP : BIN_OP (thay toán tử) / MINUS
    S3_OP --> S4_OPEN_PAREN : LPAREN

    S4_OPEN_PAREN --> S1_NUM_INT : DIGIT
    S4_OPEN_PAREN --> S2_NUM_DEC : DOT (tự thêm 0.)
    S4_OPEN_PAREN --> S3_OP : MINUS (dấu âm)
    S4_OPEN_PAREN --> S4_OPEN_PAREN : LPAREN

    S5_CLOSE_PAREN --> S3_OP : BIN_OP / MINUS
    S5_CLOSE_PAREN --> S5_CLOSE_PAREN : RPAREN
    S5_CLOSE_PAREN --> S6_RESULT : EQUALS (OK)
    S5_CLOSE_PAREN --> S7_ERROR : EQUALS (Fail)

    S6_RESULT --> S1_NUM_INT : DIGIT (reset mới)
    S6_RESULT --> S2_NUM_DEC : DOT (reset 0.)
    S6_RESULT --> S3_OP : BIN_OP / MINUS (nối Ans)
    S6_RESULT --> S4_OPEN_PAREN : LPAREN (reset mới)

    S7_ERROR --> S0_INIT : CLEAR (AC)
    S7_ERROR --> S1_NUM_INT : DIGIT (reset mới)
    S7_ERROR --> S4_OPEN_PAREN : LPAREN (reset mới)
    S7_ERROR --> S3_OP : MINUS (reset mới)
```

#### Bảng chuyển trạng thái toàn phần ($8 \times 9 = 72$ cặp — chứng minh P2 & P3)
*Quy ước:* Các ô ghi **(giữ nguyên)** nghĩa là DFA bỏ qua sự kiện không hợp lệ tại trạng thái đó (không thay đổi buffer, không crash). Riêng cột `EQUALS` phụ thuộc kết quả trả về từ Pipeline (`OK` → `S6_RESULT`, `Fail` → `S7_ERROR`; ở các trạng thái chưa đủ toán hạng có thể báo lỗi cú pháp sang `S7_ERROR` hoặc giữ nguyên theo cấu hình — trong thiết kế này nhấn `=` khi đang gõ dở `3 +` sẽ chạy Pipeline để hiển thị **phản ví dụ lỗi cú pháp** trên Inspector và chuyển `S7_ERROR`!).

| Trạng thái hiện tại | `DIGIT` | `DOT` | `BIN_OP` | `MINUS` | `LPAREN` | `RPAREN` | `EQUALS` | `BACKSPACE` | `CLEAR` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`S0_INIT`** | `S1_NUM_INT` | `S2_NUM_DEC` *(ghi `0.`)* | *(giữ nguyên)* | `S3_OP` | `S4_OPEN_PAREN` | *(giữ nguyên)* | *(giữ nguyên)* | `S0_INIT` | `S0_INIT` |
| **`S1_NUM_INT`** | `S1_NUM_INT` | `S2_NUM_DEC` | `S3_OP` | `S3_OP` | *(giữ nguyên)* | `S5_CLOSE_PAREN` | `S6` / `S7` | *Re-sim* | `S0_INIT` |
| **`S2_NUM_DEC`** | `S2_NUM_DEC` | *(giữ nguyên — chặn `.` kép)* | `S3_OP` | `S3_OP` | *(giữ nguyên)* | `S5_CLOSE_PAREN` | `S6` / `S7` | *Re-sim* | `S0_INIT` |
| **`S3_OP`** | `S1_NUM_INT` | `S2_NUM_DEC` *(ghi `0.`)* | `S3_OP` *(thay op)* | `S3_OP` *(cho phép âm)* | `S4_OPEN_PAREN` | *(giữ nguyên)* | `S7_ERROR` | *Re-sim* | `S0_INIT` |
| **`S4_OPEN_PAREN`** | `S1_NUM_INT` | `S2_NUM_DEC` *(ghi `0.`)* | *(giữ nguyên)* | `S3_OP` | `S4_OPEN_PAREN` | *(giữ nguyên)* | `S7_ERROR` | *Re-sim* | `S0_INIT` |
| **`S5_CLOSE_PAREN`** | *(giữ nguyên)* | *(giữ nguyên)* | `S3_OP` | `S3_OP` | *(giữ nguyên)* | `S5_CLOSE_PAREN` | `S6` / `S7` | *Re-sim* | `S0_INIT` |
| **`S6_RESULT`** | `S1_NUM_INT` *(mới)* | `S2_NUM_DEC` *(mới `0.`)* | `S3_OP` *(nối Ans)* | `S3_OP` *(nối Ans)* | `S4_OPEN_PAREN` *(mới)* | *(giữ nguyên)* | `S6_RESULT` | `S0_INIT` | `S0_INIT` |
| **`S7_ERROR`** | `S1_NUM_INT` *(mới)* | `S2_NUM_DEC` *(mới `0.`)* | *(giữ nguyên)* | `S3_OP` *(mới)* | `S4_OPEN_PAREN` *(mới)* | *(giữ nguyên)* | *(giữ nguyên)* | `S0_INIT` | `S0_INIT` |

> **Kỹ thuật đồng bộ `BACKSPACE` (*Re-simulation*):** Khi người dùng xóa ký tự cuối trong chuỗi buffer (độ dài $k$), `UiStateMachine` bỏ ký tự cuối và **chạy lại ngắn gọn DFA từ `S0_INIT`** qua $k-1$ ký tự còn lại. Cách làm này chỉ tốn $O(k)$ (vài micro giây) nhưng **đảm bảo toán học 100%** trạng thái UI DFA luôn khớp tuyệt đối với chuỗi hiện tại (ví dụ xóa dấu `.` trong `12.` sẽ tự động trả đúng về `S1_NUM_INT`).

---

### 2.2. Thiết kế Lexer DFA ($M_{\text{lex}}$)

#### Đặc tả Biểu thức chính quy (Regex) cho tập Token
| `TokenType` | Biểu thức chính quy (Regex) | Ví dụ hợp lệ |
| :--- | :--- | :--- |
| `NUM` | `[0-9]+(\.[0-9]+)?` | `0`, `42`, `3.14159` |
| `PLUS` | `\+` | `+` |
| `MINUS` | `-` | `-` |
| `MUL` | `\*` | `*` |
| `DIV` | `/` | `/` |
| `POW` | `\^` | `^` |
| `LPAREN` | `\(` | `(` |
| `RPAREN` | `\)` | `)` |
| *(Whitespace — bỏ qua)* | `[ \t\r\n]+` | khoảng trắng, tab |
| `EOF` | *(cuối chuỗi input)* | `$` |

#### Sơ đồ DFA nhận dạng Token trong `DfaLexer`

```mermaid
stateDiagram-v2
    [*] --> q0_START

    q0_START --> q0_START : whitespace
    q0_START --> q1_INT : digit 0-9
    q0_START --> q4_SINGLE_OP : + - * / ^ ( )
    q0_START --> qE_LEX_ERROR : . hoặc ký tự lạ

    q1_INT --> q1_INT : digit 0-9
    q1_INT --> q2_DOT_PENDING : .
    q1_INT --> [*] : ký tự khác (emit NUM)

    q2_DOT_PENDING --> q3_FLOAT : digit 0-9
    q2_DOT_PENDING --> qE_LEX_ERROR : không phải digit (vd 12.)

    q3_FLOAT --> q3_FLOAT : digit 0-9
    q3_FLOAT --> qE_LEX_ERROR : . (vd 1.2.3)
    q3_FLOAT --> [*] : ký tự khác (emit NUM)

    q4_SINGLE_OP --> [*] : emit Token đơn
    qE_LEX_ERROR --> [*] : báo LexerError + vị trí
```

- **Trạng thái chấp nhận:** `q1_INT`, `q3_FLOAT` (phát `NUM`) và `q4_SINGLE_OP` (phát toán tử/ngoặc tương ứng).
- **Trạng thái không chấp nhận (trung gian):** `q2_DOT_PENDING` — nếu gặp kết thúc chuỗi hoặc toán tử ngay sau dấu `.` (như `12.` hay `12.+3`), máy đi vào trạng thái bẫy `qE_LEX_ERROR`.
- **Chiến lược khớp dài nhất (*Maximal Munch*):** Đọc liên tục đến khi ký tự kế tiếp không còn thuộc cung hợp lệ của `NUM`, sau đó phát Token và lùi con trỏ lại ký tự kế tiếp đó.

---

### 2.3. Thiết kế Văn phạm CFG & Bộ phân tích `LL(1)`

#### Bước 1: Văn phạm trực quan ban đầu $G_0$ (Có đệ quy trái — KHÔNG dùng trực tiếp)
Để minh họa rõ kiến thức bài `Top down parsing.pdf` trong báo cáo đồ án:
- `E -> E + T | E - T | T`  *(Đệ quy trái — Top-Down DFS sẽ lặp vô hạn!)*
- `T -> T * U | T / U | U`  *(Đệ quy trái!)*
- `U -> - U | P`  *(Dấu âm một ngôi)*
- `P -> A ^ U | A`  *(Tiền tố chung `A` — chưa rút gọn!)*
- `A -> ( E ) | num`

#### Bước 2: Văn phạm chuẩn `LL(1)` $G_1 = (V, \Sigma, E, P)$ sau khi khử đệ quy trái & rút gọn tiền tố chung
- **Tập biến $V$ (8 biến):** `{ E, E', T, T', U, P, P', A }`
- **Tập ký hiệu kết thúc $\Sigma$ (8 terminal):** `{ num, +, -, *, /, ^, (, ) }` (cùng ký tự kết thúc đầu vào `$`)
- **Biến bắt đầu:** `E`
- **Tập luật sinh $P$ (15 luật sinh):**
  1. `E -> T E'`
  2. `E' -> + T E'`
  3. `E' -> - T E'`
  4. `E' -> ε`
  5. `T -> U T'`
  6. `T' -> * U T'`
  7. `T' -> / U T'`
  8. `T' -> ε`
  9. `U -> - U`
  10. `U -> P`
  11. `P -> A P'`
  12. `P' -> ^ U`
  13. `P' -> ε`
  14. `A -> ( E )`
  15. `A -> num`

> **Tại sao chọn `P' -> ^ U` thay vì `P' -> ^ A P'`?**
> Thiết kế `P' -> ^ U` vừa bảo đảm **tính kết hợp phải** cho lũy thừa (`2 ^ 3 ^ 2 = 2 ^ (3 ^ 2) = 512`), vừa cho phép **số mũ âm không cần ngoặc** (`2 ^ -3 = 0.125`), đồng thời giữ ưu tiên chuẩn toán học `-2 ^ 2 = -(2 ^ 2) = -4`!

#### Bước 3: Tập `FIRST` và `FOLLOW` (tính bằng thuật toán Lặp điểm bất động — Fixed-Point Iteration)
| Biến ($X \in V$) | `FIRST(X)` | `FOLLOW(X)` |
| :---: | :--- | :--- |
| **`E`** | `{ num, (, - }` | `{ ), $ }` |
| **`E'`** | `{ +, -, ε }` | `{ ), $ }` |
| **`T`** | `{ num, (, - }` | `{ +, -, ), $ }` |
| **`T'`** | `{ *, /, ε }` | `{ +, -, ), $ }` |
| **`U`** | `{ num, (, - }` | `{ *, /, +, -, ), $ }` |
| **`P`** | `{ num, ( }` | `{ *, /, +, -, ), $ }` |
| **`P'`** | `{ ^, ε }` | `{ *, /, +, -, ), $ }` |
| **`A`** | `{ num, ( }` | `{ ^, *, /, +, -, ), $ }` |

#### Bước 4: Bảng phân tích dự đoán `LL(1)` — `T[Nonterminal, Token]`
*(Các ô trống `—` tương ứng **Lỗi cú pháp**; mỗi ô có dữ liệu chứa **đúng 1 luật sinh** → chứng minh toán học văn phạm $G_1$ là **`LL(1)` hoàn toàn không xung đột**!)*

| Biến \ Lookahead | `num` | `(` | `)` | `+` | `-` | `*` | `/` | `^` | `$` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`E`** | `E -> T E'` | `E -> T E'` | — | — | `E -> T E'` | — | — | — | — |
| **`E'`** | — | — | `E' -> ε` | `E' -> + T E'` | `E' -> - T E'` | — | — | — | `E' -> ε` |
| **`T`** | `T -> U T'` | `T -> U T'` | — | — | `T -> U T'` | — | — | — | — |
| **`T'`** | — | — | `T' -> ε` | `T' -> ε` | `T' -> ε` | `T' -> * U T'` | `T' -> / U T'` | — | `T' -> ε` |
| **`U`** | `U -> P` | `U -> P` | — | — | `U -> - U` | — | — | — | — |
| **`P`** | `P -> A P'` | `P -> A P'` | — | — | — | — | — | — | — |
| **`P'`** | — | — | `P' -> ε` | `P' -> ε` | `P' -> ε` | `P' -> ε` | `P' -> ε` | `P' -> ^ U` | `P' -> ε` |
| **`A`** | `A -> num` | `A -> ( E )` | — | — | — | — | — | — | — |

#### Bước 5: Minh họa vết chạy `LL(1)` & Bảo toàn tính kết hợp khi xây AST
Xét biểu thức mẫu: **`-2 * (3 + 4)`** (Token: `-`, `2`, `*`, `(`, `3`, `+`, `4`, `)`, `$`).

| Bước | Ngăn xếp (`Stack`, đỉnh ở trái) | Đầu vào còn lại | Hành động (`Predict` / `Match`) |
| :-: | :--- | :--- | :--- |
| 1 | `E $` | `- 2 * ( 3 + 4 ) $` | Predict `E -> T E'` |
| 2 | `T E' $` | `- 2 * ( 3 + 4 ) $` | Predict `T -> U T'` |
| 3 | `U T' E' $` | `- 2 * ( 3 + 4 ) $` | Predict `U -> - U` |
| 4 | `- U T' E' $` | `- 2 * ( 3 + 4 ) $` | **Match `-`** |
| 5 | `U T' E' $` | `2 * ( 3 + 4 ) $` | Predict `U -> P` → `P -> A P'` → `A -> num` |
| 6 | `num P' T' E' $` | `2 * ( 3 + 4 ) $` | **Match `num(2)`** |
| 7 | `P' T' E' $` | `* ( 3 + 4 ) $` | Predict `P' -> ε` (vì `* ∈ FOLLOW(P')`) |
| 8 | `T' E' $` | `* ( 3 + 4 ) $` | Predict `T' -> * U T'` → **Match `*`** |
| 9 | `U T' E' $` | `( 3 + 4 ) $` | Predict `U -> P -> A P' -> ( E ) P'` → **Match `(`** |
| 10 | `E ) P' T' E' $` | `3 + 4 ) $` | Mở rộng `3 + 4` thành `Add(3, 4)` |
| 11 | `) P' T' E' $` | `) $` | **Match `)`** |
| 12 | `P' T' E' $` | `$` | Predict `P' -> ε`, `T' -> ε`, `E' -> ε` |
| 13 | `$` | `$` | **ACCEPT** — hoàn tất AST! |

**Cây AST tương ứng của `-2 * (3 + 4)`:**

```mermaid
flowchart TD
    Root["BinaryOp (*)"]
    Neg["UnaryOp (-)"]
    N2["Number (2)"]
    Add["BinaryOp (+)"]
    N3["Number (3)"]
    N4["Number (4)"]

    Root --> Neg
    Root --> Add
    Neg --> N2
    Add --> N3
    Add --> N4
```

> **Lưu ý kỹ thuật cực kỳ quan trọng khi cài đặt AST từ văn phạm `LL(1)`:**
> Sau khi khử đệ quy trái thành `E' -> - T E'`, nếu tạo nút cây ngây thơ theo chiều đệ quy phải, biểu thức `10 - 3 - 2` sẽ bị dựng nhầm thành `10 - (3 - 2) = 9`!
> **Cách cài đặt chuẩn (Left-Associative Accumulator):**
> - Trong quá trình khớp bảng `LL(1)` (hoặc bằng Stack ngữ nghĩa song song *Semantic Action Markers* / hàm `ParseEPrime(AstNode left)` tương đương 1-1 với bảng `LL(1)`), ta **truyền nút tích lũy `left` từ trái sang phải**:
>   - Bước 1: `left = Number(10)`
>   - Bước 2: gặp `-` và `T = Number(3)` → gộp ngay `left = BinaryOp('-', left, Number(3))`
>   - Bước 3: gặp `-` và `T = Number(2)` → gộp tiếp `left = BinaryOp('-', left, Number(2))` → Kết quả `((10 - 3) - 2) = 5` (chính xác 100%!).
> - Tương tự áp dụng cho `T'` (`*`, `/`). Riêng `P' -> ^ U` tự nhiên là **kết hợp phải**, tạo `BinaryOp('^', left, right)` nên `2 ^ 3 ^ 2 = 2 ^ (3 ^ 2) = 512`.

---

### 2.4. Thiết kế Bộ định giá AST (`AstEvaluator`)
Duyệt đệ quy hậu thứ tự (*Post-order*) trên `AstNode`:
- `NumberNode(v)` → trả về `v`.
- `UnaryOpNode('-', operand)` → trả về `-Eval(operand)`.
- `BinaryOpNode(op, left, right)`:
  - Tính `l = Eval(left)` và `r = Eval(right)`.
  - `+`: `l + r`
  - `-`: `l - r`
  - `*`: `l * r`
  - `/`: **Kiểm tra an toàn:** nếu `Math.Abs(r) == 0.0` → trả lỗi `EvaluationError("Lỗi chia cho 0")`. Ngược lại trả `l / r`.
  - `^`: tính `res = Math.Pow(l, r)`.
- **Kiểm tra hậu điều kiện (An toàn P5):** Sau mỗi phép tính, nếu `double.IsNaN(res)` → báo lỗi `"Phép toán không xác định (NaN)"`; nếu `double.IsInfinity(res)` → báo lỗi `"Tràn số học (Overflow)"`. Chuẩn hóa `-0.0` thành `0.0` trước khi hiển thị.

---

## 3. Thiết kế Chi tiết Lớp & Dữ liệu (Class & Data Design)

### 3.1. Biểu đồ lớp (`CalcCheck.Core` & `CalcCheck.Wpf`)

```mermaid
classDiagram
    class IUIFiniteAutomaton {
        <<interface>>
        +UiState CurrentState
        +string CurrentExpression
        +IReadOnlyList~TransitionRecord~ History
        +UiTransitionResult Dispatch(InputEvent evt, string payload)
        +void ForceError(string message)
        +void SetResult(string formattedResult)
    }

    class ILexer {
        <<interface>>
        +LexResult Tokenize(string expression)
    }

    class IParser {
        <<interface>>
        +ParseResult Parse(IReadOnlyList~Token~ tokens)
    }

    class IEvaluator {
        <<interface>>
        +EvalResult Evaluate(AstNode root)
    }

    class ICalculatorEngine {
        <<interface>>
        +EngineSnapshot HandleInput(InputEvent evt, string payload)
    }

    class UiStateMachine {
        -UiState _state
        -StringBuilder _buffer
        +UiTransitionResult Dispatch(InputEvent evt, string payload)
        +UiState ReSimulate(string expr)
    }

    class DfaLexer {
        +LexResult Tokenize(string expression)
    }

    class LL1Parser {
        -LL1ParseTable _table
        +ParseResult Parse(IReadOnlyList~Token~ tokens)
    }

    class AstEvaluator {
        +EvalResult Evaluate(AstNode root)
    }

    class CalculatorEngine {
        -IUIFiniteAutomaton _fsm
        -ILexer _lexer
        -IParser _parser
        -IEvaluator _evaluator
        +EngineSnapshot HandleInput(InputEvent evt, string payload)
    }

    class AstNode {
        <<abstract>>
        +string Label
    }
    class NumberNode {
        +double Value
    }
    class UnaryOpNode {
        +TokenType Operator
        +AstNode Operand
    }
    class BinaryOpNode {
        +TokenType Operator
        +AstNode Left
        +AstNode Right
    }

    class CalculatorViewModel {
        -ICalculatorEngine _engine
        +string DisplayExpression
        +string DisplayResult
        +bool IsInspectorVisible
        +ICommand KeyPressCommand
        +ICommand ToggleInspectorCommand
    }

    IUIFiniteAutomaton <|.. UiStateMachine
    ILexer <|.. DfaLexer
    IParser <|.. LL1Parser
    IEvaluator <|.. AstEvaluator
    ICalculatorEngine <|.. CalculatorEngine

    CalculatorEngine --> IUIFiniteAutomaton
    CalculatorEngine --> ILexer
    CalculatorEngine --> IParser
    CalculatorEngine --> IEvaluator

    AstNode <|-- NumberNode
    AstNode <|-- UnaryOpNode
    AstNode <|-- BinaryOpNode

    CalculatorViewModel --> ICalculatorEngine
```

### 3.2. Thiết kế các cấu trúc dữ liệu bất biến (C# `record` trong `CalcCheck.Core`)
```csharp
public enum UiState
{
    S0_INIT, S1_NUM_INT, S2_NUM_DEC, S3_OP,
    S4_OPEN_PAREN, S5_CLOSE_PAREN, S6_RESULT, S7_ERROR
}

public enum InputEvent
{
    DIGIT, DOT, BIN_OP, MINUS, LPAREN, RPAREN, EQUALS, BACKSPACE, CLEAR
}

public enum TokenType
{
    NUM, PLUS, MINUS, MUL, DIV, POW, LPAREN, RPAREN, EOF
}

public sealed record Token(TokenType Type, string Lexeme, int Position);

public sealed record TransitionRecord(
    int Step, UiState FromState, InputEvent Event, string Payload, UiState ToState, bool Accepted);

public sealed record ParseTraceStep(
    int Step, string StackSnapshot, string RemainingInput, string Action);

public sealed record EngineSnapshot(
    string Expression,
    string DisplayValue,
    UiState CurrentState,
    string? ErrorMessage,
    int? ErrorPosition,
    IReadOnlyList<TransitionRecord> DfaHistory,
    IReadOnlyList<Token> Tokens,
    IReadOnlyList<ParseTraceStep> LL1Trace,
    AstNode? AstRoot);
```

---

## 4. Thiết kế Luồng Tương tác (Sequence Diagrams)

### 4.1. Luồng chuẩn (Happy Path): Nhấn `=` tính biểu thức `-2 * (3 + 4)`

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant View as MainWindow (WPF)
    participant VM as CalculatorViewModel
    participant Engine as CalculatorEngine
    participant FSM as UiStateMachine
    participant Lexer as DfaLexer
    participant Parser as LL1Parser
    participant Eval as AstEvaluator

    User->>View: Nhấn phím '='
    View->>VM: KeyPressCommand(EQUALS)
    VM->>Engine: HandleInput(EQUALS, "=")
    Engine->>FSM: Lấy biểu thức hiện tại "-2*(3+4)"
    Engine->>Lexer: Tokenize("-2*(3+4)")
    Lexer-->>Engine: LexResult(Success, Tokens[9])
    Engine->>Parser: Parse(Tokens)
    Parser-->>Engine: ParseResult(Success, AstRoot, LL1Trace[13])
    Engine->>Eval: Evaluate(AstRoot)
    Eval-->>Engine: EvalResult(Success, -14)
    Engine->>FSM: SetResult("-14") (chuyển S6_RESULT)
    Engine-->>VM: EngineSnapshot(Result="-14", Tokens, LL1Trace, AstRoot)
    VM-->>View: OnPropertyChanged (cập nhật Màn hình & 4 Tab Inspector)
```

### 4.2. Luồng xử lý lỗi & Phục hồi (Error & Recovery Path — Chia 0 / Phản ví dụ)

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant VM as CalculatorViewModel
    participant Engine as CalculatorEngine
    participant FSM as UiStateMachine
    participant Eval as AstEvaluator

    User->>VM: Nhấn '=' cho biểu thức "10/(3-3)"
    VM->>Engine: HandleInput(EQUALS, "=")
    Note over Engine: Lexer OK, LL(1) Parser dựng AST OK
    Engine->>Eval: Evaluate(BinaryOp('/', 10, BinaryOp('-', 3, 3)))
    Eval-->>Engine: EvalResult(Fail, "Lỗi chia cho 0")
    Engine->>FSM: ForceError("Lỗi chia cho 0") (chuyển S7_ERROR)
    Engine-->>VM: EngineSnapshot(State=S7_ERROR, ErrorMessage, AstRoot)
    VM-->>User: Hiển thị lỗi + giữ nguyên AST/Trace để giảng viên xem phản ví dụ

    User->>VM: Nhấn 'AC' (CLEAR)
    VM->>Engine: HandleInput(CLEAR, "AC")
    Engine->>FSM: Dispatch(CLEAR) (S7_ERROR -> S0_INIT)
    Engine-->>VM: EngineSnapshot(State=S0_INIT, Expression="", Display="0")
```

---

## 5. Thiết kế Giao diện người dùng (UI Layout — WPF MVVM)

Giao diện chia 2 vùng động: **Vùng Máy tính (cố định bên trái)** và **Vùng Trực quan hóa Học thuật (mở rộng bên phải khi bật `Inspector Mode`)**.

```text
+--------------------------------------+----------------------------------------------------+
| CalcCheck — CT287 Hybrid Calculator  |  [ Inspector Mode: ON ]  [ Preset Demo v ]         |
+--------------------------------------+----------------------------------------------------+
|  Biểu thức:  -2 * (3 + 4)            |  [ UI DFA ] [ Tokens ] [ LL(1) Trace ] [ AST ]     |
|  Kết quả:                       -14  +----------------------------------------------------+
|  Trạng thái DFA: [ S6_RESULT ]       |  (Ví dụ đang mở tab LL(1) Trace / AST)             |
+--------------------------------------+  Step | Stack          | Input          | Action   |
|  [ AC ]  [ ⌫ ]   [ ( ]   [ ) ]       |  -----+----------------+----------------+----------|
|  [  7 ]  [ 8 ]   [ 9 ]   [ / ]       |   1   | E $            | - 2 * (3+4) $  | E->T E'  |
|  [  4 ]  [ 5 ]   [ 6 ]   [ * ]       |   2   | T E' $         | - 2 * (3+4) $  | T->U T'  |
|  [  1 ]  [ 2 ]   [ 3 ]   [ - ]       |   3   | U T' E' $      | - 2 * (3+4) $  | U->- U   |
|  [  0 ]  [ . ]   [ ^ ]   [ + ]       |   4   | - U T' E' $    | - 2 * (3+4) $  | Match -  |
|  [             =             ]       |   ... | ...            | ...            | ...      |
+--------------------------------------+----------------------------------------------------+
|  Thanh trạng thái: OK | O(n) — Lex: 0.1ms | Parse LL(1): 0.2ms | Eval: 0.05ms             |
+-------------------------------------------------------------------------------------------+
```

**Chức năng của thanh `[ Preset Demo v ]` (hỗ trợ thuyết trình bảo vệ đồ án):**
1. *Demo Ưu tiên & Kết hợp:* `-2 ^ 2 + (10 - 3 - 2) * 4` → kết quả `16`.
2. *Demo Lũy thừa kết hợp phải & mũ âm:* `2 ^ 3 ^ 2 + 2 ^ -3` → kết quả `512.125`.
3. *Phản ví dụ lỗi Từ vựng (Lexer Trap):* `12.3.4 + 5` → chỉ rõ lỗi tại vị trí cột `4`.
4. *Phản ví dụ lỗi Cú pháp (`LL(1)`):* `(3 + * 2)` → chỉ rõ xung đột tại ô `T[T, *]` (trống), kỳ vọng `{num, (, -}`.
5. *Phản ví dụ An toàn số học (P5):* `100 / (5 - 5)` → chuyển `S7_ERROR` kèm AST, bấm `AC` phục hồi `S0_INIT`.

---

## 6. Chiến lược Kiểm thử & Kiểm chứng Hình thức (`CalcCheck.Tests` — xUnit + Moq)

### 6.1. Kiểm chứng tự động 6 tính chất CT287 (`FormalPropertiesVerificationTests.cs`)
Thay vì chỉ chứng minh trên giấy, ta viết trực tiếp các bài test kiểm chứng toàn diện trên không gian trạng thái:

- **Kiểm chứng P1 (Reachability bằng BFS):**
  - Khởi tạo hàng đợi BFS với `S0_INIT` và tập `visited = { S0_INIT }`.
  - Với mọi trạng thái lấy ra và mọi sự kiện trong `Enum.GetValues<InputEvent>()` (kèm điều kiện nhánh `EQUALS OK/Fail`), duyệt toàn bộ trạng thái kề.
  - Khẳng định `Assert.Equal(Enum.GetValues<UiState>().Length, visited.Count)` (8/8 trạng thái đều đạt tới được!).
- **Kiểm chứng P2 (No Deadlock / Resettable):**
  - Duyệt mọi `state` trong 8 trạng thái `UiState`, gửi sự kiện `InputEvent.CLEAR`, khẳng định `Assert.Equal(UiState.S0_INIT, nextState)`.
- **Kiểm chứng P3 (Determinism & Totality):**
  - Duyệt đủ $8 \times 9 = 72$ cặp `(UiState, InputEvent)`, khẳng định hàm `Dispatch` luôn trả về một `UiState` hợp lệ và không ném bất kỳ exception nào.
- **Kiểm chứng P4 (LL(1) Conflict-Free):**
  - Kiểm tra tự động thuật toán sinh bảng `LL1ParseTable` từ danh sách luật sinh $G_1$: nếu bất kỳ ô `T[A, t]` nào có từ 2 luật sinh trở lên thì ném `InvalidOperationException` → test khẳng định sinh bảng thành công với **0 xung đột**.

### 6.2. Kiểm thử đơn vị cô lập bằng xUnit (`[Fact]`, `[Theory]`, `[InlineData]`) & Moq

| Lớp kiểm thử | Kỹ thuật | Các ca kiểm thử trọng tâm (bao gồm Phản ví dụ) |
| :--- | :--- | :--- |
| **`DfaLexerTests`** | xUnit `[Theory]` | Số nguyên/thực chuẩn (`0`, `3.14`), bỏ khoảng trắng; **Phản ví dụ lỗi:** `12.`, `.5` (khi dán raw), `1.2.3`, `5 @ 2` |
| **`LL1ParserTests`** | xUnit `[Theory]` | Ưu tiên toán tử (`2+3*4=14`), kết hợp trái (`10-3-2=5`, `24/6/2=2`), kết hợp phải (`2^3^2=512`), dấu âm (`-2^2=-4`, `(-2)^2=4`, `2^-3=0.125`), ngoặc sâu `((((1+2))))`; **Phản ví dụ lỗi:** `()`, `(1+2`, `1+2)`, `5+*3`, `3+` |
| **`AstEvaluatorTests`** | xUnit `[Fact]` / `[Theory]` | Phép toán chuẩn, chuẩn hóa `-0`; **Phản ví dụ lỗi (P5):** `1/0`, `10/(2-2)`, `(-2)^0.5` (`NaN`), `10^500` (`Overflow`) |
| **`CalculatorViewModelTests`** | **xUnit + Moq** | Dùng `Mock<ICalculatorEngine>` kiểm tra Command binding, bật/tắt `IsInspectorVisible`, hiển thị thông báo lỗi khi Engine trả `S7_ERROR` mà không cần mở cửa sổ WPF |
| **`TerminationStressTests`** | xUnit `[Fact]` | Kiểm chứng **P6**: chạy 1.000 chuỗi ngẫu nhiên (cả hợp lệ lẫn nhiễu ký tự) độ dài 100–500 ký tự, khẳng định mọi lượt chạy đều dừng < 50ms và không crash |

---

## 7. Lộ trình triển khai đề xuất cho sinh viên (Implementation Roadmap)

Để làm đồ án mượt, ít lỗi và luôn có kết quả kiểm chứng ở từng bước, bạn nên code theo **5 chặng** sau:

1. **Chặng 1 — Khởi tạo Solution & Viết `DfaLexer` + `DfaLexerTests`:**
   - Tạo `CalcCheck.Core` và `CalcCheck.Tests`.
   - Cài đặt `DfaLexer` theo sơ đồ Mục 2.2 và viết xong toàn bộ test xUnit cho số, toán tử và lỗi từ vựng.
2. **Chặng 2 — Viết `LL1ParseTable`, `LL1Parser`, `AstEvaluator` + Unit Tests:**
   - Cài đặt bảng `LL(1)` (tốt nhất viết luôn hàm **Fixed-Point Iteration** tự tính `FIRST` & `FOLLOW` để sinh bảng `LL(1)` động — vừa kiểm chứng P4 tự động, vừa ghi điểm tuyệt đối với thầy!).
   - Cài đặt `LL1Parser` dựng cây AST (nhớ giữ accumulator kết hợp trái cho `E'`, `T'`) kèm ghi nhận `LL1Trace`.
   - Cài đặt `AstEvaluator` và chạy xanh toàn bộ test ưu tiên, kết hợp, chia 0.
3. **Chặng 3 — Viết `UiStateMachine` + `FormalPropertiesVerificationTests`:**
   - Cài đặt bảng chuyển 8 trạng thái + hàm `ReSimulate` cho `Backspace`.
   - Viết test kiểm chứng tự động **P1 (BFS Reachability), P2, P3**.
4. **Chặng 4 — Ghép `CalculatorEngine` & Xây dựng giao diện WPF (`CalcCheck.Wpf`):**
   - Nối Pipeline `FSM → Lexer → Parser → Evaluator` vào `CalculatorEngine`.
   - Làm `MainWindow.xaml` (bàn phím + phím tắt) và `InspectorPanel.xaml` (4 tab trực quan hóa + 5 nút Preset Demo).
   - Viết `CalculatorViewModelTests` bằng **Moq**.
5. **Chặng 5 — Đóng gói báo cáo & Diễn tập bảo vệ:**
   - Trích xuất trực tiếp các sơ đồ Mermaid, bảng `FIRST`/`FOLLOW`, bảng `LL(1)` từ `SRS.md` & `SDD.md` vào báo cáo Word/PDF nộp thầy.
   - Chạy thử `dotnet test` + quay lại 5 kịch bản Preset Demo để chuẩn bị hỏi đáp.
