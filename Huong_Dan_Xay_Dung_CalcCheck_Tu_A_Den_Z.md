# Hướng Dẫn Xây Dựng Dự Án CalcCheck Từ Viên Gạch Đầu Tiên Đến Ngôi Nhà Hoàn Chỉnh

> **Mục tiêu của tài liệu này:**  
> Giúp bạn hiểu **tại sao** mỗi file được sinh ra, **viết cái gì trước – cái gì sau**, và **từng dòng thuật toán kết nối với nhau như thế nào** để từ một thư mục trống tạo nên ứng dụng **CalcCheck (.NET 8 WPF + Kiểm chứng mô hình CT287)** đạt 59/59 bài test.

---

## 0. Bản vẽ tổng thể: Nhìn ngôi nhà trước khi đặt gạch

Khi mới bắt đầu, sai lầm phổ biến nhất là mở Visual Studio lên và kéo thả nút bấm giao diện (WPF) ngay lập tức. Nếu làm vậy, bạn sẽ sớm bị rối vì chưa có "bộ não" xử lý bên dưới.

Cách xây đúng chuẩn Kỹ thuật phần mềm là **xây từ lõi toán học ra ngoài giao diện**, theo đúng 4 tầng từ dưới lên:

```mermaid
flowchart BT
    subgraph T1["TẦNG 1: NHỮNG VIÊN GẠCH LÕI (CalcCheck.Core — Thuần C#)"]
        B1["Viên gạch 1 & 2: DfaLexer — Chuỗi văn bản → Danh sách Token"]
        B2["Viên gạch 3, 4, 5, 6: LL1Grammar & LL1Parser — Danh sách Token → Cây cú pháp AST"]
        B3["Viên gạch 7: AstEvaluator — Cây AST → Kết quả số thực an toàn"]
        B4["Viên gạch 8: UiStateMachine — Người gác cổng DFA 8 trạng thái cho từng phím bấm"]
        B1 --> B2 --> B3
    end

    subgraph T2["TẦNG 2: ĐỘNG CƠ ĐIỀU PHỐI (CalcCheck.Core.Engine)"]
        B5["Viên gạch 9: CalculatorEngine — Ghép UI DFA + Lexer + Parser + Evaluator thành 1 luồng"]
    end

    subgraph T3["TẦNG 3: GIAO DIỆN & TRỰC QUAN HÓA (CalcCheck.Wpf — MVVM)"]
        B6["Viên gạch 10: ViewModels & Commands — Cầu nối dữ liệu lên màn hình"]
        B7["Viên gạch 11: MainWindow.xaml — Bàn phím máy tính + 4 Tab Academic Inspector"]
        B6 --> B7
    end

    subgraph T4["TẦNG 4: KIỂM CHỨNG NGÔI NHÀ (CalcCheck.Tests — xUnit + Moq)"]
        B8["Viên gạch 12: 59 Ca kiểm thử & Kiểm chứng tự động P1 → P6"]
    end

    T1 --> T2 --> T3 --> T4
```

### Luồng chảy của dữ liệu trong ngôi nhà hoàn chỉnh
Hãy hình dung khi bạn gõ biểu thức `-2 * (3 + 4)` rồi nhấn `=`:
1. **Khi bạn đang gõ từng phím (`-`, `2`, `*`, `(`, `3`, `+`, `4`, `)`):**  
   Chỉ có **UI Control DFA (`UiStateMachine`)** làm việc. Nó kiểm tra từng phím xem có hợp lệ với trạng thái ngay trước đó không (ví dụ chặn không cho gõ `2..5`), rồi nối ký tự vào bộ đệm `_buffer`.
2. **Khi bạn nhấn phím `=`:**  
   `UiStateMachine` bật cờ `ShouldEvaluate = true`. Lúc này **`CalculatorEngine`** mới kích hoạt dây chuyền 3 bước:
   - **Bước A (`DfaLexer`):** Cắt chuỗi `"-2*(3+4)"` thành 9 viên Token: `[-]`, `[2]`, `[*]`, `[(]`, `[3]`, `[+]`, `[4]`, `[)]`, `[$]`.
   - **Bước B (`LL1Parser`):** Dùng bảng dự đoán `LL(1)` kiểm tra ngữ pháp và dựng nên **Cây cú pháp (AST)** có gốc là phép nhân `*`, nhánh trái là `-(2)`, nhánh phải là `(3 + 4)`.
   - **Bước C (`AstEvaluator`):** Duyệt cây từ lá lên gốc: tính `-(2) = -2`, tính `3 + 4 = 7`, rồi nhân `-2 * 7 = -14`.
3. **Sau khi tính xong:**  
   `CalculatorEngine` chuyển `UiStateMachine` sang trạng thái `S6_RESULT`, đóng gói toàn bộ kết quả + vết DFA + danh sách Token + vết ngăn xếp `LL(1)` + cây AST vào một hộp dữ liệu bất biến tên là **`EngineSnapshot`** rồi gửi lên cho giao diện WPF vẽ ra màn hình.

---

## Viên gạch 0: Dựng khung móng Solution (.NET 8)

