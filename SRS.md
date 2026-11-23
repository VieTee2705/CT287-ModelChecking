# Đặc tả Yêu cầu Phần mềm (SRS)
## Đồ án cuối kỳ CT287 – Ứng dụng Máy tính Cá nhân (Hybrid Formal Calculator)

> **Thông tin tài liệu**
> - **Tên dự án:** CalcCheck — Ứng dụng Máy tính Cá nhân Hybrid tích hợp Trực quan hóa Otomat & Bộ phân tích cú pháp `LL(1)`
> - **Học phần:** CT287 – Kiểm chứng mô hình (*Model Checking*) — Trường CNTT&TT (CICT), Đại học Cần Thơ
> - **Chuẩn áp dụng:** IEEE Std 830 / ISO/IEC/IEEE 29148
> - **Nền tảng mục tiêu:** Desktop .NET 8 (C# WPF — kiến trúc MVVM; kèm bộ kiểm thử tự động xUnit + Moq)
> - **Tài liệu liên quan:** [CT287_Model_Checking_Knowledge.md](file:///d:/CTU_SubjectFile/CT287/CT287_Model_Checking_Knowledge.md) · [SDD.md](file:///d:/CTU_SubjectFile/CT287/SDD.md)
> - **Phiên bản:** 1.0

---

## 1. Giới thiệu (Introduction)

### 1.1. Mục đích
Tài liệu Đặc tả Yêu cầu Phần mềm (SRS) này mô tả đầy đủ các yêu cầu chức năng, phi chức năng, ràng buộc kỹ thuật và tiêu chí kiểm chứng hình thức cho đồ án cuối kỳ môn **CT287 – Kiểm chứng mô hình**. Tài liệu giúp sinh viên nắm rõ:
1. Ứng dụng máy tính cá nhân cần làm được những gì để vừa hoạt động chuẩn xác như một phần mềm thực tế, vừa chứng minh được việc vận dụng trọn vẹn kiến thức CT287.
2. Những yêu cầu bắt buộc về mô hình hóa hình thức (DFA, Regex, CFG, `LL(1)`, kiểm chứng bất biến & phản ví dụ) nhằm đáp ứng tiêu chí đánh giá của giảng viên.
3. Làm cơ sở trực tiếp cho tài liệu thiết kế chi tiết [SDD.md](file:///d:/CTU_SubjectFile/CT287/SDD.md) và bộ kiểm thử nghiệm thu bằng xUnit/Moq.

### 1.2. Phạm vi dự án (Scope)
**CalcCheck** là một ứng dụng máy tính cá nhân chạy trên hệ điều hành Windows (.NET Desktop) theo **mô hình lai (Hybrid)**:
- **Tầng điều khiển giao diện (UI Controller):** Toàn bộ hành vi bấm nút và nhập bàn phím được điều khiển chặt chẽ bởi một **Otomat hữu hạn đơn định (UI DFA)** gồm 8 trạng thái tường minh, loại bỏ các trạng thái nhập liệu bất hợp lệ (như gõ hai dấu thập phân liên tiếp `12..3` hoặc kẹt ở trạng thái lỗi).
- **Tầng xử lý biểu thức tự cài đặt (Expression Engine):** Hỗ trợ nhập và tính toán biểu thức số học lồng nhau tùy ý với thứ tự ưu tiên chuẩn (`+`, `-`, `*`, `/`, `^`, dấu âm một ngôi, ngoặc `(` `)`), được xây dựng hoàn toàn từ đầu gồm:
  - **Lexer (Phân tích từ vựng)** cài đặt bằng **Regex / DFA**.
  - **Parser (Phân tích cú pháp)** cài đặt bằng **CFG đã khử đệ quy trái** và **bảng phân tích dự đoán `LL(1)`** sinh cây cú pháp trừu tượng (**AST**).
  - **Evaluator (Bộ định giá)** duyệt AST và kiểm soát an toàn ngoại lệ số học (chia cho 0, tràn số).
- **Chế độ Trực quan hóa Học thuật (*Academic Inspector Mode*):** Tích hợp khung quan sát trực tiếp bên cạnh bàn phím máy tính, hiển thị theo thời gian thực:
  1. Trạng thái hiện tại và lịch sử chuyển trạng thái của **UI DFA**.
  2. Luồng **Token** do Lexer tách ra.
  3. Bảng vết Stack / Action của bộ phân tích **`LL(1)`** và cấu trúc **Cây cú pháp (AST)**.
  4. **Phản ví dụ / Vị trí lỗi chính xác** khi biểu thức vi phạm luật từ vựng hoặc cú pháp.

**Ngoài phạm vi (Out of Scope):**
- Không sử dụng các hàm đánh giá biểu thức có sẵn (`DataTable.Compute()`, `CSharpScript.EvaluateAsync()`, NCalc, Roslyn, hoặc gọi `eval()` từ engine bên thứ ba).
- Không hỗ trợ giải phương trình đại số ký hiệu (CAS), vẽ đồ thị 2D/3D, ma trận, hay chuyển đổi hệ cơ số (có thể mở rộng ở phiên bản sau).

### 1.3. Thuật ngữ & Chữ viết tắt
| Thuật ngữ | Giải thích |
| :--- | :--- |
| **DFA / FSM** | *Deterministic Finite Automaton / Finite State Machine* — Otomat / Máy trạng thái hữu hạn đơn định |
| **Regex** | *Regular Expression* — Biểu thức chính quy |
| **CFG** | *Context-Free Grammar* — Văn phạm phi ngữ cảnh |
| **`LL(1)`** | Bộ phân tích cú pháp Top-Down đọc trái sang phải, dẫn xuất cực trái, nhìn trước 1 token |
| **AST** | *Abstract Syntax Tree* — Cây cú pháp trừu tượng |
| **Counterexample** | Phản ví dụ — chuỗi đầu vào hoặc vết trạng thái cụ thể chứng minh hệ thống/biểu thức vi phạm đặc tả |
| **MVVM** | *Model–View–ViewModel* — Mẫu kiến trúc chuẩn trong WPF giúp tách biệt logic nghiệp vụ để kiểm thử đơn vị |
| **xUnit / Moq** | Framework viết Unit Test và thư viện tạo đối tượng giả lập (Mock) trong hệ sinh thái .NET |

### 1.4. Ánh xạ tổng quan với kiến thức CT287
| Trụ cột kiến thức CT287 | Cách hiện thực hóa trong đồ án CalcCheck |
| :--- | :--- |
| **Sets, Relations & Formal Proofs** | Định nghĩa hình thức các bộ tuple ($M_{\text{UI}}, M_{\text{lex}}, G_1$); chứng minh các tính chất an toàn (`P1–P6`) và xuất **Counterexample** khi lỗi |
| **DFA & Finite State Systems** | Cài đặt `UI State Machine` (8 trạng thái) và `Lexer DFA` (nhận dạng số nguyên/thực, toán tử, trạng thái bẫy `LEX_ERROR`) |
| **Regular Expressions** | Đặc tả chính quy cho từng loại Token (`NUM`, toán tử, khoảng trắng) và ánh xạ trực tiếp sang Lexer DFA |
| **Context-Free Grammars (CFG)** | Xây dựng văn phạm biểu thức số học hỗ trợ ngoặc lồng nhau vô hạn và thứ tự ưu tiên toán tử |
| **Top-Down Parsing & `LL(1)`** | Khử đệ quy trái + rút gọn tiền tố chung, tính tập `FIRST`/`FOLLOW` bằng lặp điểm bất động, xây bảng `LL(1)` không xung đột |
| **Computability / Termination** | Bảo đảm bộ phân tích dừng trong $O(n)$ với mọi đầu vào hữu hạn (không vòng lặp vô hạn), nhận diện rõ ranh giới Regex vs. CFG |

---

## 2. Mô tả tổng quan (Overall Description)

### 2.1. Ngữ cảnh sản phẩm (Product Perspective)
CalcCheck là ứng dụng desktop độc lập (standalone), không yêu cầu kết nối Internet hay cơ sở dữ liệu ngoài. Kiến trúc hệ thống tách biệt hoàn toàn **lõi xử lý hình thức (`CalcCheck.Core`)** khỏi **giao diện người dùng (`CalcCheck.Wpf`)** để đảm bảo mọi otomat, bộ phân tích cú pháp và bộ định giá đều có thể kiểm chứng độc lập thông qua dự án kiểm thử (`CalcCheck.Tests`).

```mermaid
flowchart LR
    User["Người dùng / Giảng viên"] -->|"Click nút / Gõ phím"| UI["CalcCheck.Wpf — Giao diện Desktop .NET"]
    UI -->|"Sự kiện UI (DIGIT, OP, ...)"| FSM["UI Control DFA (8 trạng thái)"]
    FSM -->|"Chuỗi biểu thức hợp lệ"| Lexer["Lexer (Regex / DFA)"]
    Lexer -->|"Danh sách Token"| Parser["Parser (CFG / LL(1))"]
    Parser -->|"Cây AST + Stack Trace"| Eval["Evaluator (Tính toán an toàn)"]
    Eval -->|"Kết quả / Trạng thái lỗi"| FSM
    FSM -->|"Cập nhật hiển thị + Dữ liệu trực quan hóa"| UI
    Tests["CalcCheck.Tests (xUnit + Moq)"] -->|"Kiểm thử tự động & Kiểm chứng P1-P6"| FSM
    Tests --> Lexer
    Tests --> Parser
    Tests --> Eval
```

### 2.2. Tác nhân & Biểu đồ Use Case

1. **Người dùng phổ thông (Standard User):** Sử dụng máy tính cá nhân để nhập và tính các biểu thức số học bằng chuột hoặc bàn phím.
2. **Giảng viên / Sinh viên trình bày (Reviewer / Presenter):** Bật **Chế độ Trực quan hóa Học thuật** để kiểm tra trực tiếp trạng thái UI DFA, luồng Token, vết chạy bảng `LL(1)`, cây AST và thử các ca kiểm thử biên / phản ví dụ khi chấm đồ án.

```mermaid
flowchart LR
    U1["Người dùng phổ thông"]
    U2["Giảng viên / Người đánh giá"]

    UC1(["UC-01: Nhập biểu thức qua bàn phím/nút bấm theo UI DFA"])
    UC2(["UC-02: Tính toán giá trị biểu thức số học"])
    UC3(["UC-03: Chỉnh sửa & Xóa dữ liệu (Backspace / AC)"])
    UC4(["UC-04: Xử lý & Phục hồi từ trạng thái lỗi (S7_ERROR)"])
    UC5(["UC-05: Bật/Tắt chế độ Trực quan hóa học thuật"])
    UC6(["UC-06: Kiểm tra Token, UI DFA Trace, LL(1) Stack & AST"])

    U1 --> UC1
    U1 --> UC2
    U1 --> UC3
    U1 --> UC4
    U2 --> UC1
    U2 --> UC2
    U2 --> UC5
    U2 --> UC6
```

### 2.3. Ràng buộc thiết kế & Triển khai
- **Ngôn ngữ & Nền tảng:** C# trên **.NET 8** (LTS), giao diện **WPF** (khuyến nghị vì hỗ trợ Binding/MVVM mượt cho màn hình trực quan hóa; có thể thay lớp View bằng WinForms mà không đổi `CalcCheck.Core`).
- **Quy tắc "Zero Eval":** Nghiêm cấm sử dụng bất kỳ bộ đánh giá biểu thức có sẵn nào của .NET hay thư viện ngoài để tính toán biểu thức.
- **Tách lớp kiểm thử được:** Mọi thành phần lõi (`IUIFiniteAutomaton`, `ILexer`, `IParser`, `IEvaluator`) phải giao tiếp qua Interface rõ ràng để viết Unit Test cô lập bằng **xUnit** và **Moq**.

---

## 3. Yêu cầu chức năng (Functional Requirements)

### 3.1. FR-01: Điều khiển nhập liệu bằng Máy trạng thái hữu hạn (UI DFA)
Hệ thống phải quản lý toàn bộ luồng tương tác nhập liệu thông qua **UI DFA** gồm 8 trạng thái (`S0_INIT`, `S1_NUM_INT`, `S2_NUM_DEC`, `S3_OP`, `S4_OPEN_PAREN`, `S5_CLOSE_PAREN`, `S6_RESULT`, `S7_ERROR`):
- **FR-01.1:** Hỗ trợ nhập liệu đồng bộ qua **nút bấm trên giao diện** và **bàn phím vật lý** (`0–9`, `.`, `+`, `-`, `*`, `/`, `^`, `(`, `)`, `Enter`/`=`, `Backspace`, `Esc`/`Delete`).
- **FR-01.2:** Tại trạng thái `S2_NUM_DEC`, hệ thống phải **từ chối/bỏ qua** sự kiện nhấn dấu `.` tiếp theo trên cùng một toán hạng số (ngăn lỗi nhập kiểu `3.14.5` ngay từ UI).
- **FR-01.3:** Tại trạng thái `S3_OP`:
  - Nếu người dùng nhập một toán tử hai ngôi khác (`+`, `*`, `/`, `^`), hệ thống thay thế toán tử liền trước (nếu trước đó là toán tử hai ngôi) hoặc từ chối hợp lệ theo bảng chuyển trạng thái, tránh chuỗi toán tử vô nghĩa như `5+*3`.
  - Riêng dấu `-` được cho phép đứng sau `S0_INIT`, `S4_OPEN_PAREN` hoặc `S3_OP` để hỗ trợ số âm một ngôi (ví dụ: `-5`, `(-3)`, `2*-4`, `2^-3`).
- **FR-01.4:** Tại trạng thái `S6_RESULT` (ngay sau khi nhấn `=` thành công):
  - Nhấn `DIGIT` hoặc `(` → bắt đầu biểu thức mới (reset bộ đệm, chuyển sang `S1_NUM_INT` hoặc `S4_OPEN_PAREN`).
  - Nhấn toán tử (`+`, `-`, `*`, `/`, `^`) → giữ lại kết quả trước làm toán hạng đầu và nối tiếp toán tử (chuyển sang `S3_OP`).
- **FR-01.5:** Tại trạng thái `S7_ERROR`:
  - Chặn mọi thao tác nối tiếp toán tử hay tính lại.
  - Phục hồi về `S0_INIT` ngay khi nhấn `AC`/`Esc`, hoặc tự reset và bắt đầu nhập mới khi nhấn `DIGIT` / `(` / `-`.
- **FR-01.6:** Hỗ trợ xóa từng ký tự (`Backspace`) và tự động đồng bộ lại trạng thái DFA tương ứng với tiền tố biểu thức còn lại (bằng cách mô phỏng lại chuỗi tiền tố từ `S0_INIT`).

### 3.2. FR-02: Phân tích từ vựng tự cài đặt bằng Regex / DFA (Lexer)
- **FR-02.1:** Phân tách chuỗi biểu thức đầu vào thành danh sách có thứ tự các `Token(Type, Lexeme, Position)` kết thúc bằng `EOF` (`$`).
- **FR-02.2:** Nhận dạng đầy đủ các loại Token theo đặc tả chính quy:
  - Số nguyên & số thập phân (`NUM`): `[0-9]+(\.[0-9]+)?`
  - Toán tử: `PLUS` (`+`), `MINUS` (`-`), `MUL` (`*`), `DIV` (`/`), `POW` (`^`)
  - Dấu ngoặc: `LPAREN` (`(`), `RPAREN` (`)`)
  - Bỏ qua khoảng trắng `[ \t\r\n]+` (hữu ích khi người dùng dán biểu thức từ Clipboard).
- **FR-02.3:** Khi gặp ký tự không hợp lệ (ví dụ: `@`, `a`, `12.`, `1.2.3`), Lexer phải chuyển sang trạng thái bẫy `LEX_ERROR` và trả về đối tượng lỗi chứa **vị trí chỉ mục ký tự sai** cùng thông điệp tiếng Việt/Anh rõ ràng.

### 3.3. FR-03: Phân tích cú pháp bằng CFG & Bảng `LL(1)` (Parser & AST)
- **FR-03.1:** Chấp nhận mọi biểu thức số học hợp lệ sinh từ văn phạm `LL(1)` $G_1$ hỗ trợ:
  - Phép cộng `+`, trừ `-` (độ ưu tiên thấp nhất, **kết hợp trái**: `10 - 3 - 2 = (10 - 3) - 2 = 5`).
  - Phép nhân `*`, chia `/` (độ ưu tiên trung bình, **kết hợp trái**: `24 / 6 / 2 = (24 / 6) / 2 = 2`).
  - Phép lũy thừa `^` (độ ưu tiên cao nhất trong toán tử hai ngôi, **kết hợp phải**: `2 ^ 3 ^ 2 = 2 ^ (3 ^ 2) = 512`).
  - Dấu âm một ngôi `-` (độ ưu tiên cao hơn `*`, `/`, thấp hơn `^`: `-2 ^ 2 = -(2 ^ 2) = -4`, `(-2) ^ 2 = 4`, `2 ^ -3 = 0.125`).
  - Dấu ngoặc tròn lồng nhau ở độ sâu tùy ý `( ... )`.
- **FR-03.2:** Cài đặt bộ phân tích bằng **bảng dự đoán `LL(1)`** (không quay lui, không đệ quy trái), đồng thời xây dựng **Cây cú pháp trừu tượng (AST)** tương ứng.
- **FR-03.3:** Khi gặp lỗi cú pháp (thiếu ngoặc đóng `)`, thừa ngoặc đóng, ngoặc rỗng `()`, thiếu toán hạng `5 + * 2`, biểu thức kết thúc bằng toán tử `3 +`), Parser phải dừng ngay tại token xung đột đầu tiên và báo rõ: **token gặp phải**, **tập token kỳ vọng (dựa trên bảng `LL(1)` / `FIRST`)**, và **vị trí lỗi**.
- **FR-03.4:** Ghi nhận đầy đủ **nhật ký bước chạy `LL(1)`** (`Step`, `Stack`, `Remaining Input`, `Matched / Predicted Production`) để cung cấp cho chế độ Trực quan hóa Học thuật.

### 3.4. FR-04: Định giá biểu thức & An toàn số học (Evaluator)
- **FR-04.1:** Duyệt hậu thứ tự (*Post-order traversal*) trên cây AST để tính ra giá trị số thực chính xác (dùng kiểu `double` chuẩn IEEE 754, có chuẩn hóa định dạng hiển thị tránh nhiễu số học dấu phẩy động cơ bản như `-0` → `0`, `0.1 + 0.2` làm tròn hiển thị hợp lý tối đa 12 chữ số có nghĩa).
- **FR-04.2:** Kiểm tra an toàn trước khi thực thi từng nút phép toán:
  - **Chia cho 0:** Nếu mẫu số của `/` bằng `0` (kể cả mẫu là biểu thức con như `10 / (2 - 2)`) → ném lỗi miền `DivisionByZeroError` và chuyển UI DFA sang `S7_ERROR`.
  - **Phép toán không xác định / Tràn số:** Nếu kết quả là `NaN` (ví dụ `(-2) ^ 0.5`) hoặc `Infinity` / `-Infinity` (tràn số lũy thừa lớn `10 ^ 500`) → chuyển UI DFA sang `S7_ERROR` kèm thông báo nguyên nhân cụ thể.

### 3.5. FR-05: Chế độ Trực quan hóa Học thuật (*Academic Inspector Mode*)
- **FR-05.1:** Cung cấp nút bật/tắt (`Inspector Mode: ON / OFF`) ngay trên thanh tiêu đề cửa sổ chính; khi `OFF` hiển thị gọn như một máy tính cá nhân tiêu chuẩn, khi `ON` mở rộng bảng điều khiển học thuật bên phải gồm 4 tab/khung:
  1. **UI DFA Monitor:** Hiển thị tên trạng thái hiện tại (ví dụ `S1_NUM_INT`), nút/sự kiện vừa nhận, và danh sách lịch sử chuyển trạng thái dạng `S0_INIT --(DIGIT)--> S1_NUM_INT`.
  2. **Lexer Token Stream:** Hiển thị bảng/thẻ các Token (`[NUM: "12"]`, `[PLUS: "+"]`, ...) kèm vị trí ký tự.
  3. **`LL(1)` Stack Trace:** Hiển thị bảng từng bước khớp (`Match`) và dự đoán (`Predict`) với 4 cột: `Bước`, `Ngăn xếp (Stack)`, `Đầu vào còn lại`, `Hành động / Luật sinh`.
  4. **AST / Parse Tree View:** Hiển thị cấu trúc cây cú pháp của biểu thức vừa tính (dạng TreeView phân cấp hoặc sơ đồ nút trực quan), cho thấy rõ thứ tự ưu tiên và tính kết hợp toán tử.
- **FR-05.2:** Cho phép người dùng/giảng viên chọn nhanh một số **biểu thức mẫu kiểm chứng** (Preset Test Cases: biểu thức đúng có ưu tiên phức tạp, phản ví dụ lỗi từ vựng, phản ví dụ lỗi cú pháp, phản ví dụ chia 0) để trình diễn nhanh khi bảo vệ đồ án.

### 3.6. FR-06: Kiểm thử tự động & Xác minh tính chất
- **FR-06.1:** Cung cấp dự án kiểm thử đơn vị độc lập `CalcCheck.Tests` dùng **xUnit** (`[Fact]`, `[Theory]`, `[InlineData]`) và **Moq** (kiểm thử `CalculatorViewModel` và `CalculatorEngine` bằng cách mock `ILexer`, `IParser`, `IEvaluator`).
- **FR-06.2:** Có bộ test riêng kiểm chứng tự động 6 tính chất hình thức `P1–P6` (mục 5) bằng thuật toán duyệt đồ thị BFS trên UI DFA và kiểm tra ma trận chuyển trạng thái toàn phần.

### 3.7. Đặc tả tóm tắt các Use Case chính
| Mã UC | Tên Use Case | Tiền điều kiện | Luồng chính | Hậu điều kiện |
| :--- | :--- | :--- | :--- | :--- |
| **UC-01** | Nhập biểu thức theo UI DFA | Ứng dụng đang mở | Người dùng bấm nút/gõ phím → ViewModel ánh xạ sang `InputEvent` → UI DFA chuyển trạng thái & cập nhật chuỗi hiển thị | Biểu thức và trạng thái DFA cập nhật đồng bộ |
| **UC-02** | Tính toán biểu thức | Có biểu thức khác rỗng, không ở `S7_ERROR` | Nhấn `=` → Lexer tách Token → `LL(1)` Parser tạo AST → Evaluator tính giá trị → UI DFA chuyển `S6_RESULT` | Hiển thị kết quả & cập nhật 4 tab Inspector |
| **UC-03** | Xóa ký tự / Làm mới | Bất kỳ trạng thái nào | Nhấn `⌫` xóa 1 ký tự và đồng bộ lại trạng thái DFA; hoặc nhấn `AC` đưa về `S0_INIT` | Chuỗi rỗng hoặc rút gọn 1 ký tự, trạng thái khớp |
| **UC-04** | Xử lý & Phục hồi lỗi | Xảy ra lỗi từ vựng, cú pháp hoặc số học | Hệ thống chuyển sang `S7_ERROR`, hiển thị vị trí lỗi/nguyên nhân → Người dùng nhấn `AC` (hoặc số mới) | Hệ thống phục hồi sạch về `S0_INIT` (hoặc `S1_NUM_INT`) |
| **UC-05** | Bật/Tắt chế độ Trực quan hóa học thuật | Ứng dụng đang mở | Bấm nút `Inspector Mode: ON/OFF` trên thanh tiêu đề để mở rộng hoặc thu gọn bảng phân tích | Giao diện chuyển đổi mượt giữa chế độ chuẩn và chế độ học thuật |
| **UC-06** | Kiểm tra Token, UI DFA Trace, `LL(1)` Stack & AST | `Inspector Mode` đang bật | Nhập biểu thức hoặc chọn `Preset Demo` → Duyệt qua 4 tab (`UI DFA`, `Tokens`, `LL(1) Trace`, `AST`) | Hiển thị đầy đủ bằng chứng hình thức & phản ví dụ cho giảng viên |

---

## 4. Yêu cầu phi chức năng (Non-Functional Requirements)

| Mã NFR | Danh mục | Yêu cầu cụ thể & Chỉ số đo lường |
| :--- | :--- | :--- |
| **NFR-01** | **Hiệu năng** | Độ phức tạp thời gian của Lexer, `LL(1)` Parser và Evaluator đều là $O(n)$ theo độ dài biểu thức $n$. Thời gian phản hồi khi nhấn `=` với biểu thức độ dài $\le 500$ ký tự phải **< 50 ms**. |
| **NFR-02** | **Độ tin cậy & An toàn** | Ứng dụng **không bao giờ crash** (unhandled exception) với mọi tổ hợp bấm phím ngẫu nhiên hoặc biểu thức sai định dạng. 100% lỗi đều được bắt và chuyển có kiểm soát về trạng thái `S7_ERROR`. |
| **NFR-03** | **Khả năng kiểm thử** | Toàn bộ logic DFA, Lexer, Parser, Evaluator nằm trong thư viện lớp `CalcCheck.Core` không phụ thuộc WPF UI. Độ bao phủ Unit Test (Line/Branch Coverage) cho `CalcCheck.Core` đạt **$\ge 85\%$**. |
| **NFR-04** | **Tính khả dụng (Usability)** | Giao diện rõ ràng, hỗ trợ đầy đủ phím tắt bàn phím, thông báo lỗi chỉ rõ nguyên nhân và vị trí ký tự/token sai; chế độ Inspector đóng mở bằng 1 cú click. |
| **NFR-05** | **Khả năng bảo trì** | Tuân thủ MVVM + Dependency Injection nhẹ; dễ dàng mở rộng thêm hàm khoa học (`sin`, `cos`, `sqrt`) bằng cách bổ sung Token vào Lexer và 1 luật sinh vào văn phạm `LL(1)` mà không phá vỡ kiến trúc cũ. |

---

## 5. Yêu cầu kiểm chứng hình thức & Tiêu chí nghiệm thu CT287

Để thỏa mãn trọn vẹn tinh thần môn **CT287 – Model Checking**, đồ án phải chứng minh và kiểm chứng được **6 tính chất hình thức** sau:

| Mã | Tên tính chất | Phát biểu hình thức / Tiêu chí kiểm chứng | Cách chứng minh / kiểm tra trong đồ án |
| :--- | :--- | :--- | :--- |
| **P1** | **Tính đạt tới (*Reachability*)** | Mọi trạng thái $q \in Q_{\text{UI}}$ đều đạt tới được từ $S_0$ ($\forall q \in Q_{\text{UI}},\; \exists w \in \Sigma_{\text{evt}}^* : \hat{\delta}(S_0, w) = q$). | Unit Test chạy thuật toán **BFS** từ `S0_INIT` trên bảng chuyển trạng thái, khẳng định tập trạng thái thăm được bằng đúng $Q_{\text{UI}}$ (8/8 trạng thái). |
| **P2** | **Không bế tắc & Phục hồi (*No Deadlock / Resettable*)** | Từ mọi trạng thái $q \in Q_{\text{UI}}$ (kể cả `S7_ERROR`), luôn trở về `S0_INIT` trong 1 bước qua `CLEAR`: $\forall q \in Q_{\text{UI}},\; \delta(q, \text{CLEAR}) = S_0$. | Kiểm tra vét cạn bảng chuyển trạng thái cho toàn bộ $Q_{\text{UI}}$ trong xUnit. |
| **P3** | **Tính đơn định & Toàn phần (*Determinism & Totality*)** | Hàm chuyển $\delta_{\text{UI}}: Q_{\text{UI}} \times \Sigma_{\text{evt}} \to Q_{\text{UI}}$ xác định duy nhất 1 trạng thái đích cho mọi cặp $(q, e)$ — không có ô trống, không mơ hồ. | Kiểm tra ma trận $8 \times 9 = 72$ cặp $(q, e)$ đều trả về đúng 1 trạng thái hợp lệ mà không ném ngoại lệ. |
| **P4** | **Tính `LL(1)` không xung đột & Đúng đắn ngữ pháp** | Mọi ô trong bảng phân tích `T[Nonterminal, Terminal]` chứa **tối đa 1 luật sinh**; văn phạm bảo toàn đúng thứ tự ưu tiên & kết hợp toán tử (`-`, `*`, `/`, `+`, `^`). | Chứng minh toán học qua tập `FIRST`/`FOLLOW` trong `SDD.md` + Test tự động kiểm tra không có xung đột ô bảng + `[Theory]` trên các biểu thức chuẩn và phản ví dụ sai cú pháp. |
| **P5** | **An toàn số học (*Arithmetic Safety*)** | Mọi phép chia có mẫu số bằng 0 hoặc tạo `NaN`/`Infinity` đều chuyển hệ thống sang `S7_ERROR` và xuất thông điệp lỗi. | Bộ ca kiểm thử phản ví dụ (`1/0`, `5/(3-3)`, `(-1)^0.5`, `10^1000`). |
| **P6** | **Tính dừng (*Termination*)** | Với mọi đầu vào độ dài hữu hạn $n$, quá trình Lex → Parse → Eval luôn dừng sau hữu hạn bước (không vòng lặp vô hạn do đệ quy trái hay trạng thái kẹt). | Đảm bảo bằng cấu trúc văn phạm đã khử đệ quy trái + kiểm thử Fuzz/stress test với chuỗi ngẫu nhiên dài. |

### Checklist nghiệm thu dành cho sinh viên trước khi bảo vệ đồ án
- [ ] Không dùng `eval()` hay `DataTable.Compute()` ở bất kỳ dòng code nào.
- [ ] Trình bày được bảng chuyển trạng thái 8 trạng thái của UI DFA và chỉ ra các trạng thái bị chặn hợp lệ.
- [ ] Trình bày được lý do phải khử đệ quy trái trong CFG (nếu giữ $E \to E + T$, Top-Down DFS sẽ lặp vô hạn).
- [ ] Trình bày được cách tính tập `FIRST`, `FOLLOW` và bảng `LL(1)` khớp 100% với code đang chạy.
- [ ] Demo được **Chế độ Trực quan hóa Học thuật** với ít nhất 3 kịch bản: (1) Biểu thức lồng ngoặc ưu tiên phức tạp như `-2 ^ 2 + (10 - 3 - 2) * 4`, (2) Phản ví dụ lỗi cú pháp/từ vựng chỉ rõ vị trí sai, (3) Phản ví dụ chia 0 phục hồi sạch bằng `AC`.
- [ ] Chạy `dotnet test` xanh toàn bộ các ca kiểm thử xUnit + Moq (bao gồm kiểm chứng `P1–P6`).

---

## 6. Ma trận truy vết yêu cầu (Requirements Traceability Matrix)

| Mã yêu cầu | Kiến thức CT287 tương ứng | Thiết kế chi tiết trong `SDD.md` | Nhóm kiểm thử (`CalcCheck.Tests`) |
| :--- | :--- | :--- | :--- |
| **FR-01** | DFA (5-tuple, Trap state) | Mục 2.1 — Thiết kế UI Control DFA | `UiStateMachineTests` (72 transitions + BFS) |
| **FR-02** | Regex & Lexer DFA | Mục 2.2 — Thiết kế Lexer DFA | `DfaLexerTests` (`[Theory]` hợp lệ & lỗi từ vựng) |
| **FR-03** | CFG, Left-Recursion, `FIRST`/`FOLLOW`, `LL(1)` | Mục 2.3 — Văn phạm $G_1$ & Bảng `LL(1)` | `LL1ParserTests` & `LL1TableConflictTests` |
| **FR-04** | Định giá AST & Ngoại lệ an toàn | Mục 2.4 — Bộ định giá AST | `AstEvaluatorTests` (chia 0, tràn số, `NaN`) |
| **FR-05** | Trực quan hóa mô hình & Phản ví dụ | Mục 3, 4 & 5 — Kiến trúc MVVM, Sequence & UI Layout | `CalculatorViewModelTests` (xUnit + Moq) |
| **FR-06, P1–P6** | Formal Proofs, BFS, Counterexamples | Mục 6 — Chiến lược kiểm chứng & xUnit/Moq | `FormalPropertiesVerificationTests` & `TerminationStressTests` |
