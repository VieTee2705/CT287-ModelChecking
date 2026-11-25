# Nguồn Tái tạo Đồ thị & Hình ảnh trong Báo cáo CT287 (CalcCheck)

Thư mục này lưu trữ **trọn bộ 6 tệp ảnh PNG gốc (192 DPI)** được nhúng trong quyển báo cáo Word cùng **mã nguồn C# (`DiagramRenderer.cs`)** và **mã Mermaid tương đương** để giảng viên hoặc sinh viên có thể kiểm chứng, chỉnh sửa và vẽ lại giống hệt 100% kết quả trong báo cáo.

## 1. Danh sách 6 tệp đồ thị / hình ảnh
1. `fig_1_1_context_usecase.png` — **Hình 1.1:** Sơ đồ ngữ cảnh và các ca sử dụng (Use Case) của hệ thống CalcCheck.
2. `fig_2_1_architecture.png` — **Hình 2.1:** Kiến trúc phân tầng MVVM và Pipeline xử lý hình thức (`CalcCheck.Core` & `CalcCheck.Wpf`).
3. `fig_2_2_ui_dfa.png` — **Hình 2.2:** Biểu đồ chuyển trạng thái UI Control DFA ($M_{\text{UI}}$ — 8 trạng thái).
4. `fig_2_3_lexer_dfa.png` — **Hình 2.3:** Biểu đồ trạng thái Bộ phân tích từ vựng Lexer DFA ($M_{\text{lex}}$ — 6 trạng thái).
5. `fig_2_4_ast_tree.png` — **Hình 2.4:** Cây cú pháp trừu tượng (AST) của biểu thức `-2 * (3 + 4)` và minh họa tính kết hợp trái/phải.
6. `fig_3_1_test_results.png` — **Hình 3.1:** Biểu đồ tổng hợp kết quả kiểm thử tự động 59/59 ca kiểm thử (vẽ tự động từ số liệu thực tế trong `CalcCheck/TestReport.csv`).

---

## 2. Cách chạy mã nguồn C# để vẽ lại 6 hình ảnh và xuất báo cáo Word
Mọi hình ảnh trong báo cáo được vẽ bằng **WPF `DrawingVisual` + `RenderTargetBitmap` (192 DPI)** trong tệp `DiagramRenderer.cs` (không dùng ảnh chụp màn hình mờ hay vẽ tay thủ công). Riêng **Hình 3.1** đọc trực tiếp cột `Module` và `Outcome` từ tệp `CalcCheck/TestReport.csv` để dựng biểu đồ cột ngang theo số liệu thực tế.

Để chạy lại bộ sinh hình ảnh:
```powershell
dotnet run --project DiagramGenerator.csproj -c Release
```

---

## 3. Mã nguồn Mermaid tương đương (dùng để đối chiếu hoặc mở trên Mermaid Live / Draw.io)

### Hình 1.1 — Sơ đồ Ngữ cảnh & Use Case
```mermaid
flowchart LR
    U1["Người dùng phổ thông (Sinh viên / Cá nhân)"]
    U2["Giảng viên / Người chấm (Reviewer / Presenter)"]

    subgraph SYS["Hệ thống CalcCheck (Desktop .NET 8 WPF)"]
        UC1(["UC-01: Nhập biểu thức qua UI DFA (Chuột / Phím)"])
        UC2(["UC-02: Tính toán biểu thức (Lexer → LL(1) → AST)"])
        UC3(["UC-03: Xóa ký tự (Backspace Re-sim) & Reset (AC)"])
        UC4(["UC-04: Xử lý lỗi & Phục hồi từ trạng thái S7_ERROR"])
        UC5(["UC-05: Bật/Tắt chế độ Trực quan hóa học thuật"])
        UC6(["UC-06: Xem UI DFA Trace, Tokens, LL(1) & Cây AST"])
    end

    TST["CalcCheck.Tests (xUnit + Moq) — Kiểm chứng P1–P6 (59/59 Passed)"]

    U1 --> UC1
    U1 --> UC2
    U1 --> UC3
    U1 --> UC4
    U2 --> UC1
    U2 --> UC2
    U2 --> UC5
    U2 --> UC6
    TST --> SYS
```