Trước khi viết code, ta tạo cấu trúc thư mục tách biệt 3 project trong [CalcCheck.sln](file:///d:/CTU_SubjectFile/CT287/CalcCheck/CalcCheck.sln):

```powershell
mkdir CalcCheck
cd CalcCheck
dotnet new sln -n CalcCheck

# 1. Project lõi thuần C# (không phụ thuộc Windows UI để chạy test cực nhanh)
dotnet new classlib -n CalcCheck.Core -o src/CalcCheck.Core -f net8.0

# 2. Project giao diện Desktop WPF
dotnet new wpf -n CalcCheck.Wpf -o src/CalcCheck.Wpf -f net8.0-windows
dotnet add src/CalcCheck.Wpf/CalcCheck.Wpf.csproj reference src/CalcCheck.Core/CalcCheck.Core.csproj

# 3. Project kiểm thử tự động xUnit + Moq
dotnet new xunit -n CalcCheck.Tests -o tests/CalcCheck.Tests -f net8.0-windows
dotnet add tests/CalcCheck.Tests/CalcCheck.Tests.csproj reference src/CalcCheck.Core/CalcCheck.Core.csproj
dotnet add tests/CalcCheck.Tests/CalcCheck.Tests.csproj reference src/CalcCheck.Wpf/CalcCheck.Wpf.csproj
dotnet add tests/CalcCheck.Tests/CalcCheck.Tests.csproj package Moq --version 4.20.72

# Gắn cả 3 project vào Solution
dotnet sln add src/CalcCheck.Core/CalcCheck.Core.csproj
dotnet sln add src/CalcCheck.Wpf/CalcCheck.Wpf.csproj
dotnet sln add tests/CalcCheck.Tests/CalcCheck.Tests.csproj
```

> **Tại sao phải tách `CalcCheck.Core` riêng mà không viết chung vào `CalcCheck.Wpf`?**  
> Nếu bạn nhét code DFA và Parser vào trong file code-behind của cửa sổ WPF (`MainWindow.xaml.cs`), bạn sẽ không thể chạy 1.000 bài test tự động mà không bật 1.000 cửa sổ giao diện lên. Tách `CalcCheck.Core` ra giúp "bộ não" hoàn toàn độc lập với "khuôn mặt" giao diện.

---

## Viên gạch 1: Định nghĩa "Từ vựng" đầu ra — `Token` & `LexResult`

**File thực tế:** [LexingModels.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Core/Lexing/LexingModels.cs)

### Tư duy thiết kế
Máy tính không hiểu chuỗi `"-2.5 * (3 + 4)"` là gì cả — với nó, đó chỉ là một mảng 14 ký tự rời rạc. Trước khi phân tích ngữ pháp, ta phải gom các ký tự liền nhau thành từng **"từ vựng" (Token)**.
Ngôn ngữ số học của chúng ta chỉ có **9 loại từ vựng (`TokenType`)**:
- `NUM`: Một con số (nguyên hoặc thập phân, ví dụ `"42"`, `"3.14"`).
- 5 toán tử: `PLUS` (`+`), `MINUS` (`-`), `MUL` (`*`), `DIV` (`/`), `POW` (`^`).
- 2 dấu ngoặc: `LPAREN` (`(`), `RPAREN` (`)`).
- `EOF`: Ký hiệu `$` báo hiệu đã hết chuỗi đầu vào (bắt buộc phải có để bộ phân tích `LL(1)` ở bước sau biết khi nào dừng).

### Cần lưu gì trong một `Token`?
Ta dùng `record` của C# để tạo cấu trúc bất biến chỉ cần 3 thông tin:
```csharp
public sealed record Token(TokenType Type, string Lexeme, int Position);
```
- `Type`: Loại token (ví dụ `TokenType.NUM`).
- `Lexeme`: Chuỗi chữ thực tế cắt ra (ví dụ `"3.14"`).
- `Position`: Vị trí cột (chỉ mục ký tự bắt đầu từ `0`) trong chuỗi gốc. **Tại sao cần `Position`?** Để khi gặp lỗi (như `"12.3.4"` hoặc `"(3 + * 2)"`), ta chỉ đích danh cho người dùng và giảng viên thấy: *"Lỗi tại vị trí ký tự số 4!"*.

Và kết quả trả về của bộ tách từ được gói trong `LexResult`:
- Nếu thành công: `Success = true`, kèm danh sách `Tokens`.
- Nếu gặp ký tự sai: `Success = false`, kèm `ErrorMessage` và `ErrorPosition` (chính là **Phản ví dụ từ vựng**).

---

## Viên gạch 2: Xây máy tách từ bằng DFA — `DfaLexer`

**File thực tế:** [DfaLexer.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Core/Lexing/DfaLexer.cs)

### Tư duy thiết kế (Áp dụng bài *Finite Automata* & *Regular Expressions* trong CT287)
Làm sao tách số thực theo đúng Biểu thức chính quy `[0-9]+(\.[0-9]+)?` mà không dùng thư viện ngoài?  
Ta thiết kế một **DFA gồm 6 trạng thái (`LexerState`)**:
- `q0_START`: Trạng thái bắt đầu (nếu gặp khoảng trắng thì bỏ qua, lặp lại ở `q0_START`).
- `q1_INT`: Đang đọc phần nguyên `[0-9]+` *(Trạng thái chấp nhận `NUM`)*.
- `q2_DOT_PENDING`: Vừa đọc thấy dấu chấm `.` sau phần nguyên *(Trạng thái trung gian — **KHÔNG chấp nhận**)*.
- `q3_FLOAT`: Đang đọc các chữ số thập phân sau dấu chấm *(Trạng thái chấp nhận `NUM`)*.
- `q4_SINGLE_OP`: Vừa đọc 1 toán tử hoặc dấu ngoặc đơn ký tự *(Trạng thái chấp nhận)*.
- `qE_LEX_ERROR`: **Trạng thái bẫy (Trap State)** khi gặp ký tự lạ hoặc định dạng số sai.

### Giải thuật chạy từng bước trong `Tokenize(string expression)`
Ta dùng một con trỏ `i = 0` quét từ đầu đến cuối chuỗi:
1. **Bỏ qua khoảng trắng:** Nếu `char.IsWhiteSpace(expression[i])` → tăng `i++` và tiếp tục ở `q0_START`.
2. **Nếu gặp chữ số `char.IsDigit(ch)`:**
   - Chuyển từ `q0_START → q1_INT`.
   - Dùng vòng lặp `while (i < n && char.IsDigit(expression[i])) i++;` để gom hết phần nguyên (nguyên tắc **Maximal Munch** — khớp chuỗi số dài nhất có thể).
   - Kiểm tra ký tự ngay sau phần nguyên: **Nếu là dấu chấm `.`**:
     - Chuyển `q1_INT → q2_DOT_PENDING` và tiến `i++` qua dấu chấm.
     - **Chốt chặn lỗi 1:** Nếu hết chuỗi hoặc ký tự ngay sau dấu chấm **không phải chữ số** (ví dụ `"12."` hoặc `"12.+3"`) → rơi ngay vào bẫy `qE_LEX_ERROR` và dừng lại báo lỗi!
     - Nếu có chữ số sau dấu chấm → chuyển `q2_DOT_PENDING → q3_FLOAT` và gom hết các chữ số thập phân.
     - **Chốt chặn lỗi 2:** Nếu gom xong phần thập phân mà lại thấy thêm một dấu chấm `.` nữa (ví dụ `"12.3.4"`) → rơi ngay vào bẫy `qE_LEX_ERROR` và báo lỗi tại vị trí dấu chấm thứ hai!
   - Cắt chuỗi `expression[startPos..i]` phát ra `new Token(TokenType.NUM, lexeme, startPos)`.
3. **Nếu gặp `+`, `-`, `*`, `/`, `^`, `(`, `)`:**
   - Chuyển `q0_START → q4_SINGLE_OP`, phát ra Token tương ứng rồi tăng `i++`.
4. **Nếu gặp bất kỳ ký tự nào khác** (ví dụ `@`, `a`, hoặc dấu `.` đứng lẻ ở đầu như `".5"`):
   - Chuyển `q0_START → qE_LEX_ERROR` và trả về `LexResult.Failure(...)`.
5. **Khi hết vòng lặp:** Nối thêm `new Token(TokenType.EOF, "$", n)` vào cuối danh sách.

> **Kiểm tra viên gạch 2:** Tới đây bạn đã có thể đưa chuỗi `"-2 * (3 + 4)"` vào `DfaLexer` và nhận về đúng 9 Token, hoặc đưa `"12.3.4"` vào và thấy máy bắt đúng lỗi ở vị trí số 4!

---

## Viên gạch 3: Thiết kế khung xương Cây cú pháp — `AstNode`

**File thực tế:** [AstNode.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Core/Parsing/AstNode.cs)

### Tư duy thiết kế
Tại sao không tính luôn kết quả trong lúc đọc Token mà phải dựng thành **Cây cú pháp trừu tượng (AST)**?
1. Vì trong biểu thức `-2 * (3 + 4)`, phép `+` nằm trong ngoặc phải được tính trước phép `*`, và dấu âm `-` chỉ áp dụng cho số `2` chứ không áp dụng cho cả tích. Cây AST biểu diễn cấu trúc phân cấp này một cách tự nhiên nhất: **phép nào nằm ở dưới sâu hơn (gần lá hơn) sẽ được tính trước**.
2. Hơn nữa, trong chế độ **Academic Inspector (Tab 4)**, ta cần hiển thị chính cái cây này lên màn hình để chứng minh cho giảng viên thấy bộ phân tích `LL(1)` đã hiểu đúng cấu trúc toán học!

Mọi biểu thức số học, dù phức tạp đến đâu, cũng chỉ cấu tạo từ **3 loại nút cây** kế thừa từ lớp trừu tượng `AstNode`:
1. **`NumberNode(double Value, int Position)`:** Nút lá chứa một con số (ví dụ `2`, `3`, `4`).
2. **`UnaryOpNode(TokenType Operator, AstNode Operand, int Position)`:** Nút toán tử một ngôi có 1 nhánh con (ví dụ dấu âm `-(2)`).
3. **`BinaryOpNode(TokenType Operator, AstNode Left, AstNode Right, int Position)`:** Nút toán tử hai ngôi có nhánh trái và nhánh phải (ví dụ `3 + 4`, `-2 * 7`).

---

## Viên gạch 4: Thiết kế Văn phạm chuẩn `LL(1)` & Bí quyết giữ tính kết hợp — `LL1Grammar` (Phần 1)

**File thực tế:** [LL1Grammar.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Core/Parsing/LL1Grammar.cs)

Đây là viên gạch mang hàm lượng kiến thức **CT287** cao nhất trong toàn bộ dự án. Hãy đọc thật kỹ 3 bước tư duy dưới đây:

### Bước 4.1: Phân tầng ưu tiên toán tử trong Văn phạm phi ngữ cảnh (CFG)
Trong văn phạm CFG, **quy tắc vàng để tạo thứ tự ưu tiên** là:
> *Phép toán nào có độ ưu tiên **thấp hơn** thì đặt ở biến **gần biến bắt đầu `E` hơn** (ở tầng trên của cây). Phép toán nào có độ ưu tiên **cao hơn** thì đặt ở biến **sâu hơn** (gần nút lá `A` hơn).*

Do đó, ta chia biểu thức thành **5 tầng biến** từ thấp đến cao:
1. Tầng 1 (`E`): Cộng `+` và Trừ `-` *(ưu tiên thấp nhất)*.
2. Tầng 2 (`T` — Term): Nhân `*` và Chia `/` *(ưu tiên trung bình)*.
3. Tầng 3 (`U` — Unary): Dấu âm một ngôi `-` *(ưu tiên cao hơn nhân/chia, thấp hơn lũy thừa)*.
4. Tầng 4 (`P` — Power): Lũy thừa `^` *(ưu tiên cao hơn dấu âm: `-2^2 = -(2^2) = -4`)*.
5. Tầng 5 (`A` — Atom): Ngoặc tròn `( E )` và con số `num` *(ưu tiên cao nhất)*.

### Bước 4.2: Khử đệ quy trái để không bị lặp vô hạn trong `LL(1)`
Ở tầng 1 và tầng 2, nếu viết tự nhiên `E → E + T | E - T | T`, biến `E` gọi lại chính `E` ở vị trí đầu tiên bên trái (**Đệ quy trái**). Bộ phân tích Top-Down sẽ mở rộng `E` vô tận.
Áp dụng công thức khử đệ quy trái kinh điển (`A → Aα | β` đổi thành `A → βA'` và `A' → αA' | ε`), ta thu được **15 luật sinh của văn phạm $G_1$**:
- Tầng 1: `E → T E'` và `E' → + T E' | - T E' | ε`
- Tầng 2: `T → U T'` và `T' → * U T' | / U T' | ε`
- Tầng 3: `U → - U | P`
- Tầng 4: `P → A P'` và `P' → ^ U | ε` *(Lưu ý: `P' → ^ U` quay về `U` để vừa kết hợp phải `2^3^2 = 2^(3^2)`, vừa nhận số mũ âm `2^-3 = 0.125`!)*.
- Tầng 5: `A → ( E ) | num`

### Bước 4.3: Bí quyết dựng cây AST đúng tính kết hợp trái/phải ngay trên ngăn xếp `LL(1)`
Hãy nhìn vào phép trừ: `10 - 3 - 2`.
- Kết quả đúng phải là **kết hợp trái**: `(10 - 3) - 2 = 5`.
- Nhưng vì ta vừa đổi sang đệ quy phải `E' → - T E'`, nếu ta chờ `E'` ở cuối chạy xong rồi mới gộp cây thì máy sẽ gộp thành `10 - (3 - 2) = 9` (**sai!**).

Làm sao khắc phục mà vẫn giữ nguyên ngăn xếp `LL(1)`?  
Trong `LL1Grammar.cs`, mỗi luật sinh `Production` có hai danh sách vế phải:
- `GrammarRhs`: Vế phải thuần túy của văn phạm (ví dụ `- T E'`) để tính `FIRST`/`FOLLOW` và in ra bảng vết học thuật.
- `ExecutionRhs`: Vế phải thực thi có chèn thêm **mốc hành động ngữ nghĩa (`SemanticActionItem`)** để ra lệnh cho máy gộp nút AST đúng thời điểm:
  - **Với phép kết hợp trái (`+`, `-`, `*`, `/`):** Ta chèn mốc `@BuildBinary...` **ngay sau toán hạng thứ hai** và **trước khi đệ quy tiếp**:
    ```text
    E' → -  T  @BuildBinaryMinus  E'
    ```
    Nhờ đó: vừa đọc xong `10`, đọc `-`, đọc `3` là gặp ngay `@BuildBinaryMinus` → máy lập tức lấy `10` và `3` trên `astStack` gộp thành nút `(10 - 3)` rồi đẩy ngược vào `astStack`. Khi vòng `E'` kế tiếp đọc `- 2`, toán hạng bên trái đang chờ sẵn trên `astStack` chính là `(10 - 3)` → gộp tiếp thành `((10 - 3) - 2) = 5`!
  - **Với phép kết hợp phải (`^`):** Ta đặt mốc `@BuildBinaryPow` **ở cuối cùng**:
    ```text
    P' → ^  U  @BuildBinaryPow
    ```
    Nhờ đó với `2 ^ 3 ^ 2`, toàn bộ phần mũ `U` bên phải (`3 ^ 2 = 9`) được tính và gộp xong trước, rồi `@BuildBinaryPow` mới gộp `2` với `9` thành `2 ^ (3 ^ 2) = 512`!

---

## Viên gạch 5: Tự động tính `FIRST`, `FOLLOW` bằng Lặp điểm bất động & Dựng bảng `LL(1)` — `LL1Grammar` (Phần 2)

**File thực tế:** [LL1Grammar.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Core/Parsing/LL1Grammar.cs#L180-L396)

Thay vì tính tay tập `FIRST` và `FOLLOW` trên giấy rồi gõ cứng (hardcode) vào code, `LL1Grammar` tự tính bằng thuật toán **Lặp điểm bất động (*Fixed-Point Iteration*)** — đúng thuật toán cốt lõi của cả môn Trình biên dịch lẫn môn Kiểm chứng mô hình!

### 1. Hàm `ComputeFirstSetsFixedPoint` (Tìm tập ký hiệu bắt đầu)
- **Khởi tạo:** Mọi tập `first[X]` ban đầu đều rỗng `∅`, tập biến sinh chuỗi rỗng `nullable` ban đầu cũng rỗng `∅`.
- **Vòng lặp điểm bất động (`do ... while (changed)`):**
  - Duyệt qua từng luật sinh `A → X1 X2 ... Xk`:
  - Nếu vế phải rỗng (`ε`) → thêm `A` vào `nullable`.
  - Nếu vế phải có các ký hiệu `X1, X2...`: duyệt từ trái sang phải.
    - Nếu gặp Terminal `t` → thêm `t` vào `first[A]` rồi **dừng** (vì `t` không thể rỗng).
    - Nếu gặp NonTerminal `nt` → copy toàn bộ `first[nt]` vào `first[A]`. Nếu `nt` **không** thuộc `nullable` thì dừng; ngược lại nếu `nt` có thể sinh `ε` thì **nhìn xuyên qua `nt`** để xét tiếp ký hiệu kế bên!
  - Nếu trong cả một lượt duyệt 15 luật sinh mà có bất kỳ phần tử mới nào được thêm vào (`changed == true`) thì lặp tiếp. Khi không còn tập nào thay đổi nữa (`changed == false` — **đạt điểm bất động**), vòng lặp kết thúc!

### 2. Hàm `ComputeFollowSetsFixedPoint` (Tìm tập ký hiệu theo sau)
- **Khởi tạo:** Đặt ký hiệu kết thúc chuỗi `$` (`TokenType.EOF`) vào `follow[E]` (vì `E` là biến bắt đầu).
- **Vòng lặp điểm bất động (`do ... while (changed)`):**
  - Duyệt mọi luật sinh `A → α B β` (với `B` là một biến nằm ở vị trí `i` bên vế phải):
  - Xét phần đuôi `β` đứng ngay sau `B`:
    - Mọi ký hiệu thuộc `FIRST(β)` (trừ `ε`) đều có thể đứng ngay sau `B` → thêm vào `follow[B]`.
    - Nếu toàn bộ phần đuôi `β` đều có thể biến mất thành `ε` (hoặc `B` đứng ở cuối cùng của vế phải), thì bất kỳ ký hiệu nào đứng sau vế trái `A` cũng có thể đứng sau `B` → copy toàn bộ `follow[A]` vào `follow[B]`.
  - Lặp cho tới khi `changed == false`.

### 3. Hàm `BuildLL1Table` (Dựng bảng dự đoán & Kiểm chứng tính chất P4)
Với mỗi luật sinh `A → α`:
- Với mọi terminal `t ∈ FIRST(α)`: điền luật `A → α` vào ô `table[(A, t)]`.
- Nếu `α` có thể sinh `ε` (`rhsNullable == true`): với mọi terminal `t ∈ FOLLOW(A)`, điền luật `A → α` vào ô `table[(A, t)]`.
- **Chốt kiểm chứng hình thức P4:** Trong hàm `AddEntry`, nếu ô `table[(A, t)]` đã có sẵn một luật sinh khác mà lại bị ghi đè thêm một luật sinh thứ hai → ném ngay ngoại lệ `InvalidOperationException("Xung đột bảng LL(1)...")`. Việc `new LL1Grammar()` khởi tạo thành công chính là bằng chứng toán học khẳng định văn phạm $G_1$ là **`LL(1)` không xung đột**!

---

## Viên gạch 6: Xây máy phân tích dự đoán `LL(1)` — `LL1Parser`

**File thực tế:** [LL1Parser.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Core/Parsing/LL1Parser.cs)

Khi đã có bảng `ParseTable` từ Viên gạch 5, bộ phân tích `LL1Parser` hoạt động cực kỳ rõ ràng với **2 ngăn xếp chạy song song**:
1. **`parseStack` (`Stack<StackItem>`):** Ngăn xếp ký hiệu văn phạm `LL(1)`, khởi tạo bằng cách đẩy `$` xuống đáy và biến bắt đầu `E` lên đỉnh (`[E, $]`).
2. **`astStack` (`Stack<AstNode>`):** Ngăn xếp chứa các mảnh cây AST đang được lắp ráp.

### Vòng lặp `while (parseStack.Count > 0)`
Ở mỗi bước, máy nhìn phần tử trên đỉnh `top = parseStack.Peek()` và nhìn Token hiện tại `lookahead = tokens[cursor]`:

- **Nhánh 1 — Đỉnh stack là mốc ngữ nghĩa (`SemanticActionItem`):**
  - Lấy mốc ra khỏi `parseStack`.
  - Nếu là `@BuildUnaryMinus`: lấy 1 nút trên đỉnh `astStack`, bọc vào `new UnaryOpNode(MINUS, operand)` rồi đẩy lại vào `astStack`.
  - Nếu là `@BuildBinary...` (`+`, `-`, `*`, `/`, `^`): lấy 2 nút trên đỉnh `astStack` (`right = astStack.Pop()`, `left = astStack.Pop()`), ghép thành `new BinaryOpNode(op, left, right)` rồi đẩy lại vào `astStack`.
- **Nhánh 2 — Đỉnh stack là ký hiệu kết thúc (`TerminalItem` → Bước `MATCH`):**
  - So sánh `expectedTerm.Token` với `lookahead.Type`:
    - **Nếu khớp:** Lấy khỏi `parseStack`. Nếu là `$` (`EOF`) thì ghi nhận bước **`ACCEPT`** và thoát vòng lặp! Nếu là con số `NUM` thì tạo nút lá `new NumberNode(val)` đẩy vào `astStack`, ghi vết `"Match..."` và dịch con trỏ `cursor++` sang Token kế tiếp.
    - **Nếu không khớp:** Dừng ngay lập tức và trả về lỗi cú pháp chỉ rõ: *"Tại vị trí X: kỳ vọng ')' nhưng gặp '$'"* (ví dụ khi người dùng quên đóng ngoặc `"(1 + 2"`).
- **Nhánh 3 — Đỉnh stack là biến văn phạm (`NonTerminalItem` → Bước `PREDICT`):**
  - Tra ô bảng `Grammar.TryLookup(nonTerm.Symbol, lookahead.Type, out var production)`:
    - **Nếu ô bảng có luật sinh:** Lấy biến `nonTerm` khỏi đỉnh `parseStack`, rồi đẩy các ký hiệu vế phải `production.ExecutionRhs` vào `parseStack` theo **thứ tự ngược từ phải sang trái** (để ký hiệu đầu tiên nằm ở đỉnh stack!), đồng thời ghi vết `"Predict E → T E'"`.
    - **Nếu ô bảng bị trống:** Dừng ngay lập tức, quét hàng của biến `nonTerm` để lấy danh sách tất cả các Token hợp lệ (`GetExpectedTokens`) và báo lỗi cực kỳ tường minh:  
      *"Lỗi cú pháp tại vị trí 3 (ô bảng T[T, *] trống): gặp '*', kỳ vọng một trong { num, (, - }."*

Khi vòng lặp kết thúc với `ACCEPT`, nút duy nhất còn nằm trên `astStack` chính là **gốc của toàn bộ cây cú pháp AST**!

---

## Viên gạch 7: Xây bộ tính giá trị cây AST an toàn — `AstEvaluator`

**File thực tế:** [AstEvaluator.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Core/Evaluation/AstEvaluator.cs)

Có cây AST rồi, việc tính giá trị chỉ là một hàm đệ quy hậu thứ tự (`EvaluateNode`) dài chưa tới 50 dòng:
1. Nếu nút là `NumberNode(v)` → trả về `v`.
2. Nếu nút là `UnaryOpNode('-', operand)` → gọi đệ quy tính `val = EvaluateNode(operand)` rồi trả về `-val`.
3. Nếu nút là `BinaryOpNode(op, left, right)`:
   - Gọi đệ quy tính nhánh trái `l = EvaluateNode(left)`.
   - Gọi đệ quy tính nhánh phải `r = EvaluateNode(right)`.
   - Thực hiện phép tính `+`, `-`, `*`, `/`, `^` tương ứng.
4. **Ba chốt bảo vệ An toàn số học (Tính chất P5):**
   - Trước khi chia `l / r`: kiểm tra `if (Math.Abs(r) == 0.0)` → ném `ArithmeticDomainException("Lỗi chia cho 0 [P5]...")`.
   - Sau mỗi nút: kiểm tra `double.IsNaN(result)` (ví dụ `(-2)^0.5`) và `double.IsInfinity(result)` (tràn số `10^500`).
   - Chuẩn hóa `-0.0` thành `0.0` và làm tròn 12 chữ số thập phân bằng `CultureInfo.InvariantCulture` (để `0.1 + 0.2` ra đúng `"0.3"` và máy Windows cài vùng tiếng Việt dùng dấu phẩy vẫn không bị lỗi dấu chấm thập phân!).
5. **Lưu giá trị từng nút con (`nodeValues[node] = result`):**  
   Mỗi nút trên cây sau khi tính xong đều lưu kết quả vào một Dictionary theo địa chỉ tham chiếu (`ReferenceEqualityComparer.Instance`). Nhờ đó, trên giao diện Tab 4 (Cây AST), bên cạnh nút `BinaryOp (+)` sẽ hiện luôn chữ màu xanh lá `= 7`, bên cạnh nút gốc `BinaryOp (*)` hiện luôn `= -14`!

---

## Viên gạch 8: Xây "Người gác cổng" giao diện — `UiStateMachine` (UI Control DFA)

**File thực tế:** [UiAutomataModels.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Core/Automata/UiAutomataModels.cs) và [UiStateMachine.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Core/Automata/UiStateMachine.cs)

Bây giờ phần tính toán biểu thức đã xong, ta quay ra xây "người gác cổng" kiểm soát từng cú bấm nút của người dùng trên bàn phím.

### 1. Định nghĩa 8 trạng thái (`UiState`) và 9 sự kiện (`InputEvent`)
- **8 trạng thái:** `S0_INIT`, `S1_NUM_INT`, `S2_NUM_DEC`, `S3_OP`, `S4_OPEN_PAREN`, `S5_CLOSE_PAREN`, `S6_RESULT`, `S7_ERROR`.
- **9 sự kiện:** `DIGIT`, `DOT`, `BIN_OP`, `MINUS`, `LPAREN`, `RPAREN`, `EQUALS`, `BACKSPACE`, `CLEAR`.

### 2. Cách cài đặt hàm chuyển trạng thái `Dispatch(InputEvent evt, string payload)`
Trong `UiStateMachine.cs`, hàm `Dispatch` chính là cài đặt 1-1 của hàm chuyển $\delta_{\text{UI}}(q, e)$:
- **Ưu tiên 1 — Sự kiện `CLEAR` (`AC`):**  
  Bất kể đang ở trạng thái nào trong 8 trạng thái, hễ nhận `CLEAR` là xóa `_buffer`, đưa `CurrentState = UiState.S0_INIT` ngay lập tức. Đây chính là cài đặt trực tiếp cho **Tính chất P2 (No Deadlock / Resettable)**.
- **Ưu tiên 2 — Sự kiện `BACKSPACE` (`⌫`):**  
  Gọi hàm `HandleBackspace`: xóa 1 ký tự cuối trong `_buffer`, sau đó gọi **`ReSimulate(CurrentExpression)`** — cho một biến trạng thái giả lập chạy lại từ `S0_INIT` qua các ký tự còn lại trong `_buffer` để tìm ra trạng thái chính xác 100%.
- **Ưu tiên 3 — Sự kiện `EQUALS` (`=`):**  
  Nếu đang ở `S0_INIT`, `S6_RESULT`, `S7_ERROR` thì bỏ qua; còn ở các trạng thái khác thì trả về `ShouldEvaluate = true` để báo cho `CalculatorEngine` chạy dây chuyền `Lexer → LL(1) → Evaluator`.
- **Ưu tiên 4 — Bảng chuyển theo từng trạng thái hiện tại (`HandleFromInit`, `HandleFromNumInt`, `HandleFromNumDec`, ...):**
  - Ví dụ trong `HandleFromNumDec` (đang gõ phần thập phân `S2_NUM_DEC`): khi nhận `InputEvent.DOT`, máy gọi `Ignore(..., "Chặn dấu '.' thứ hai trên cùng toán hạng")` → giữ nguyên chuỗi và trạng thái, không bao giờ cho phép xuất hiện hai dấu chấm trong một số!
  - Ví dụ trong `HandleFromResult` (vừa tính ra kết quả ở `S6_RESULT`): nếu người dùng bấm chữ số (`DIGIT`) thì gọi `ResetAndAppend` để xóa kết quả cũ và gõ phép tính mới; nếu người dùng bấm toán tử (`BIN_OP` / `MINUS`) thì gọi `ContinueFromAnswer` để lấy kết quả vừa tính (`_lastResult`) ghép thêm toán tử (nếu kết quả âm mà bấm lũy thừa `^` thì tự bọc ngoặc `(-14)^`)!
- Mọi bước chuyển (dù được chấp nhận `Accepted = true` hay bị chặn `Accepted = false`) đều được ghi vào danh sách `_history` dưới dạng `TransitionRecord` để hiển thị trực tiếp lên Tab 1 của giao diện!

---

## Viên gạch 9: Lắp ráp "Động cơ" trung tâm — `Interfaces` & `CalculatorEngine`

**File thực tế:** [Interfaces.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Core/Abstractions/Interfaces.cs) và [CalculatorEngine.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Core/Engine/CalculatorEngine.cs)

### 1. Tạo các giao diện trừu tượng (`Interfaces.cs`)
Ta định nghĩa 5 interface: `IUIFiniteAutomaton`, `ILexer`, `IParser`, `IEvaluator`, `ICalculatorEngine`.  
Nhờ giao tiếp qua interface (Dependency Inversion), ở Viên gạch 12 ta có thể dùng thư viện **Moq** tạo một động cơ giả (`Mock<ICalculatorEngine>`) để test giao diện cực kỳ dễ dàng.

### 2. Ghép dây chuyền trong `CalculatorEngine.cs`
`CalculatorEngine` giữ 4 thành phần: `_fsm` (`UiStateMachine`), `_lexer` (`DfaLexer`), `_parser` (`LL1Parser`), và `_evaluator` (`AstEvaluator`).
- Khi giao diện gọi `HandleInput(evt, payload)`:
  1. Đẩy sự kiện vào `_fsm.Dispatch(evt, payload)`.
  2. Nếu `transition.ShouldEvaluate == false` (người dùng chỉ mới gõ số/toán tử chứ chưa bấm `=`): cập nhật màn hình hiển thị chuỗi đang gõ và trả về `BuildSnapshot()`.
  3. Nếu `transition.ShouldEvaluate == true` (người dùng vừa bấm `=`): gọi hàm **`RunEvaluationPipeline(expression)`**:
     - Bấm đồng hồ `Stopwatch`, gọi `_lexer.Tokenize(expression)`. Nếu lỗi từ vựng → gọi `_fsm.ForceError(...)` (chuyển vào `S7_ERROR`) và trả về Snapshot chứa thông báo lỗi từ vựng.
     - Nếu Lexer thành công → gọi `_parser.Parse(tokens)`. Nếu lỗi cú pháp → gọi `_fsm.ForceError(...)` (chuyển vào `S7_ERROR`) và trả về Snapshot chứa vết `LL(1)` dừng ngay tại dòng lỗi.
     - Nếu Parser thành công → gọi `_evaluator.Evaluate(astRoot)`. Nếu lỗi chia 0 / `NaN` / `Overflow` → gọi `_fsm.ForceError(...)` (vẫn giữ lại cây AST để giảng viên xem phản ví dụ!) và chuyển vào `S7_ERROR`.
     - Nếu cả 3 bước đều thành công → gọi `_fsm.SetResult(formattedValue)` (chuyển sang `S6_RESULT`) và trả về `EngineSnapshot` đầy đủ.
- Ngoài ra, `CalculatorEngine` khai báo sẵn danh sách **5 kịch bản `Presets`** (2 biểu thức đúng kiểm chứng ưu tiên/kết hợp và 3 phản ví dụ lỗi Từ vựng, Cú pháp, Chia 0) để người dùng bấm 1 nút là chạy ngay.

> **Tới đây, toàn bộ phần lõi `CalcCheck.Core` đã hoàn chỉnh 100%!**

---

## Viên gạch 10: Xây tầng trung gian MVVM — `ViewModels`, `RelayCommand`, `Converters`

**File thực tế:**
- [ViewModelBase.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Wpf/ViewModels/ViewModelBase.cs)
- [RelayCommand.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Wpf/Commands/RelayCommand.cs)
- [AstTreeNodeViewModel.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Wpf/ViewModels/AstTreeNodeViewModel.cs)
- [CalculatorViewModel.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Wpf/ViewModels/CalculatorViewModel.cs)
- [Converters.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Wpf/Converters/Converters.cs)

### Cách MVVM hoạt động trong WPF
Trong WPF, giao diện XAML không gọi trực tiếp hàm C# mà "lắng nghe" các thuộc tính của `CalculatorViewModel`:
1. **`ViewModelBase`:** Cài đặt `INotifyPropertyChanged`. Mỗi khi một thuộc tính thay đổi (qua hàm `SetProperty`), nó phát tín hiệu báo cho giao diện WPF tự động vẽ lại đúng ô đó.
2. **`RelayCommand`:** Bọc một hàm C# thành `ICommand` để gắn vào thuộc tính `Command="{Binding KeyPressCommand}"` của các nút bấm trên màn hình.
3. **`AstTreeNodeViewModel`:** Đệ quy chuyển cây `AstNode` trong `CalcCheck.Core` thành cây `ObservableCollection<AstTreeNodeViewModel>` có gắn kèm nhãn giá trị `= -14`, `= -2`, `= 7` để điều khiển `TreeView` của WPF hiển thị thành cây phân cấp.
4. **`CalculatorViewModel`:**
   - Nhận `ICalculatorEngine` qua constructor.
   - Khi người dùng bấm nút trên màn hình (ví dụ nút `"7"`, `"+"`, `"="`, `"AC"`), `KeyPressCommand` đổi chuỗi đó thành `(InputEvent.DIGIT, "7")` rồi gọi `_engine.HandleInput(...)`.
   - Nhận `EngineSnapshot` trả về trong hàm `ApplySnapshot(snapshot)`: đổ dữ liệu mới vào `DisplayExpression`, `DisplayResult`, `CurrentState`, `ErrorMessage` và 4 danh sách `DfaHistory`, `Tokens`, `LL1Trace`, `AstRoots`.
5. **`Converters.cs`:**
   - `UiStateToBrushConverter`: Tự động đổi màu huy hiệu trạng thái trên màn hình theo `UiState` (ví dụ `S0_INIT` màu xám, `S1/S2` màu xanh dương, `S3_OP` màu tím, `S6_RESULT` màu xanh lá, `S7_ERROR` màu đỏ).
   - `BoolToVisibilityConverter` & `StringNotEmptyToVisibilityConverter`: Tự động ẩn/hiện khung Academic Inspector và khung báo lỗi màu đỏ.

---

## Viên gạch 11: Xây giao diện cửa sổ & Bàn phím vật lý — `App.xaml` & `MainWindow.xaml`

**File thực tế:**
- [App.xaml](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Wpf/App.xaml)
- [MainWindow.xaml](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Wpf/Views/MainWindow.xaml)
- [MainWindow.xaml.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/src/CalcCheck.Wpf/Views/MainWindow.xaml.cs)

### 1. Định nghĩa bảng màu và kiểu nút trong `App.xaml`
Ta khai báo các màu nền tối (`BgDarkBrush #0F172A`, `SurfaceBrush #1E293B`) và 5 kiểu nút bo góc (`CalcKeyStyle` cho phím số, `OpKeyStyle` màu xanh dương cho toán tử, `ActionKeyStyle` cho ngoặc/xóa lùi, `ClearKeyStyle` màu đỏ cho `AC`, `EqualsKeyStyle` màu xanh lá cho phím `=`).

### 2. Bố cục 2 cột trong `MainWindow.xaml`
- **Thanh trên cùng (`DockPanel.Dock="Top"`):** Tên ứng dụng bên trái; bên phải là ô chọn `ComboBox` chứa 5 kịch bản **Preset Demo**, nút **"Chạy Demo"** và nút bật/tắt **"Inspector Mode: ON/OFF"**.
- **Cột trái (rộng `375px` — Máy tính cá nhân):**
  - Khung màn hình hiển thị huy hiệu trạng thái `UI Control DFA`, chuỗi biểu thức đang nhập và kết quả số lớn.
  - Khung cảnh báo lỗi màu đỏ (chỉ hiện ra khi `ErrorMessage` khác rỗng).
  - Lưới phím bấm `UniformGrid Columns="4"` (5 hàng × 4 cột) và phím `=` lớn ở dưới cùng.
- **Cột phải (`Grid.Column="1"` — Academic Inspector Mode):**
  - Chứa `TabControl` gồm 4 Tab:
    - **Tab 1 (`1. UI DFA`):** Mô tả trạng thái hiện tại + bảng `DataGrid` hiển thị từng bước chuyển trạng thái (`Từ trạng thái → Sự kiện → Phím → Sang trạng thái → OK → Ghi chú`).
    - **Tab 2 (`2. Lexer Tokens`):** Bảng `DataGrid` hiển thị danh sách Token và vị trí cột.
    - **Tab 3 (`3. LL(1) Stack Trace`):** Bảng `DataGrid` hiển thị từng bước `Ngăn xếp | Đầu vào còn lại | Hành động Predict/Match`, kèm mục mở rộng `Expander` ở dưới để xem bảng tập `FIRST` và `FOLLOW` của cả 8 biến.
    - **Tab 4 (`4. Cây cú pháp AST`):** Điều khiển `TreeView` tự động mở rộng toàn bộ các nhánh của cây cú pháp kèm giá trị từng nhánh.

### 3. Bắt phím tắt bàn phím vật lý trong `MainWindow.xaml.cs`
Sự kiện `Window_PreviewKeyDown` bắt các phím người dùng gõ trên bàn phím máy tính (kể cả phân biệt tổ hợp `Shift + 8` là `*`, `Shift + 6` là `^`, `Shift + 9` là `(`, `Shift + 0` là `)`, `Shift + =` là `+`, phím `Enter` là `=`, `Backspace` là `⌫`, `Esc` là `AC`) rồi gọi thẳng `vm.SendEvent(...)`. Nhờ đó, dù gõ phím hay click chuột thì mọi sự kiện đều đi qua cùng một cổng `UiStateMachine`!

---

## Viên gạch 12: Kiểm chứng toàn bộ ngôi nhà — `CalcCheck.Tests` (xUnit + Moq)

**Các file thực tế trong `tests/CalcCheck.Tests/`:**
1. [FormalPropertiesVerificationTests.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/tests/CalcCheck.Tests/Automata/FormalPropertiesVerificationTests.cs) — **Kiểm chứng tự động 5 tính chất P1, P2, P3, P4, P6:**
   - **P1 (`P1_Reachability_BFS...`):** Khởi tạo hàng đợi `Queue` từ `S0_INIT`, dùng thuật toán duyệt đồ thị theo chiều rộng (**BFS**) thử đẩy cả 9 sự kiện vào từng trạng thái. Kết thúc BFS, khẳng định `visited.Count == 8` (cả 8/8 trạng thái đều có đường đi tới, không có trạng thái thừa).
   - **P2 (`P2_NoDeadlock...`):** Duyệt qua cả 8 trạng thái, gửi sự kiện `CLEAR` (`AC`) và khẳng định 100% đều trở về `S0_INIT` ngay trong 1 bước.
   - **P3 (`P3_DeterminismAndTotality...`):** Chạy 2 vòng lặp lồng nhau duyệt đủ `8 trạng thái × 9 sự kiện = 72 cặp`, mỗi cặp chạy 2 lần trên 2 máy DFA độc lập, khẳng định kết quả trả về giống hệt nhau (đơn định) và không cặp nào gây lỗi (toàn phần).
   - **P4 (`P4_LL1Grammar...`):** Khởi tạo `new LL1Grammar()` để xác nhận bảng `LL(1)` có 0 xung đột, đồng thời so khớp từng phần tử trong `FirstSets` và `FollowSets` của cả 8 biến với bảng thiết kế.
   - **P6 (`P6_Termination_Fuzz1000...`):** Dùng bộ sinh số ngẫu nhiên (`Random(287)`) tạo 1.000 chuỗi ngẫu nhiên gồm cả số, toán tử, ngoặc và ký tự nhiễu `@`, `#` dài tới 250 ký tự đẩy vào `CalculatorEngine`. Khẳng định cả 1.000 lần chạy đều dừng an toàn dưới 1 giây, không treo và không crash.
2. [UiStateMachineTests.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/tests/CalcCheck.Tests/Automata/UiStateMachineTests.cs) — 10 bài test kiểm tra chi tiết từng quy tắc chặn phím của UI DFA (`FR-01`).
3. [DfaLexerTests.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/tests/CalcCheck.Tests/Lexing/DfaLexerTests.cs) — 11 bài test `[Theory]` kiểm tra tách Token hợp lệ và 6 phản ví dụ bẫy lỗi từ vựng `qE_LEX_ERROR` (`FR-02`).
4. [LL1ParserTests.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/tests/CalcCheck.Tests/Parsing/LL1ParserTests.cs) — 20 bài test `[Theory]` kiểm tra thứ tự ưu tiên, kết hợp trái (`10-3-2=5`), kết hợp phải (`2^3^2=512`), dấu âm (`-2^2=-4`, `2^-3=0.125`), cấu trúc cây AST của `-2*(3+4)` và 6 phản ví dụ lỗi cú pháp `LL(1)` (`FR-03`).
5. [AstEvaluatorTests.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/tests/CalcCheck.Tests/Evaluation/AstEvaluatorTests.cs) — 5 bài test kiểm tra chuẩn hóa `0.1+0.2="0.3"`, `-0="0"` và **Tính chất P5 (An toàn số học)** với 4 phản ví dụ `1/0`, `100/(5-5)`, `(-2)^0.5`, `10^500` (`FR-04`, `P5`).
6. [CalculatorViewModelTests.cs](file:///d:/CTU_SubjectFile/CT287/CalcCheck/tests/CalcCheck.Tests/ViewModels/CalculatorViewModelTests.cs) — 8 bài test dùng **`Moq` (`Mock<ICalculatorEngine>`)** kiểm tra ViewModel và chạy tự động cả 5 kịch bản **Preset Demo** (`FR-05`, `FR-06`).

---

## Cẩm nang bỏ túi: 5 câu hỏi giảng viên hay hỏi nhất khi bảo vệ đồ án

| Câu hỏi của Giảng viên | Câu trả lời ngắn gọn, trúng bản chất (kèm vị trí file để mở ngay) |
| :--- | :--- |
| **1. Tại sao em dùng DFA cho việc bấm phím và tách từ, nhưng lại phải dùng CFG & `LL(1)` để phân tích biểu thức?** | Vì theo phân cấp Chomsky trong môn CT287, DFA chỉ có bộ nhớ hữu hạn (8 trạng thái ở `UiStateMachine` và 6 trạng thái ở `DfaLexer`), nên không thể đếm được số lượng cặp ngoặc mở – đóng `(((...)))` lồng nhau tùy ý. Do đó tầng phân tích cấu trúc biểu thức bắt buộc phải dùng Văn phạm phi ngữ cảnh (CFG) và bộ phân tích có ngăn xếp `LL(1)`. |
| **2. Nếu giữ nguyên văn phạm tự nhiên `E → E + T` mà không khử đệ quy trái thì chuyện gì xảy ra?** | Trong phân tích cú pháp từ trên xuống (Top-Down), khi biến `E` ở đỉnh ngăn xếp được thay bằng `E + T`, biến `E` lại xuất hiện ngay ở đỉnh ngăn xếp mà chưa tiêu thụ Token nào, dẫn đến vòng lặp vô hạn (vi phạm tính dừng **P6**). Em đã khử đệ quy trái thành `E → T E'` và `E' → + T E' \| - T E' \| ε` trong `LL1Grammar.cs`. |
| **3. Làm sao em chắc chắn bảng `LL(1)` của em không bị xung đột và tập `FIRST`/`FOLLOW` tính đúng?** | Em cài đặt thuật toán **Lặp điểm bất động (*Fixed-Point Iteration*)** trong `LL1Grammar.cs` để máy tự tính `FIRST` và `FOLLOW`, sau đó tự điền bảng `ParseTable`. Nếu bất kỳ ô `T[A, t]` nào bị điền 2 luật sinh khác nhau, hàm `BuildLL1Table` sẽ ném lỗi ngay. Ngoài ra bài test `P4_LL1Grammar...` trong `FormalPropertiesVerificationTests.cs` kiểm chứng tự động điều này. |
| **4. Sau khi đổi sang đệ quy phải `E' → - T E'`, làm sao em tránh được lỗi tính `10 - 3 - 2` thành `10 - (3 - 2) = 9`?** | Em áp dụng kỹ thuật Biên dịch hướng cú pháp (SDT) bằng cách đặt mốc hành động `@BuildBinaryMinus` ngay sau `T` và **trước** `E'` (`- T @BuildBinaryMinus E'`) trên ngăn xếp thực thi trong `LL1Grammar.cs`. Nhờ đó `10` và `3` được gộp ngay thành nút `(10 - 3)` trước khi mở rộng tiếp `- 2`, giữ đúng tính kết hợp trái `(10 - 3) - 2 = 5`. Ngược lại, phép lũy thừa `P' → ^ U @BuildBinaryPow` đặt mốc ở cuối nên giữ đúng tính kết hợp phải `2 ^ (3 ^ 2) = 512`. |
| **5. Em kiểm chứng mô hình (Model Checking) cho máy trạng thái giao diện `UiStateMachine` bằng cách nào?** | Em định nghĩa hình thức 6 tính chất `P1 → P6` và viết bộ kiểm chứng tự động trong `FormalPropertiesVerificationTests.cs`: dùng thuật toán **BFS** duyệt không gian trạng thái từ `S0_INIT` chứng minh cả 8/8 trạng thái đều đạt tới được (**P1**), kiểm tra vét cạn phím `AC` từ mọi trạng thái đều về `S0_INIT` không bế tắc (**P2**), kiểm tra vét cạn 72/72 cặp `(trạng thái, sự kiện)` đều đơn định (**P3**), kiểm tra an toàn chia 0 (**P5**) và Fuzzing 1.000 chuỗi ngẫu nhiên luôn dừng nhanh (**P6**). |
