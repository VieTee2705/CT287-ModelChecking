# Chương 5: Máy Turing (Turing Machines)

> **Nguồn bài giảng:** [TM.pdf](file:///d:/CTU_SubjectFile/CT287/TM.pdf) (Stanford CS103 – *Turing Machines: Part One*, 662 trang animation / ~36 slide nội dung)
>
> **Mục tiêu ôn thi tự luận:** Hiểu rõ vị trí của Máy Turing trong phân cấp ngôn ngữ, nắm vững cấu trúc băng vô hạn – đầu đọc/ghi – bộ điều khiển, viết thành thạo chương trình Máy Turing theo **bộ 6 lệnh của slide CS103** (và biết đối chiếu sang **sơ đồ trạng thái / bộ 7 phần tử chuẩn Sipser** nếu đề hỏi), xử lý tốt bài toán biên (`Blank`), kỹ thuật đánh dấu (`'x'`), kỹ thuật ghép mô-đun (*composition*) và nắm ý nghĩa Khả tính / Khả quyết.

---

## 1. Phân cấp Ngôn ngữ & Động lực ra đời Máy Turing (Slide 2–7)

### 1.1. Bức tranh Phân cấp Ngôn ngữ (*Language Hierarchy*)
$$\text{Regular Languages (FA / Regex)} \;\subsetneq\; \text{Context-Free Languages (CFG)} \;\subsetneq\; \text{Recognizable by Feasible Machines (TM)} \;\subsetneq\; \text{All Languages}$$

- **Sự thật đáng kinh ngạc ("To scale", Slide 4):** Tập hợp **tất cả các ngôn ngữ** (*All Languages*) lớn hơn vô cùng (không đếm được) so với tập hợp các ngôn ngữ có thể nhận dạng bởi mọi máy tính khả thi (vô hạn đếm được) $\implies$ **Hầu hết mọi ngôn ngữ/bài toán toán học đều không thể giải bằng máy tính!**
- **Tại sao cần Máy Turing?**
  - Otomat hữu hạn (FA) chỉ có **bộ nhớ hữu hạn** $\implies$ không nhận dạng được $\{a^n b^n \mid n \in \mathbb{N}\}$.
  - Văn phạm phi ngữ cảnh (CFG) dùng đệ quy/ngăn xếp nên xử lý được $a^n b^n$, nhưng vẫn không xử lý được $\{a^n b^n c^n \mid n \in \mathbb{N}\}$ hay $\{ww \mid w \in \{a,b\}^*\}$.
  - **Alan Turing (tháng 3/1936, lúc 23 tuổi)** đề xuất mô hình ***a-machine*** (*automatic machine*, nay gọi là **Máy Turing**) để mô hình hóa thiết bị tính toán có **bộ nhớ vô hạn**.

### 1.2. Trực giác thiết kế & Cấu tạo Máy Turing (Slide 8–37)
- **Trực giác từ phép cộng đặt tính nhiều chữ số:** Dù cần giấy nháp dài tùy ý, tại **mỗi thời điểm** mắt người chỉ nhìn đúng **một cửa sổ cục bộ rất nhỏ**, đọc chữ số, ghi kết quả mới rồi dịch sang trái/phải.
- **3 thành phần cốt lõi:**
  1. **Băng vô hạn 2 chiều (*Two-way Infinite Tape*):** Chia thành các ô (*tape cells*). Ban đầu chứa chuỗi đầu vào (*input*), xung quanh hai bên là vô hạn ô trống **`Blank`** (ký hiệu `␣` hoặc `B`). **Quy tắc:** Chuỗi đầu vào *không được chứa `Blank`*.
  2. **Đầu đọc/ghi (*Tape Head*):** Tại mỗi bước chỉ nhìn thấy **đúng 1 ô**. Ban đầu đặt tại **ký tự đầu tiên** của chuỗi input (hoặc ở bất kỳ ô `Blank` nào nếu input là $\varepsilon$).
     - Tại mỗi bước: (1) Đọc ô hiện tại $\to$ (2) Ghi đè (hoặc giữ nguyên) ký hiệu $\to$ (3) Dịch đầu đọc 1 ô sang `Left` hoặc `Right`.
  3. **Bộ điều khiển hữu hạn (*Finite Control / Program*):** Điều khiển hoạt động của đầu đọc/ghi.

---

## 2. Bộ 6 lệnh Lập trình Máy Turing theo Slide CT287 (`TM.pdf`, p. 38–95)

> [!IMPORTANT]
> Trong bài giảng CT287 (`TM.pdf`), Máy Turing được trình bày theo **mô hình tập lệnh (instruction-based)** (gần với Post Formulation 1 / Wang Machine B) giúp viết chương trình cực kỳ trực quan trong bài thi tự luận.

### 2.1. Nhãn (*Labels*) & Cấu trúc chương trình
- Nhãn viết dạng `LabelName:` (ví dụ `Start:`, `ZipRight:`, `GoHome:`).
- Chương trình luôn bắt đầu chạy từ nhãn **`Start:`**. Khi gặp nhãn, máy không làm gì và chạy tiếp xuống dòng dưới.
- **Quy tắc rơi xuống đáy (*Fall-off semantics*, Slide 65):** Nếu chương trình chạy hết dòng cuối cùng mà không gặp `Return` hay `Goto`, máy tự động dừng và trả về **`Return False`**.
- **Ngữ nghĩa chấp nhận (Slide 94):** Dù trong quá trình chạy máy có ghi đè băng thành `xxxxxx` hay xóa thành `Blank`, việc máy thực thi `Return True` có nghĩa là máy **chấp nhận chuỗi đầu vào BAN ĐẦU** (không phải nội dung nháp trên băng lúc dừng!).

### 2.2. Bảng 6 câu lệnh cơ bản (Slide 95)

| STT | Cú pháp lệnh | Ý nghĩa hoạt động |
| :-: | :--- | :--- |
| 1 | `Move Left` / `Move Right` | Dịch đầu đọc/ghi sang trái hoặc phải **đúng 1 ô** |
| 2 | `Write <symbol>` | Ghi đè ô hiện tại bằng `<symbol>` (`Blank` hoặc 1 ký tự trong nháy đơn như `'a'`, `'b'`, `'x'`) |
| 3 | `Goto <label>` | Nhảy không điều kiện đến nhãn `<label>` |
| 4 | `Return True` / `Return False` | Dừng máy ngay lập tức và **Chấp nhận** (`True`) hoặc **Từ chối** (`False`) |
| 5 | `If <symbol> <command>` | Nếu ô hiện tại chứa `<symbol>` thì thực thi `<command>`; ngược lại bỏ qua xuống dòng tiếp |
| 6 | `If Not <symbol> <command>` | Nếu ô hiện tại **khác** `<symbol>` thì thực thi `<command>`; ngược lại bỏ qua xuống dòng tiếp |

---

## 3. Bốn Kỹ thuật Thiết kế Máy Turing Kinh điển trong Slide (Học thuộc tư duy!)

### Kỹ thuật 1: Duyệt tuần tự & Đánh dấu theo cặp — $L = (\texttt{ab})^*$ trên $\{a, b\}$ (Slide 38–95)
- **Ý tưởng:** Kiểm tra từng cặp 2 ký tự liên tiếp phải là `'a'` rồi đến `'b'`, ghi đè bằng `'x'` để đánh dấu đã duyệt, lặp cho đến khi gặp `Blank`.
```text
Start:
    If Blank Return True       // Hết chuỗi (hoặc input rỗng ε) -> Chấp nhận
    If 'b' Return False        // Ký tự đầu cặp không phải 'a' -> Từ chối
    Write 'x'                  // Đánh dấu đã đọc 'a'
    Move Right
    If Not 'b' Return False    // Ký tự thứ hai phải là 'b' (bắt cả lỗi 'a' hoặc Blank!)
    Write 'x'                  // Đánh dấu đã đọc 'b'
    Move Right
    Goto Start                 // Lặp lại cho cặp kế tiếp
```

---

### Kỹ thuật 2: Quét qua lại (*Zig-zagging*) & Xóa ở hai đầu — $L = \{a^n b^n \mid n \in \mathbb{N}\}$ (Slide 96–272)
- **Ý tưởng phân rã đệ quy:**
  - $\varepsilon \in L$; $\quad awb \in L \iff w \in L$.
  - Chuỗi bắt đầu bằng `b` $\notin L$; chuỗi kết thúc bằng `a` $\notin L$.
- **Thuật toán:** Xóa `'a'` ngoài cùng bên trái bằng `Blank` $\to$ chạy hết sang phải (`ZipRight`) tìm ký tự cuối cùng $\to$ kiểm tra đúng `'b'` rồi xóa bằng `Blank` $\to$ chạy hết sang trái (`ZipLeft`) quay về ký tự đầu phần còn lại $\to$ lặp lại.
- **Tại sao ở đây ĐƯỢC PHÉP ghi `Blank`?** Vì ta **chỉ xóa ở hai đầu ngoài cùng** của chuỗi, không tạo lỗ trống ở giữa chuỗi!

```text
Start:
    If Blank Return True        // Chuỗi đã xóa sạch (hoặc input = ε) -> Đúng
    If 'b' Return False         // Dư 'b' hoặc bắt đầu bằng 'b' -> Sai
    Write Blank                 // Xóa 'a' ở đầu trái

ZipRight:
    Move Right
    If Not Blank Goto ZipRight  // Chạy sang phải tới ô Blank đầu tiên
    Move Left                   // Lùi lại 1 ô về ký tự cuối cùng
    If Not 'b' Return False     // Không phải 'b' (vd còn 'a' hoặc Blank khi chỉ có 1 'a') -> Sai
    Write Blank                 // Xóa 'b' ở cuối phải

ZipLeft:
    Move Left
    If Not Blank Goto ZipLeft   // Chạy sang trái tới ô Blank đầu tiên
    Move Right                  // Tiến lên 1 ô về đầu phần chuỗi còn lại
    Goto Start                  // Lặp lại
```

- **Chạy thử tay (*Trace*) với `aabb`:**
  `[a]abb` $\to$ `␣[a]bb` $\to$ `␣aab[b]` $\to$ `␣[a]ab␣` $\to$ `␣␣[a]b␣` $\to$ `␣␣a[b]␣` $\to$ `␣␣[␣]␣␣` $\to$ gặp `Blank` ở `Start` $\implies$ `Return True`.
- **Chạy thử tay với `aab` (chuỗi sai):**
  `[a]ab` $\to$ xóa cặp đầu còn `[a]` $\to$ `Start` xóa `a` thành `␣` $\to$ `ZipRight` tiến phải 1 ô (gặp `Blank`), lùi trái 1 ô (vẫn là `Blank`) $\to$ `If Not 'b' Return False` $\implies$ **Từ chối!**

---

### Kỹ thuật 3: Gạch chéo bằng ký tự đánh dấu (`'x'`) để tránh "Bẫy lỗ trống giữa chuỗi" — $L = \{w \in \{a, b\}^* \mid \#_a(w) = \#_b(w)\}$ (Slide 280–645)

> [!WARNING]
> **Bẫy cực kỳ hay hỏi lý thuyết ("A Caveat", Slide 281–307):**  
> Nếu xóa ký tự `'a'` hoặc `'b'` nằm **ở giữa chuỗi** bằng `Blank`, đầu đọc sẽ **không thể phân biệt** ô `Blank` nằm giữa chuỗi với vùng `Blank` vô hạn ở hai bên ngoài chuỗi!  
> **Cách khắc phục:** Dùng ký tự đánh dấu phụ (như `'x'`, không thuộc $\Sigma$) để **gạch chéo** từng cặp `(a, b)` đã ghép, giữ nguyên toàn bộ ranh giới `Blank` bên ngoài!

- **Lưu ý sửa lỗi quan trọng trong Slide 625–645:** Khi đang ở `LoopA` (đã gạch 1 `'a'` và đang đi tìm `'b'` tương ứng) mà gặp `Blank` ở cuối chuỗi (ví dụ input `aa`), **bắt buộc** có lệnh `If Blank Return False` trước `Write 'x'` — nếu không máy sẽ ghi đè `'x'` vào ô `Blank` ngoài chuỗi!

```text
Start:
    If 'a' Goto FoundA          // Tìm thấy 'a' chưa gạch -> đi tìm 'b' ghép cặp
    If 'b' Goto FoundB          // Tìm thấy 'b' chưa gạch -> đi tìm 'a' ghép cặp
    If Blank Return True        // Toàn bộ chuỗi đã là 'x' (không còn 'a'/'b') -> Đúng
    Move Right                  // Nếu là 'x' thì bỏ qua, đi tiếp sang phải
    Goto Start

FoundA:
    Write 'x'                   // Gạch bỏ 'a' vừa tìm thấy
LoopA:
    Move Right
    If 'a' Goto LoopA           // Bỏ qua các 'a' khác
    If 'x' Goto LoopA           // Bỏ qua các ô đã gạch 'x'
    If Blank Return False       // Đi hết chuỗi mà không tìm thấy 'b' -> Sai!
    Write 'x'                   // Tìm thấy 'b' -> gạch bỏ
    Goto GoHome

GoHome:
    Move Left
    If Not Blank Goto GoHome    // Chạy về tận ô Blank sát đầu trái
    Move Right                  // Quay lại ký tự đầu tiên của chuỗi
    Goto Start

FoundB:
    Write 'x'                   // Gạch bỏ 'b' vừa tìm thấy
LoopB:
    Move Right
    If 'b' Goto LoopB           // Bỏ qua các 'b' khác
    If 'x' Goto LoopB           // Bỏ qua các ô đã gạch 'x'
    If Blank Return False       // Đi hết chuỗi mà không tìm thấy 'a' -> Sai!
    Write 'x'                   // Tìm thấy 'a' -> gạch bỏ
    Goto GoHome
```

---

### Kỹ thuật 4: Hợp thành Máy Turing (*Composition / Subroutines*) (Slide 646–660)
Thay vì viết 1 TM khổng lồ từ đầu, ta **nối tiếp các TM con (chương trình con)**:
1. **Cách 2 cho bài $\#_a(w) = \#_b(w)$ (Slide 646–656):**
   - *Giai đoạn 1 (TM Sắp xếp):* Tìm mọi cặp kề nhau `'ba'` và hoán đổi thành `'ab'` (kiểu Bubble Sort) cho đến khi toàn bộ `'a'` nằm trước `'b'`.
   - *Giai đoạn 2 (TM $a^n b^n$):* Chạy trực tiếp TM ở Kỹ thuật 2!
2. **Nhận dạng số Fibonacci hệ nhất phân (*Unary Fibonacci*, Slide 657–658):** $L = \{a^n \mid n \text{ là số Fibonacci}\}$.
   - Dùng 2 ký tự đánh dấu luân phiên `x`, `y` trên tiền tố của băng để lưu 2 số Fibonacci liên tiếp $(F_k, F_{k-1})$, lần lượt mở rộng tiền tố:
     `a¹³` $\to$ `xy a¹¹` (1+1=2) $\to$ `yyx a¹⁰` (2+1=3) $\to$ `xxxyy a⁸` (3+2=5) $\to$ `yyyyyxxx a⁵` (5+3=8) $\to$ `xxxxxxxx yyyyy` (8+5=13 — vừa khít $\implies$ Accept!).
3. **Nhận dạng số Fibonacci hệ thập phân (Slide 659–660):**
   - *Giai đoạn 1:* TM chuyển chuỗi thập phân (vd `13`) sang dạng nhất phân (`a¹³`).
   - *Giai đoạn 2:* Gọi TM Unary Fibonacci ở trên!

---

## 4. Kiến thức Chuẩn bổ sung (Trong trường hợp Đề thi dùng Hình thức Cổ điển)

Đôi khi đề thi tự luận lý thuyết (theo sách Sipser / Hopcroft–Ullman) hỏi định nghĩa hình thức 7-tuple, sơ đồ trạng thái hoặc phần *Next Time* ở Slide 662. Bạn nên nắm chắc phần tóm gọn sau:

### 4.1. Định nghĩa hình thức 7-tuple (Chuẩn Sipser)
Một Máy Turing đơn định là bộ 7 phần tử $M = (Q, \Sigma, \Gamma, \delta, q_0, q_{\text{accept}}, q_{\text{reject}})$:
- $Q$: Tập hữu hạn các trạng thái.
- $\Sigma$: Bảng chữ cái đầu vào (**không chứa** ký tự trống $\sqcup$ / `Blank`).
- $\Gamma$: Bảng chữ cái trên băng (*Tape alphabet*), với $\Sigma \subsetneq \Gamma$ và $\sqcup \in \Gamma$ (chứa thêm ký tự trống và các ký tự đánh dấu như `x, y`).
- $\delta: Q \times \Gamma \to Q \times \Gamma \times \{L, R\}$: Hàm chuyển trạng thái.
  - Ký hiệu trên cung đồ thị: **`a -> b, R`** (nghĩa là: *nếu đọc thấy `a`, ghi đè thành `b`, rồi dịch đầu đọc sang `Right`*).
  - Viết gọn nếu không đổi ký tự: **`a -> R`** (tức `a -> a, R`).
- $q_0 \in Q$: Trạng thái bắt đầu.
- $q_{\text{accept}}, q_{\text{reject}} \in Q$ ($q_{\text{accept}} \ne q_{\text{reject}}$): Trạng thái chấp nhận và trạng thái từ chối (gặp một trong hai trạng thái này thì máy dừng ngay lập tức).

### 4.2. Cấu hình (*Configuration / Instantaneous Description – ID*)
Một cấu hình của Máy Turing tại một thời điểm được viết gọn là **$u\, q\, v$**, nghĩa là:
- Chuỗi hiện tại trên băng là $uv$ (bên trái $u$ và bên phải $v$ toàn ô trống $\sqcup$).
- Bộ điều khiển đang ở trạng thái $q$.
- Đầu đọc/ghi đang trỏ vào **ký tự đầu tiên của $v$** (nếu $v = \varepsilon$ thì đang trỏ vào $\sqcup$).
- **Bước chuyển cấu hình ($\vdash$):** Ví dụ với $\delta(q_1, a) = (q_2, x, R)$ thì $u\, q_1\, aw \;\vdash\; ux\, q_2\, w$.

### 4.3. Ba kết cục của Máy Turing, Khả quyết vs. Khả nhận dạng & Luận đề Church–Turing (Slide 662)
Khi chạy trên một chuỗi đầu vào $w$, Máy Turing có **3 khả năng xảy ra**:
1. Dừng và **Chấp nhận** (`Return True` / $q_{\text{accept}}$).
2. Dừng và **Từ chối** (`Return False` / $q_{\text{reject}}$).
3. **Chạy vòng lặp vô hạn (*Loop forever*)** không bao giờ dừng!

Từ đó phân ra 2 lớp ngôn ngữ cốt lõi:
- **Ngôn ngữ Turing-nhận dạng được (*Turing-Recognizable / Recursively Enumerable*):** Tồn tại TM $M$ sao cho với $w \in L$, $M$ dừng và chấp nhận; với $w \notin L$, $M$ có thể từ chối **hoặc lặp vô hạn**.
- **Ngôn ngữ Turing-quyết định được (*Turing-Decidable / Recursive*):** Tồn tại **Decider** $M$ — một TM **LUÔN DỪNG** trên mọi đầu vào ($w \in L \implies$ Accept; $w \notin L \implies$ Reject).
  - *Liên hệ CT287 Model Checking:* Mọi ngôn ngữ chính quy (FA) và phi ngữ cảnh (CFG) đều **khả quyết** (luôn kiểm chứng tự động được). Nhưng với chương trình tổng quát (Turing-complete), **Bài toán Dừng (*Halting Problem*)** là **bất khả quyết (*Undecidable*)**!
- **Luận đề Church–Turing (*Church–Turing Thesis*):** Khái niệm trực giác về *"thuật toán"* (*algorithm*) tương đương chính xác với mô hình toán học **Máy Turing** (mọi bài toán giải được bằng máy tính hiện đại đều giải được bằng Máy Turing).

---

## 5. Bài tập Tự luận Mẫu Bổ sung (Dạng thi hay gặp)

### Bài 1: Thiết kế Máy Turing (theo 6 lệnh CS103) cho ngôn ngữ phi ngữ cảnh ngoài CFG: $L = \{a^n b^n c^n \mid n \ge 0\}$
**Ý tưởng:** Lặp việc gạch bỏ bộ ba `(a, b, c)`:
- Tìm `'a'` đầu tiên chưa gạch $\to$ gạch thành `'x'` (nếu hết chuỗi toàn `'y'`/`'z'`/`Blank` thì kiểm tra không còn `'b'`, `'c'` dư $\implies$ `Return True`).
- Sang phải tìm `'b'` đầu tiên chưa gạch $\to$ gạch thành `'y'` (nếu gặp `'c'` hoặc `Blank` trước khi gặp `'b'` $\implies$ `Return False`).
- Sang phải tìm `'c'` đầu tiên chưa gạch $\to$ gạch thành `'z'` (nếu gặp `'a'` hoặc `'b'` hoặc `Blank` sai thứ tự $\implies$ `Return False`).
- Quay về đầu trái (`GoHome`) lặp lại.

```text
Start:
    If Blank Return True        // Chuỗi rỗng ε -> Đúng
    If 'x' Goto SkipX
    If 'y' Goto VerifyEnd       // Đã hết 'a', kiểm tra phần còn lại không còn 'a', 'b', 'c'
    If 'a' Goto MarkA
    Return False                // Bắt đầu bằng 'b' hoặc 'c' -> Sai

SkipX:
    Move Right
    Goto Start

MarkA:
    Write 'x'
FindB:
    Move Right
    If 'a' Goto FindB
    If 'y' Goto FindB
    If 'b' Goto MarkB
    Return False                // Gặp 'c', 'z', hoặc Blank trước khi gặp 'b' -> Sai

MarkB:
    Write 'y'
FindC:
    Move Right
    If 'b' Goto FindC
    If 'z' Goto FindC
    If 'c' Goto MarkC
    Return False                // Gặp 'a' hoặc Blank trước khi gặp 'c' -> Sai

MarkC:
    Write 'z'
GoHome:
    Move Left
    If Not Blank Goto GoHome
    Move Right
    Goto Start

VerifyEnd:                      // Đảm bảo sau khi hết 'a', chỉ còn 'y' và 'z' cho tới Blank
    If 'y' Goto NextVerify
    If 'z' Goto VerifyZ
    If Blank Return True
    Return False
NextVerify:
    Move Right
    Goto VerifyEnd

VerifyZ:                        // Sau khi đã qua vùng 'y' sang 'z', chỉ được gặp 'z' tới Blank
    Move Right
    If 'z' Goto VerifyZ
    If Blank Return True
    Return False
```
*(Chạy kiểm tra nhanh: $\varepsilon \to$ True; `abc` $\to$ `xyz` $\to$ `VerifyEnd` thấy `y` $\to$ `VerifyZ` thấy `z` $\to$ `Blank` $\to$ True; `aabbcc` $\to$ `xxyyzz` $\to$ True; `aabbc` $\to$ `FindC` lần 2 gặp `Blank` $\to$ False; `abcc` $\to$ `VerifyZ` thấy `c` $\to$ False; `abcb` $\to$ `VerifyZ` thấy `b` $\to$ False!)*

---

### Bài 2: Thiết kế Máy Turing kiểm tra chuỗi đối xứng (Palindrome) trên $\{a, b\}$
**Ý tưởng (giống $a^n b^n$ — xóa ở 2 đầu nên dùng `Blank` an toàn!):**
- Đọc ký tự đầu trái: nếu `Blank` $\to$ `Return True`.
- Nếu là `'a'`: xóa thành `Blank`, chạy sang cuối phải (`RightA`). Nếu ô cuối là `Blank` (chuỗi độ dài lẻ chỉ còn đúng 1 ký tự `'a'` ở giữa!) $\to$ `Return True`; nếu là `'a'` $\to$ xóa thành `Blank` rồi quay về đầu trái (`GoLeft`); nếu là `'b'` $\to$ `Return False`.
- Nếu là `'b'`: tương tự đối xứng (`RightB`).

```text
Start:
    If Blank Return True
    If 'a' Goto MatchA
    If 'b' Goto MatchB

MatchA:
    Write Blank
RightA:
    Move Right
    If Not Blank Goto RightA
    Move Left
    If Blank Return True        // Chuỗi có đúng 1 ký tự 'a' -> đối xứng!
    If Not 'a' Return False
    Write Blank
    Goto GoLeft

MatchB:
    Write Blank
RightB:
    Move Right
    If Not Blank Goto RightB
    Move Left
    If Blank Return True        // Chuỗi có đúng 1 ký tự 'b' -> đối xứng!
    If Not 'b' Return False
    Write Blank
    Goto GoLeft

GoLeft:
    Move Left
    If Not Blank Goto GoLeft
    Move Right
    Goto Start
```

---

## 6. Checklist & Các bẫy mất điểm khi thi tự luận Chương 5

1. **Bẫy ghi `Blank` vào giữa chuỗi:** Chỉ được phép `Write Blank` khi xóa ở **hai đầu mút** của chuỗi (như $a^n b^n$, Palindrome). Nếu đánh dấu ở giữa chuỗi (như $\#_a = \#_b$, $a^n b^n c^n$), **BẮT BUỘC** dùng ký tự đánh dấu (`'x'`, `'y'`, `'z'`).
2. **Quên trường hợp biên chuỗi rỗng $\varepsilon$ và chuỗi độ dài 1:** Luôn chạy thử bằng tay chương trình TM của bạn trên 4 test case: (1) $\varepsilon$, (2) chuỗi ngắn nhất hợp lệ (vd `ab`, `a`), (3) chuỗi sai thừa đầu (vd `aab`), (4) chuỗi sai thừa đuôi / sai thứ tự (vd `abb`, `ba`).
3. **Quên chặn `If Blank Return False` trong vòng lặp tìm kiếm:** Nếu không chặn `Blank`, vòng lặp `Move Right` sẽ chạy vô hạn ra vùng băng trống bên ngoài (loop forever) hoặc ghi đè ký tự đánh dấu ra ngoài input!
4. **Quên lùi 1 bước khi chạy tìm ranh giới `Blank`:** Sau vòng lặp `If Not Blank Goto ZipRight`, đầu đọc đang đứng **trên ô `Blank`**, nên **phải có `Move Left`** để quay lại ký tự cuối cùng (tương tự, sau `ZipLeft` phải có `Move Right` để đứng vào ký tự đầu tiên).
5. **Nhầm `Decider` với `Recognizer`:** Khi đề hỏi lý thuyết, nhớ: *Decider* bắt buộc luôn dừng trên **mọi** đầu vào; *Recognizer* được phép lặp vô hạn với đầu vào $w \notin L$.