### Hình 2.1 — Kiến trúc phân tầng MVVM & Pipeline xử lý hình thức
```mermaid
flowchart TD
    subgraph WPF["TẦNG TRÌNH DIỄN — CalcCheck.Wpf (.NET 8 Windows, WPF MVVM)"]
        V["Views (MainWindow.xaml) — Bàn phím + 4 Tab Academic Inspector + 5 Preset Demo"]
        VM["ViewModels (CalculatorViewModel & AstTreeNodeVM) — Data Binding, RelayCommand"]
        V <--> VM
    end

    subgraph CORE["TẦNG MIỀN LÕI HÌNH THỨC — CalcCheck.Core (.NET 8 Thuần C#)"]
        ENG["CalculatorEngine (Bộ điều phối Pipeline — ICalculatorEngine)"]
        S1["1. UiStateMachine — UI Control DFA (8 trạng thái × 9 sự kiện)"]
        S2["2. DfaLexer — Lexer Regex / DFA (6 trạng thái + bẫy lỗi)"]
        S3["3. LL1Parser & Grammar — Fixed-Point FIRST/FOLLOW + Bảng LL(1) + SDT AST"]
        S4["4. AstEvaluator — Duyệt hậu thứ tự O(n) + An toàn chia 0 / NaN (P5)"]
        ENG --> S1 --> S2 --> S3 --> S4
    end

    subgraph TESTS["TẦNG KIỂM THỬ & KIỂM CHỨNG — CalcCheck.Tests (xUnit + Moq)"]
        XT["59 ca kiểm thử: Unit Tests + Kiểm chứng tự động P1 (BFS), P2, P3, P4, P5, P6"]
    end

    VM --> ENG
    XT --> CORE
```

### Hình 2.2 — Biểu đồ chuyển trạng thái UI Control DFA ($M_{\text{UI}}$)
```mermaid
stateDiagram-v2
    [*] --> S0_INIT
    S0_INIT --> S1_NUM_INT : DIGIT
    S0_INIT --> S2_NUM_DEC : DOT (0.)
    S0_INIT --> S3_OP : MINUS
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
    S3_OP --> S4_OPEN_PAREN : LPAREN
    S3_OP --> S7_ERROR : EQUALS (Fail)

    S4_OPEN_PAREN --> S1_NUM_INT : DIGIT
    S4_OPEN_PAREN --> S3_OP : MINUS

    S5_CLOSE_PAREN --> S3_OP : BIN_OP / MINUS
    S5_CLOSE_PAREN --> S6_RESULT : EQUALS (OK)
    S5_CLOSE_PAREN --> S7_ERROR : EQUALS (Fail)

    S6_RESULT --> S3_OP : BIN_OP (nối Ans)
    S6_RESULT --> S1_NUM_INT : DIGIT (mới)

    S7_ERROR --> S0_INIT : CLEAR (AC)
    S7_ERROR --> S1_NUM_INT : DIGIT (mới)
```

### Hình 2.3 — Biểu đồ trạng thái Lexer DFA ($M_{\text{lex}}$)
```mermaid
stateDiagram-v2
    [*] --> q0_START
    q0_START --> q0_START : whitespace
    q0_START --> q1_INT : digit [0-9]
    q0_START --> q4_OP : + - * / ^ ( )
    q0_START --> qE_ERROR : '.' hoặc ký tự lạ

    q1_INT --> q1_INT : digit [0-9]
    q1_INT --> q2_DOT : '.'
    q2_DOT --> q3_FLOAT : digit [0-9]
    q2_DOT --> qE_ERROR : không phải digit (12.)
    q3_FLOAT --> q3_FLOAT : digit [0-9]
    q3_FLOAT --> qE_ERROR : '.' thứ 2 (1.2.3)
```

### Hình 2.4 — Cây cú pháp trừu tượng (AST) của `-2 * (3 + 4)`
```mermaid
flowchart TD
    Root["BinaryOp (*)  = -14"]
    Neg["UnaryOp (-)  = -2"]
    Add["BinaryOp (+)  = 7"]
    N2["Number (2)  = 2"]
    N3["Number (3)  = 3"]
    N4["Number (4)  = 4"]

    Root --> Neg --> N2
    Root --> Add
    Add --> N3
    Add --> N4
```
