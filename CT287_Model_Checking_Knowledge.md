# Kiến thức tổng hợp môn học CT287 – Kiểm chứng mô hình (Model Checking)

> **Thông tin học phần**
> - **Mã học phần:** CT287 – Kiểm chứng mô hình (*Model Checking*)
> - **Đơn vị:** Bộ môn Kỹ thuật phần mềm (SE Dept / FSE), Trường CNTT&TT (CICT), Đại học Cần Thơ (CTU)
> - **Quy mô:** 3 tín chỉ (30 tiết lý thuyết, 30 tiết thực hành/thảo luận) — Học phần tiên quyết: CT241 (*Phân tích yêu cầu phần mềm*)
> - **Giảng viên biên soạn slide gốc:** Lâm Hoài Bảo (kết hợp học liệu mở từ Stanford CS103, Stanford CS143 và bài giảng Goddard)

---

## 1. Bối cảnh môn học & Kiểm kê tài liệu trong thư mục

### 1.1. Danh mục tài liệu hiện có

| STT | Tệp tài liệu | Số trang | Nội dung chính | Ghi chú phân loại |
| :-: | :--- | :-: | :--- | :--- |
| 1 | [1 - Set and Proofs.pdf](file:///d:/CTU_SubjectFile/CT287/1%20-%20Set%20and%20Proofs.pdf) | 25 | Nhập môn Lý thuyết Otomat, Lý thuyết tập hợp, Quan hệ, Các phương pháp chứng minh hình thức | Bài giảng CT287 (GV Lâm Hoài Bảo) |
| 2 | [2 - Finite Automata.pdf](file:///d:/CTU_SubjectFile/CT287/2%20-%20Finite%20Automata.pdf) | 32 | Otomat hữu hạn (FA), Bảng chữ cái/Chuỗi/Ngôn ngữ hình thức, DFA & kỹ thuật thiết kế DFA | Bài giảng CT287 (GV Lâm Hoài Bảo) |
| 3 | [3 - Finite Automata 2.pdf](file:///d:/CTU_SubjectFile/CT287/3%20-%20Finite%20Automata%202.pdf) | 31 | Ngôn ngữ chính quy, Phép bù DFA, Otomat không đơn định (NFA), Mô phỏng DFS/BFS, Biến đổi NFA → DFA (Subset Construction) | Bài giảng CT287 (GV Lâm Hoài Bảo) |
| 4 | [4 - Finite Automata 3.pdf](file:///d:/CTU_SubjectFile/CT287/4%20-%20Finite%20Automata%203.pdf) | 25 | NFA có chuyển trạng thái rỗng (`NFA-ε`), Bao đóng `ε-closure`, Mô phỏng & biến đổi `NFA-ε` → DFA | Bài giảng CT287 (GV Lâm Hoài Bảo) |
| 5 | [5 - Regular expression.pdf](file:///d:/CTU_SubjectFile/CT287/5%20-%20Regular%20expression.pdf) | 144 | Phép toán trên ngôn ngữ, Biểu thức chính quy (Regex), Định lý tương đương Kleene, Thuật toán Thompson & Khử trạng thái (GNFA) | Học liệu CT287 (nguồn Stanford CS103) |
| 6 | [6a.pdf](file:///d:/CTU_SubjectFile/CT287/6a.pdf) | 20 | Văn phạm phi ngữ cảnh (CFG), Dẫn xuất, Phân rã đệ quy, Kiểm chứng tính nhất quán & đầy đủ | Học liệu CT287 (nguồn Goddard) |
| 7 | [Top down parsing.pdf](file:///d:/CTU_SubjectFile/CT287/Top%20down%20parsing.pdf) | 359 | Phân tích cú pháp Top-Down như bài toán tìm kiếm đồ thị (BFS/DFS), Đệ quy trái, Bộ phân tích dự đoán `LL(1)`, Tập `FIRST` & `FOLLOW` | Học liệu CT287 (nguồn Stanford CS143) |
| 8 | [TM.pdf](file:///d:/CTU_SubjectFile/CT287/TM.pdf) | 662 | Phân cấp ngôn ngữ, Máy Turing (Turing Machine — Part One), Kỹ thuật lập trình trên băng vô hạn, Giới hạn khả năng tính toán | Học liệu CT287 (nguồn Stanford CS103) |
| 9 | [Session 10 - Unit Test in Web API applications.pdf](file:///d:/CTU_SubjectFile/CT287/Session%2010%20-%20Unit%20Test%20in%20Web%20API%20applications.pdf) | 3 | Pair Programming, TDD (Ping-Pong), Unit Test với xUnit & Moq cho `StaffsAPI` | **Tài liệu lạc môn** (*Application Development with .NET*) |

> [!WARNING]
> **Lưu ý về tài liệu lạc môn và phạm vi học liệu:**
> 1. Tệp [Session 10 - Unit Test in Web API applications.pdf](file:///d:/CTU_SubjectFile/CT287/Session%2010%20-%20Unit%20Test%20in%20Web%20API%20applications.pdf) (tiêu đề *Application Development with .NET*, trang 50–52) **không thuộc nội dung CT287**. Tuy nhiên, việc đặt nó cạnh CT287 lại giúp thấy rõ sự tương phản giữa **Unit Testing** (kiểm thử từng ca cụ thể trên mã nguồn) và **Model Checking** (kiểm chứng toán học vét cạn trên toàn bộ không gian trạng thái của mô hình) — xem thêm ở [Mục 3.9](#39-phụ-lục-tệp-lạc-môn--so-sánh-unit-testing-với-model-checking).
> 2. **Về phạm vi của các slide hiện có:** Dù tên học phần là **Model Checking (Kiểm chứng mô hình)**, 8 bộ slide hiện nằm trong thư mục tập trung vào **trụ cột lý thuyết nền tảng của Model Checking** — gồm *Chứng minh hình thức, Otomat hữu hạn, Ngôn ngữ chính quy, Văn phạm phi ngữ cảnh, Phân tích cú pháp Top-Down và Máy Turing*. Các chủ đề Model Checking chuyên sâu ở tầng trên (như cấu trúc Kripke, Logic thời gian LTL/CTL, Büchi Automata, hay công cụ SPIN / NuSMV / UPPAAL) **chưa có mặt trong thư mục này** — chúng là lớp kiến thức kế tiếp được xây trực tiếp trên chính bộ nền tảng này.

### 1.2. Bản chất của Model Checking và mối liên hệ với các bài giảng

**Model Checking (Kiểm chứng mô hình)** là một kỹ thuật thuộc nhóm **Phương pháp hình thức (*Formal Methods*)** nhằm trả lời tự động câu hỏi:

> *"Mô hình hình thức $M$ của một hệ thống phần mềm/phần cứng có thỏa mãn đặc tả tính chất $\varphi$ trong mọi kịch bản thực thi khả dĩ hay không?"* — ký hiệu $M \models \varphi$.

Để làm được điều đó, bất kỳ hệ thống kiểm chứng mô hình nào cũng đứng trên **5 trụ cột**, và các bài giảng trong thư mục CT287 giải quyết trọn vẹn phần nền móng của cả 5 trụ cột này:

1. **Mô hình hóa hệ thống (*Modeling*):** Biểu diễn hệ thống dưới dạng máy trạng thái / đồ thị chuyển trạng thái → *Finite Automata (DFA, NFA, NFA-ε)*.
2. **Đặc tả hành vi (*Specification*):** Mô tả chính xác tập chuỗi hành vi hợp lệ hoặc bất hợp lệ bằng ngôn ngữ hình thức → *Formal Languages, Regular Expressions, Context-Free Grammars*.
3. **Khám phá không gian trạng thái (*State-Space Exploration*):** Duyệt đồ thị, cắt tỉa nhánh, khử bất định, lặp điểm bất động → *BFS/DFS trên NFA & Parsing, Subset Construction, Fixed-Point Iteration (`FIRST`/`FOLLOW`)*.
4. **Chứng minh & Phản ví dụ (*Proofs & Counterexamples*):** Chứng minh tính đúng đắn (quy nạp, phản chứng, tính đầy đủ & nhất quán) hoặc chỉ ra một vết thực thi sai (**Counterexample**) khi tính chất bị vi phạm → *Sets & Formal Proofs, CFG Correctness*.
5. **Biên giới khả năng tự động hóa (*Decidability Boundary*):** Hiểu rõ mô hình nào kiểm chứng tự động được 100% và mô hình nào bất khả quyết → *Turing Machines & Phân cấp ngôn ngữ*.

---

## 2. Lý do các kiến thức được sắp xếp theo trình tự này

Trình tự 8 bài giảng trong CT287 không hề ngẫu nhiên. Nó đi theo **trục tăng dần về sức mạnh biểu đạt & bộ nhớ** (từ hữu hạn → ngăn xếp/đệ quy → vô hạn), đồng thời đi theo **trục chuyển dịch từ trực quan đến thuật toán và giới hạn tính toán**.

```mermaid
flowchart TD
    S1["1. Sets, Relations & Proofs — Ngôn ngữ toán học & Tư duy chứng minh"]
    S2["2. DFA — Mô hình hữu hạn trạng thái đơn định"]
    S3["3. NFA & NFA-ε — Bất định, DFS/BFS & Subset Construction"]
    S4["4. Regular Expressions — Đặc tả khai báo & Tương đương Kleene"]
    S5["5. Context-Free Grammars — Vượt giới hạn bộ nhớ hữu hạn: Đệ quy & Cấu trúc lồng nhau"]
    S6["6. Top-Down Parsing & LL(1) — Tìm kiếm đồ thị, Cắt tỉa, Fixed-Point & Đánh đổi"]
    S7["7. Turing Machines — Bộ nhớ vô hạn, Phân cấp ngôn ngữ & Giới hạn khả quyết"]
    MC["Tầng ứng dụng: Model Checking & Formal Verification — Kripke / LTL-CTL / SPIN / Thiết kế hệ thống tin cậy"]

    S1 --> S2
    S2 --> S3
    S3 --> S4
    S4 -->|"Giới hạn: không đếm vô hạn được (vd: 0^n 1^n)"| S5
    S5 -->|"Từ sinh chuỗi sang phân tích cấu trúc thực tế"| S6
    S5 -->|"Giới hạn: vẫn chưa đủ cho tính toán tổng quát"| S7
    S6 --> MC
    S7 -->|"Giải thích TẠI SAO kiểm chứng tự động phải giới hạn mô hình"| MC
```

### Giải thích chi tiết từng bước chuyển tiếp

1. **Bước 1 — `Sets & Proofs` phải đi đầu tiên:**
   - Mọi định nghĩa trong môn học (`DFA`, `NFA`, `CFG`, `TM`) đều là các bộ (*tuple*) toán học gồm tập hợp và quan hệ/hàm chuyển. Không nắm vững tập hợp, tích Descartes ($A \times B$) và quan hệ tương đương thì không thể đọc hiểu định nghĩa hình thức.
   - Ba công cụ chứng minh cốt lõi được giới thiệu ngay từ đầu: **Quy nạp** (dùng để chứng minh tính đúng đắn trên độ dài chuỗi hoặc cây cú pháp), **Phản chứng** (chứng minh không tồn tại mô hình/thuật toán), và **Phản ví dụ (*Counterexample*)** — khái niệm trung tâm của Model Checking (khi một mô hình vi phạm đặc tả, bộ kiểm chứng trả về đúng một chuỗi/vết phản ví dụ).

2. **Bước 2 — `DFA` → `NFA` → `NFA-ε` (3 bài liên tiếp về Finite Automata):**
   - Bắt đầu từ mô hình tính toán **đơn giản nhất nhưng hữu dụng nhất**: máy có bộ nhớ hữu hạn, đọc từng tín hiệu đầu vào và chuyển trạng thái (*trạm thu phí, công tắc, nhận dạng từ khóa*).
   - **Tại sao tách DFA trước, NFA sau, rồi mới đến `NFA-ε`?**
     - `DFA` dễ định nghĩa cơ chế chạy (mỗi bước đúng 1 lựa chọn) nhưng khó thiết kế cho các hệ thống có nhiều kịch bản song song/mơ hồ.
     - `NFA` cho phép **bất định** (*nondeterminism* — rất giống hệ thống phân tán, đa luồng, nơi tại một trạng thái có thể rẽ nhiều nhánh thực thi). Từ đó nảy sinh bài toán **mô phỏng không gian trạng thái bằng DFS/BFS** và định lý quan trọng: dù `NFA` trông mạnh hơn nhưng thực chất **tương đương `DFA`** thông qua *Subset Construction*.
     - `NFA-ε` bổ sung bước chuyển tự phát không cần đầu vào (giúp ghép nối các mô-đun otomat dễ dàng), chuẩn bị trực tiếp cho bước chuyển từ biểu thức chính quy sang otomat.

3. **Bước 3 — `Regular Expressions` đặt ngay sau `NFA-ε`:**
   - Otomat (DFA/NFA) là góc nhìn **vận hành / kiểu máy (*operational*)**: *làm thế nào để kiểm tra một chuỗi?*
   - Biểu thức chính quy (Regex) là góc nhìn **khai báo / đại số (*declarative*)**: *mô tả cấu trúc của ngôn ngữ như những khối Lego*.
   - Đặt ngay sau `NFA-ε` để chứng minh **Định lý Kleene** (`DFA ⇄ NFA ⇄ Regex`) nhờ **Thuật toán Thompson** (dùng chính `ε`-transition vừa học ở bài 4!) và **Khử trạng thái (GNFA)**. Đây là bài học kinh điển về *song đối giữa đặc tả (specification) và máy kiểm chứng (automaton)* — đúng tinh thần Model Checking (biến công thức đặc tả thành otomat kiểm chứng).

4. **Bước 4 — `Context-Free Grammars (CFG)` đặt sau `Regular Expressions`:**
   - Khi sinh viên đã nắm vững sức mạnh của ngôn ngữ chính quy, môn học đặt câu hỏi: *FA làm được mọi thứ không?* Câu trả lời là **không** — vì bộ nhớ hữu hạn không thể đếm vô hạn (ví dụ $0^n 1^n$, dấu ngoặc cân bằng, cấu trúc `if-else` lồng nhau).
   - `CFG` mở rộng sang lớp ngôn ngữ lớn hơn nhờ **đệ quy**. Bài giảng nhấn mạnh hai thuộc tính sống còn trong kiểm chứng hình thức: **Consistency (Tính nhất quán / Soundness)** và **Completeness (Tính đầy đủ)**.

5. **Bước 5 — `Top-Down Parsing & LL(1)` đặt ngay sau `CFG`:**
   - Có văn phạm `CFG` mới chỉ là biết cách *sinh* chuỗi; trong thực tế kỹ thuật phần mềm (trình biên dịch, phân tích mã nguồn, DSL), ta cần làm chiều ngược lại: từ chuỗi token **khôi phục cây cú pháp**.
   - Học phần này biến bài toán phân tích cú pháp thành **tìm kiếm trên đồ thị trạng thái** (BFS, DFS, cắt tỉa tiền tố, vấn đề vòng lặp vô hạn do đệ quy trái), rồi giới thiệu kỹ thuật **lặp điểm bất động (*fixed-point iteration*)** để tính `FIRST`/`FOLLOW` xây bảng `LL(1)`.
   - **Bài học kiến trúc quan trọng:** Sự đánh đổi (*trade-off*) giữa **độ biểu đạt (*expressiveness*)** và **hiệu năng (*efficiency*)** — `LL(1)` thu hẹp tập văn phạm chấp nhận được để đổi lấy thời gian chạy tuyến tính $O(n)$ và phát hiện lỗi tức thì. Trong Model Checking cũng tồn tại chính sự đánh đổi này (giữa độ giàu của logic đặc tả và chi phí thời gian/bộ nhớ kiểm chứng).

6. **Bước 6 — `Turing Machines` ở cuối lộ trình:**
   - Hoàn thiện **Bức tranh toàn cảnh (Phân cấp Chomsky / Khả năng tính toán)**:
     $$\text{Regular Languages} \subsetneq \text{Context-Free Languages} \subsetneq \text{Recognizable / Decidable} \subsetneq \text{All Languages}$$
   - Máy Turing gỡ bỏ hoàn toàn giới hạn bộ nhớ (băng vô hạn đọc/ghi 2 chiều) để mô hình hóa **mọi máy tính hiện đại**.
   - **Tại sao đây là mảnh ghép khép lại cực kỳ quan trọng cho CT287 Model Checking?** Vì nó dẫn trực tiếp đến ranh giới **Khả quyết (*Decidability*) vs. Bất khả quyết (*Undecidability*)**:
     - Trên hệ **hữu hạn trạng thái (FA)**: các bài toán kiểm chứng (tính đạt tới, tính rỗng, tính tương đương) đều **khả quyết** (có thuật toán dừng và trả lời chính xác 100%).
     - Trên hệ **Turing-complete (chương trình tổng quát)**: nhiều bài toán kiểm chứng cơ bản là **bất khả quyết** (như bài toán dừng *Halting Problem*). Do đó, trong thực tế Model Checking phải **trừu tượng hóa** phần mềm về các mô hình hữu hạn trạng thái hoặc có cấu trúc kiểm soát được!

---

## 3. Hệ thống hóa kiến thức cốt lõi từng học phần

### 3.1. Nhập môn, Tập hợp & Chứng minh hình thức (`1 - Set and Proofs.pdf`)

#### Lý thuyết Otomat & Ứng dụng
- **Lý thuyết Otomat (*Automata Theory*):** Nghiên cứu các thiết bị tính toán trừu tượng (khởi nguồn từ Alan Turing thập niên 1930, phát triển mạnh thập niên 1940–1950).
- **4 ứng dụng tiêu biểu được nhấn mạnh:**
  1. Thiết kế & kiểm chứng mạch số (*verifying circuits*).
  2. Phân tích từ vựng trong trình biên dịch (*lexical analysis*).
  3. Tìm kiếm mẫu trong văn bản (*text searching*).
  4. **Kiểm chứng các hệ thống hữu hạn trạng thái (*verifying finite state systems*)** — liên kết trực tiếp với Model Checking.
- **Ví dụ mở đầu:** Công tắc (`off`/`on` với đầu vào `Push`) và bộ nhận dạng từ khóa `then` (5 trạng thái từ trạng thái bắt đầu đến trạng thái kết thúc `then`).

#### Tập hợp & Quan hệ (*Sets & Relations*)
- **Tập hợp:** Bộ sưu tập hữu hạn hoặc vô hạn các phần tử phân biệt, không xét thứ tự.
  - Phép toán cơ bản: Thêm, Xóa, Thuộc ($x \in S$); Hợp ($A \cup B$), Giao ($A \cap B$), Hiệu ($A - B$), Tập con ($A \subseteq B$), Tập cha ($A \supseteq B$).
  - Hai cách biểu diễn: Liệt kê (*Listing*) và Mô tả thuộc tính (*Set-builder*): $\{ \text{Expression} \mid \text{Property} \}$, ví dụ $\{ x^2 \mid x \in \mathbb{Z} \land 1 \le x \le 5 \}$.
- **Tích Descartes (*Cartesian Product*):** $A \times B = \{(a, b) \mid a \in A \land b \in B\}$. Cặp có thứ tự: $(a, b) \ne (b, a)$ và $(a, b) \ne \{a, b\}$.
- **Quan hệ (*Relation*):** $R \subseteq A \times B$, ký hiệu $aRb$. Với quan hệ trên cùng tập $A$:
  - **Phản xạ (*Reflexive*):** $\forall a \in A, aRa$.
  - **Đối xứng (*Symmetric*):** $aRb \implies bRa$.
  - **Bắc cầu (*Transitive*):** $aRb \land bRc \implies aRc$.
  - **Quan hệ tương đương (*Equivalence Relation*):** Thỏa mãn đồng thời cả 3 tính chất trên.

#### Các phương pháp chứng minh hình thức (*Formal Proofs*)
1. **Chứng minh suy diễn (*Deductive Proofs*):** Chuỗi suy luận logic từ giả thiết $H$ đến kết luận $C$.
   - Kỹ thuật **Quy về định nghĩa (*Reduction to definitions*):** Chuyển phát biểu trừu tượng về định nghĩa tập hợp/phần tử cụ thể (ví dụ: chứng minh nếu $S$ là tập con hữu hạn của tập vô hạn $U$, thì phần bù $T = U - S$ là vô hạn).
2. **Chứng minh phản chứng (*Proof by Contradiction*):**
   - Để chứng minh *"Nếu $H$ thì $C$"* ($H \implies C$), ta giả sử **$H$ đúng và $C$ sai** ($H \land \neg C$), sau đó suy ra điều mâu thuẫn ($\bot$).
   - *Đính chính nhỏ từ slide gốc:* Slide 20 trong `1 - Set and Proofs.pdf` có lỗi đánh máy ghi nhầm là giả sử *"C and NOT H"*, trong khi bài giải ngay ở Slide 19 thực hiện đúng chuẩn logic là giả sử **$H$ và $\neg C$** (giả sử $U$ vô hạn, $S$ hữu hạn có $n$ phần tử, và giả sử ngược lại $T$ hữu hạn có $m$ phần tử $\implies |U| = m + n$ hữu hạn, mâu thuẫn).
3. **Phản ví dụ (*Counterexamples*):** Để bác bỏ một mệnh đề toàn xưng ($\forall x, P(x)$), chỉ cần tìm **đúng một** trường hợp làm mệnh đề sai.
   - Ví dụ: *"Mọi số nguyên tố đều là số lẻ"* → phản ví dụ: $2$.
   - Ví dụ: *"Không tồn tại hai số nguyên $a, b$ sao cho $a \bmod b = b \bmod a$"* → phản ví dụ: $a = b = 2$.
4. **Chứng minh quy nạp (*Inductive Proofs*):** Chứng minh $S(n)$ đúng với mọi $n \ge n_0$:
   - **Bước cơ sở (*Base case*):** Chứng minh $S(n_0)$ đúng.
   - **Bước quy nạp (*Inductive step*):** Giả sử $S(n)$ đúng (*giả thiết quy nạp*), chứng minh $S(n+1)$ đúng.
   - Ví dụ trong slide: $\sum_{i=0}^{n} i^2 = \frac{n(n+1)(2n+1)}{6}$.

---

### 3.2. Otomat hữu hạn đơn định (`2 - Finite Automata.pdf`)

#### Ý tưởng mô hình hóa
- **Otomat** là mô hình toán học trừu tượng của một thiết bị tính toán có **bộ nhớ hữu hạn**, nhận đầu vào tuần tự từng đơn vị một; mỗi đầu vào làm thay đổi trạng thái (*configuration*), và trạng thái cuối cùng quyết định kết quả **YES / NO** (chấp nhận hay từ chối).
- **Ví dụ Trạm thu phí (*Toll Booth*):** Phí 25 xu, nhận đồng `{5, 10, 25}`, không thối tiền → 6 trạng thái $q_0 \dots q_5$ (tương ứng số tiền đã tích lũy: 0, 5, 10, 15, 20, $\ge 25$). Chuỗi đầu vào `(10, 5, 5, 10)` đi qua $q_0 \to q_2 \to q_3 \to q_4 \to q_5$ (trạng thái chấp nhận → mở thanh chắn).

#### Khái niệm Ngôn ngữ hình thức (*Formal Languages*)
- **Bảng chữ cái ($\Sigma$):** Tập hữu hạn, khác rỗng các ký hiệu (*symbols*).
- **Chuỗi (*String* $w$):** Dãy hữu hạn các ký hiệu thuộc $\Sigma$. Chuỗi rỗng ký hiệu là $\varepsilon$.
- **$\Sigma^*$:** Tập tất cả các chuỗi hữu hạn lập từ $\Sigma$ (bao gồm $\varepsilon$).
- **Ngôn ngữ hình thức ($L$):** Một tập con bất kỳ $L \subseteq \Sigma^*$.
- **Ngôn ngữ được nhận dạng bởi otomat $A$:** $L(A) = \{ w \in \Sigma^* \mid A \text{ chấp nhận } w \}$.

#### DFA (*Deterministic Finite Automaton*)
- **Đặc trưng đơn định:**
  - Có đúng **1 trạng thái bắt đầu** (mũi tên trỏ vào).
  - Có **0 hoặc nhiều trạng thái chấp nhận** (vẽ vòng tròn kép).
  - Tại **mọi trạng thái** và với **mọi ký hiệu** $a \in \Sigma$, có **đúng 1 cung chuyển** đi ra (không được thiếu, không được có 2 cung cùng nhãn).
- **Tư duy cốt lõi khi thiết kế DFA:**
  > *Mỗi trạng thái đại diện chính xác cho **một mẩu thông tin tối thiểu cần nhớ** về phần tiền tố chuỗi đã đọc cho tới hiện tại.*
- **Các mẫu thiết kế điển hình trong bài giảng:**
  - Chuỗi kết thúc bằng `a` (nhớ ký tự vừa đọc có phải `a` không — 2 trạng thái).
  - Chuỗi độ dài lẻ (nhớ tính chẵn/lẻ — 2 trạng thái).
  - Chuỗi có ít nhất 3 chữ `a` (nhớ số `a` đã gặp: 0, 1, 2, $\ge 3$ — 4 trạng thái).
  - Số chữ `b` chia 3 dư 2 (nhớ số dư mod 3: 0, 1, 2 — 3 trạng thái).
  - Nhận đúng từ khóa `then` (cần **trạng thái bẫy / trap state / dead state** $q_5$ để hút mọi chuỗi sai lệch).
- **Biểu diễn dạng bảng chuyển trạng thái:** Đánh dấu `->` ở trạng thái bắt đầu và `*` ở trạng thái chấp nhận.

---

### 3.3. Otomat không đơn định & Khử bất định (`3 - Finite Automata 2.pdf`)

#### Ngôn ngữ chính quy & Phép bù
- **Ngôn ngữ chính quy (*Regular Language*):** $L$ là ngôn ngữ chính quy khi và chỉ khi tồn tại một DFA $D$ sao cho $L(D) = L$.
- **Phép bù ($\overline{L} = \Sigma^* - L$):** Từ DFA nhận dạng $L$, chỉ cần **đảo ngược trạng thái chấp nhận và không chấp nhận** ($F' = Q - F$) sẽ thu được ngay DFA nhận dạng $\overline{L}$. (Ví dụ: *chứa `aa`* $\leftrightarrow$ *không chứa `aa`*; *bằng `then`* $\leftrightarrow$ *khác `then`*).
  - *Cảnh báo:* Kỹ thuật đảo trạng thái này **chỉ đúng cho DFA** (đủ mọi cung chuyển), **không đúng trực tiếp cho NFA**!

#### NFA (*Nondeterministic Finite Automaton*)
- **Định nghĩa hình thức:** Bộ 5 phần tử $N = (Q, \Sigma, q_0, \delta, F)$:
  - $Q$: Tập hữu hạn trạng thái.
  - $\Sigma$: Bảng chữ cái đầu vào.
  - $q_0 \in Q$: Trạng thái bắt đầu.
  - $\delta: Q \times \Sigma \to 2^Q$: Hàm chuyển trả về **tập hợp các trạng thái** kế tiếp (có thể là $\emptyset$, 1 trạng thái, hoặc nhiều trạng thái).
  - $F \subseteq Q$: Tập trạng thái chấp nhận.
- **Quy tắc chấp nhận (tính tồn tại):** NFA chấp nhận chuỗi $w$ khi và chỉ khi **tồn tại ít nhất một** đường đi từ $q_0$ theo các ký tự của $w$ kết thúc tại một trạng thái thuộc $F$.
- **Ưu điểm thiết kế:** Gọn hơn hẳn DFA (ví dụ nhận chuỗi kết thúc bằng `aa`, nhận `then` không cần trap state, hoặc mô hình hóa bàn cờ 3×3 gồm 9 ô `1..9` với nước đi thẳng `c` và đi chéo `d`).

#### Mô phỏng NFA & Biến đổi NFA → DFA
- **Hai chiến lược mô phỏng NFA trên đồ thị:**
  1. **DFS (Tìm kiếm theo chiều sâu):** Đi thử từng nhánh đường đi; nếu kẹt hoặc sai thì quay lui (*backtrack*).
  2. **BFS (Tìm kiếm theo chiều rộng):** Duy trì *tập tất cả các trạng thái có thể đạt tới* sau khi đọc ký tự thứ $i$; mỗi bước mở rộng đồng loạt sang tầng $i+1$.
- **Định lý tương đương (`NFA ~ DFA`) — Thuật toán Tập con (*Subset Construction*):**
  - Mọi DFA đều là một NFA đặc biệt.
  - Ngược lại, mọi NFA $N = (Q, \Sigma, q_0, \delta, F)$ đều đổi được thành DFA tương đương $D = (Q^*, \Sigma, q_0^*, \delta^*, F^*)$:
    - Mỗi trạng thái của $D$ là một **tập con** $S \subseteq Q$ (tối đa $2^{|Q|}$ trạng thái, nhưng thực tế chỉ sinh các tập con đạt tới được từ $\{q_0\}$).
    - $q_0^* = \{q_0\}$.
    - $\delta^*(S, a) = \bigcup_{q \in S} \delta(q, a)$.
    - $F^* = \{ S \in Q^* \mid S \cap F \ne \emptyset \}$ (tập con chứa ít nhất 1 trạng thái chấp nhận của NFA).

---

### 3.4. Otomat có chuyển trạng thái rỗng (`4 - Finite Automata 3.pdf`)

#### `NFA-ε` (*NFA with Epsilon Transitions*)
- Cho phép máy chuyển trạng thái **tự phát** mà không tiêu thụ bất kỳ ký tự đầu vào nào (cung mang nhãn $\varepsilon$).
- **Định nghĩa hình thức:** $N = (Q, \Sigma, q_0, \delta, F)$ với $\delta: Q \times (\Sigma \cup \{\varepsilon\}) \to 2^Q$.
- **Ứng dụng mô hình hóa:** Rẽ nhánh ngay từ đầu cho bài toán kiểu hợp (*union*), ví dụ $L = \{ w \in \{a,b,c\}^* \mid \text{thiếu ít nhất một trong các ký tự } a, b, c \}$ (từ $q_0$ rẽ $\varepsilon$ sang 3 nhánh riêng biệt, mỗi nhánh bỏ 1 ký tự).

#### Bao đóng Epsilon (`ε-closure`) & Hàm chuyển mở rộng
- **`ε-closure(q)`:** Tập tất cả các trạng thái có thể đi tới từ $q$ chỉ bằng **0 hoặc nhiều** cung $\varepsilon$ (luôn chứa chính $q$). Với tập trạng thái $S$: $\varepsilon\text{-closure}(S) = \bigcup_{q \in S} \varepsilon\text{-closure}(q)$.
- **Hàm chuyển mở rộng:**
  - $\hat{\delta}(q, \varepsilon) = \varepsilon\text{-closure}(q)$
  - $\delta'(q, a) = \varepsilon\text{-closure}(\delta(q, a))$ (đọc $a$ rồi theo tiếp mọi cung $\varepsilon$)
  - $\hat{\delta}(q, xa) = \delta'(\hat{\delta}(q, x), a)$

#### Thuật toán biến đổi `NFA-ε` → `DFA`
1. Tính sẵn $\varepsilon\text{-closure}(q)$ cho mọi trạng thái $q \in Q$.
2. Trạng thái bắt đầu của DFA là $A = \varepsilon\text{-closure}(q_0)$.
3. Với mỗi tập trạng thái $S$ mới phát hiện và mỗi ký tự $a \in \Sigma$:
   - Tìm tập trạng thái đi tới qua cung $a$: $T = \bigcup_{q \in S} \delta(q, a)$.
   - Lấy bao đóng epsilon: $S' = \varepsilon\text{-closure}(T)$ (nếu $T = \emptyset$ thì $S' = \emptyset$, trở thành trạng thái chết/trap state $\Phi$).
4. Lặp cho đến khi không sinh thêm tập trạng thái mới.
5. Đánh dấu chấp nhận mọi trạng thái DFA có chứa ít nhất một trạng thái thuộc $F$.

→ **Kết luận quan trọng:** $\text{DFA} \equiv \text{NFA} \equiv \text{NFA-}\varepsilon$ (cùng nhận dạng đúng một lớp là **Ngôn ngữ chính quy**).

---

### 3.5. Biểu thức chính quy & Định lý Kleene (`5 - Regular expression.pdf`)

#### Các phép toán trên Ngôn ngữ & Tính đóng
- **Nối (*Concatenation*):** $L_1 L_2 = \{ wx \mid w \in L_1, x \in L_2 \}$.
- **Lũy thừa (*Exponentiation*):** $L^0 = \{\varepsilon\}$ (lưu ý quan trọng: $\{\varepsilon\} \ne \emptyset$ và $\emptyset^0 = \{\varepsilon\}$), $L^{n+1} = L L^n$.
- **Bao đóng Kleene (*Kleene Star*):** $L^* = \bigcup_{n=0}^{\infty} L^n = \{ w \in \Sigma^* \mid \exists n \in \mathbb{N}, w \in L^n \}$.
- **Tính đóng (*Closure Properties*):** Lớp ngôn ngữ chính quy **đóng** dưới tất cả các phép toán: Phần bù ($\overline{L}$), Hợp ($\cup$), Giao ($\cap$), Nối ($L_1 L_2$), và Bao đóng Kleene ($L^*$).

#### Biểu thức chính quy (*Regular Expressions*)
- Xây dựng ngôn ngữ từ dưới lên (*bottom-up*, như ghép các khối Lego):
  - **Khối nguyên tử (*Atomic*):** $\emptyset$ (ngôn ngữ rỗng), $\varepsilon$ (chuỗi rỗng), $a \in \Sigma$ (ký tự đơn).
  - **Khối hợp thành (*Compound*):** $R_1 R_2$ (nối), $R_1 \cup R_2$ (hoặc), $R^*$ (lặp 0 hoặc nhiều lần), $(R)$ (nhóm).
- **Thứ tự ưu tiên toán tử (từ cao đến thấp):** `()` $>$ `*` $>$ nối ($R_1 R_2$) $>$ hợp ($\cup$).
- **Ký hiệu viết tắt (*Shorthand*):**
  - $R^n$: lặp đúng $n$ lần.
  - $\Sigma$: bất kỳ 1 ký tự nào thuộc bảng chữ cái.
  - $R? = R \cup \varepsilon$ (0 hoặc 1 lần).
  - $R^+ = R R^*$ (1 hoặc nhiều lần).
- **Sức mạnh cô đọng cho con người:** Một địa chỉ email đơn giản chỉ cần 1 dòng Regex `a+(.a+)*@a+(.a+)+`, trong khi DFA tương đương cần tới 9 trạng thái với hàng chục mũi tên phức tạp.

#### Định lý tương đương Kleene (`DFA ⇄ NFA ⇄ Regex`)

```mermaid
flowchart LR
    DFA["DFA"] -->|"Mọi DFA là NFA"| NFA["NFA / NFA-ε"]
    NFA -->|"Subset Construction"| DFA
    NFA -->|"State Elimination (GNFA)"| RE["Regular Expression"]
    RE -->|"Thompson's Algorithm"| NFA
```

1. **Regex → `NFA-ε` (Thuật toán Thompson — Ken Thompson):**
   - Dùng quy nạp cấu trúc để biến từng khối nguyên tử (`∅`, `ε`, `a`) thành otomat 2 trạng thái, sau đó ghép bằng cung `ε` cho các phép toán:
     - $R_1 \cup R_2$: tạo đầu/cuối mới, rẽ `ε` song song qua 2 nhánh.
     - $R_1 R_2$: nối cuối của $R_1$ tới đầu của $R_2$ bằng cung `ε`.
     - $R^*$: thêm đầu/cuối mới, nối vòng lặp `ε` ngược từ cuối về đầu và cung `ε` nhảy tắt từ đầu mới tới cuối mới (cho 0 lần lặp).
2. **NFA → Regex (Thuật toán Khử trạng thái — *State Elimination* trên GNFA):**
   - **Bước 1:** Thêm trạng thái bắt đầu mới $q_s$ (nối $\varepsilon$ vào trạng thái bắt đầu cũ) và đúng 1 trạng thái chấp nhận mới $q_f$ (mọi trạng thái chấp nhận cũ nối $\varepsilon$ vào $q_f$, rồi bỏ dấu chấp nhận cũ).
   - **Bước 2:** Chọn lặp một trạng thái trung gian $q \notin \{q_s, q_f\}$ để loại bỏ. Với mọi cặp trạng thái $(q_{\text{in}}, q_{\text{out}})$ có đường đi qua $q$:
     - Nếu $q$ có vòng khuyên $R_{\text{stay}}$, cung vào $R_{\text{in}}$, cung ra $R_{\text{out}}$ → tạo cung tắt trực tiếp từ $q_{\text{in}}$ đến $q_{\text{out}}$ mang nhãn $(R_{\text{in}})(R_{\text{stay}})^*(R_{\text{out}})$.
     - Nếu giữa $q_{\text{in}}$ và $q_{\text{out}}$ đã có sẵn cung nhãn $R_{\text{old}}$, gộp chúng thành $R_{\text{old}} \cup (R_{\text{in}})(R_{\text{stay}})^*(R_{\text{out}})$.
   - **Bước 3:** Khi chỉ còn lại duy nhất $q_s \to q_f$, nhãn trên cung nối đó chính là biểu thức chính quy tương đương.

---

### 3.6. Văn phạm phi ngữ cảnh (`6a.pdf`)

#### Động lực & Định nghĩa hình thức
- **Tại sao cần CFG?** Ngôn ngữ chính quy không thể mô tả các cấu trúc cần đếm không giới hạn hoặc lồng nhau tùy ý (ví dụ: $0^n 1^n$, chuỗi đối xứng *palindrome*, biểu thức ngoặc cân bằng, cấu trúc cú pháp ngôn ngữ lập trình).
- **Định nghĩa:** Văn phạm phi ngữ cảnh (*Context-Free Grammar*) là bộ 4 phần tử $G = (V, \Sigma, S, P)$:
  - $V$: Tập hữu hạn biến / ký hiệu không kết thúc (*variables / nonterminals*).
  - $\Sigma$: Tập hữu hạn ký hiệu kết thúc (*terminals*, $V \cap \Sigma = \emptyset$).
  - $S \in V$: Biến bắt đầu (*start variable*).
  - $P$: Tập hữu hạn luật sinh (*productions*) dạng $A \to \alpha$ với $A \in V, \alpha \in (V \cup \Sigma)^*$.
- **Dẫn xuất (*Derivation*):** Thay thế một biến bằng vế phải của luật sinh tương ứng. Nếu $S \Rightarrow^* w$ với $w \in \Sigma^*$ thì $w \in L(G)$. Ngôn ngữ sinh bởi một CFG gọi là **ngôn ngữ phi ngữ cảnh (CFL)**.

#### Kỹ thuật thiết kế CFG bằng phân rã đệ quy
| Ngôn ngữ | Luật sinh CFG | Ý tưởng thiết kế |
| :--- | :--- | :--- |
| $\{0^n 1^n \mid n \ge 0\}$ | $S \to 0S1 \mid \varepsilon$ | Ghép cặp đối xứng hai đầu |
| Palindrome độ dài chẵn trên $\{a,b\}$ | $P \to aPa \mid bPb \mid \varepsilon$ | Mở rộng đối xứng từ ngoài vào trong (độ dài lẻ thêm nhánh sinh `a` hoặc `b`) |
| Số `0` bằng số `1` | $S \to 0S1S \mid 1S0S \mid \varepsilon$ | Ghép cặp 0–1 + nối tiếp hai khối cân bằng |
| $\{0^a 1^b 0^c \mid a + c = b\}$ | $S \to TU,\; T \to 0T1 \mid \varepsilon,\; U \to 1U0 \mid \varepsilon$ | Tách thành $0^a 1^a$ nối với $1^c 0^c$ |
| Số `0` chẵn và số `1` chẵn | 4 biến `S, X, Y, Z` mô phỏng 4 trạng thái DFA | Mọi ngôn ngữ chính quy đều là CFL |

#### Kiểm chứng tính đúng đắn của CFG (*Consistency & Completeness*)
Một văn phạm $G$ chỉ được xem là khớp chính xác đặc tả ngôn ngữ $L$ khi chứng minh đủ **2 chiều** (rất giống chứng minh *Soundness* & *Completeness* trong kiểm chứng hình thức):
1. **Tính nhất quán (*Consistency / Soundness*):** Mọi chuỗi $w$ mà $G$ sinh ra đều thuộc $L$ ($L(G) \subseteq L$) — thường chứng minh bằng quy nạp theo số bước dẫn xuất.
2. **Tính đầy đủ (*Completeness*):** Mọi chuỗi $w \in L$ đều có thể được sinh bởi $G$ ($L \subseteq L(G)$) — thường chứng minh bằng phân rã cấu trúc chuỗi (ví dụ: mọi chuỗi có số `0` = số `1` bắt đầu bằng `0` luôn tách được thành $0w1x$ với $w, x$ cũng có số `0` = số `1`).
- **Phân biệt Cú pháp vs. Ngữ nghĩa:** CFG chỉ kiểm tra tính hợp lệ về *cú pháp* (ví dụ câu *"the song eats the cat"* đúng cấu trúc `S -> NP VP` nhưng vô nghĩa về ngữ nghĩa).

---

### 3.7. Phân tích cú pháp Top-Down & `LL(1)` (`Top down parsing.pdf`)

#### Vị trí trong dây chuyền biên dịch
`Source Code` $\to$ **Lexical Analysis** *(DFA / Regex)* $\to$ **Syntax Analysis / Parsing** *(CFG → Parse Tree)* $\to$ `Semantic Analysis` $\to$ `IR Gen & Opt` $\to$ `Code Gen` $\to$ `Machine Code`.

#### Phân tích cú pháp như bài toán Tìm kiếm trên Đồ thị (*Parsing as Graph Search*)
- Mỗi **đỉnh** là một dạng câu (*sentential form*), có **cạnh có hướng** $\alpha \to \beta$ nếu $\alpha \Rightarrow \beta$ trong 1 bước dẫn xuất.
- **Tiến hóa các thuật toán Top-Down Parsing:**
  1. **Naive BFS:** Mở rộng mọi biến ở mọi vị trí → bùng nổ nhánh theo hàm mũ cả thời gian lẫn bộ nhớ, sinh trùng lặp vô số đường đi dẫn tới cùng 1 cây cú pháp.
  2. **Leftmost BFS + Prefix Pruning:**
     - Chỉ mở rộng **biến ngoài cùng bên trái** (*leftmost derivation*) → mỗi cây cú pháp tương ứng duy nhất 1 đường đi.
     - **Cắt tỉa tiền tố (*Prefix Pruning*):** Nếu tiền tố terminal đã sinh ra không khớp đầu chuỗi input → loại bỏ ngay nhánh đó.
     - *Hạn chế:* Vẫn tốn thời gian và bộ nhớ hàm mũ trên các văn phạm như `A -> Aa | Ab | c`.
  3. **Leftmost DFS (*Recursive Descent with Backtracking*):**
     - Chỉ tốn **bộ nhớ tuyến tính** và rất nhanh trên nhiều văn phạm thực tế.
     - **Điểm yếu chí mạng:** Gặp **Đệ quy trái (*Left Recursion*: $A \Rightarrow^* A\omega$)** như `A -> Aa | c` sẽ rơi vào **vòng lặp vô hạn**; trường hợp xấu nhất vẫn tốn thời gian hàm mũ do quay lui.

#### Bộ phân tích dự đoán `LL(1)` (*Predictive Parsing*)
- **Ý nghĩa tên `LL(1)`:** Đọc chuỗi từ **L**eft-to-right, xây dựng **L**eftmost derivation, chỉ nhìn trước **1** token (*lookahead*) để chọn đúng 1 luật sinh mà **không cần quay lui**.
- **Đánh đổi thiết kế:** Giảm sức mạnh biểu đạt (không chấp nhận văn phạm đệ quy trái, văn phạm mơ hồ hay có tiền tố chung chưa rút gọn) để đổi lấy **tốc độ tuyến tính $O(n)$**, đơn giản (chạy bằng bảng) và phát hiện lỗi cú pháp sớm.
- **Cơ chế chạy `LL(1)` bằng Stack & Bảng `T[Nonterminal, Token]`:**
  - Nối ký tự kết thúc input `$` vào cuối chuỗi token; khởi tạo stack chứa `S$` (`S` ở đỉnh).
  - Lặp cho đến khi khớp hết `$`:
    - Nếu đỉnh stack là **terminal** `r`: thực hiện **Match** (nếu `r == t` thì pop `r` và tiến tới token kế tiếp; ngược lại báo lỗi cú pháp).
    - Nếu đỉnh stack là **nonterminal** `A`: thực hiện **Predict** (tra ô `T[A, t]`; nếu có luật `A -> ω` thì pop `A` và push các ký hiệu của `ω` theo thứ tự ngược để ký hiệu đầu nằm ở đỉnh; nếu ô trống thì báo lỗi).

#### Xây dựng bảng `LL(1)`: Tập `FIRST` và `FOLLOW`
1. **Tập `FIRST`:**
   - $\text{FIRST}(A) = \{ t \mid A \Rightarrow^* t\omega \}$ (tập các terminal có thể đứng đầu chuỗi dẫn xuất từ $A$, cộng thêm $\varepsilon$ nếu $A \Rightarrow^* \varepsilon$).
   - **Thuật toán lặp điểm bất động (*Fixed-Point Iteration / Transitive Closure*):**
     - Khởi tạo $\text{FIRST}(t) = \{t\}$ với mọi terminal $t$, và $\text{FIRST}(A) = \emptyset$.
     - Lặp lại việc duyệt mọi luật sinh $A \to X_1 X_2 \dots X_k$ để lan truyền các phần tử của $\text{FIRST}(X_i)$ (nhìn xuyên qua các $X_i$ có thể sinh $\varepsilon$ — khái niệm $\text{FIRST}^*(\omega)$) vào $\text{FIRST}(A)$, cho đến khi **một vòng lặp không làm thay đổi bất kỳ tập nào nữa** (đạt điểm bất động).
   - *Lưu ý liên môn:* Thuật toán **Fixed-Point Iteration** chính là trái tim của các bộ giải Model Checking (tính tập trạng thái đạt tới, tính ngữ nghĩa của các toán tử thời gian như `EF`, `AG`, `EU` trong CTL).
2. **Tập `FOLLOW`:**
   - $\text{FOLLOW}(A) = \{ t \mid S\$ \Rightarrow^* \alpha A t \omega \}$ (tập các terminal, bao gồm `$`, có thể xuất hiện **ngay sau** $A$ trong một dẫn xuất hợp lệ).
   - **Vai trò:** Khi tồn tại luật rỗng $A \to \varepsilon$, bộ phân tích nhìn token tiếp theo $t$: nếu $t \in \text{FOLLOW}(A)$ thì biết cần áp dụng $A \to \varepsilon$ (bỏ qua $A$) thay vì báo lỗi.
   - Văn phạm là `LL(1)` khi và chỉ khi mỗi ô `T[A, t]` chứa **nhiều nhất 1 luật sinh** (không có xung đột chọn luật).

---

### 3.8. Máy Turing & Giới hạn tính toán (`TM.pdf`)

#### Bức tranh toàn cảnh các lớp ngôn ngữ
$$\text{Regular Languages (FA/Regex)} \subsetneq \text{Context-Free Languages (CFG)} \subsetneq \text{Recognizable by Feasible Machines (TM)} \subsetneq \text{All Languages}$$
- Slide nhấn mạnh sự thật đáng kinh ngạc ("to scale"): tập hợp **tất cả các ngôn ngữ** lớn vượt trội (không đếm được), trong khi tập hợp các ngôn ngữ có thể nhận dạng bởi bất kỳ máy tính nào là vô hạn đếm được → **hầu hết các bài toán/ngôn ngữ toán học đều không thể giải bằng máy tính!**

#### Mô hình Máy Turing (Alan Turing, 1936 — *a-machine*)
- **Trực giác từ phép cộng đặt tính của con người:** Dù giấy nháp lớn vô hạn, tại mỗi bước mắt ta chỉ quan sát một cửa sổ cục bộ rất nhỏ, ghi đè một ký tự rồi dịch sang trái/phải.
- **Cấu tạo:**
  1. **Băng vô hạn (*Infinite Tape*):** Chia thành các ô, ban đầu chứa chuỗi đầu vào và xung quanh là vô hạn ô trống (`Blank`).
  2. **Đầu đọc/ghi (*Tape Head*):** Có thể đọc, ghi đè ký hiệu tại ô hiện tại và di chuyển 1 ô sang `Left` hoặc `Right`.
  3. **Bộ điều khiển hữu hạn (*Finite Control / Program*):** Trong slide CS103, TM được viết dưới dạng chương trình lệnh trực quan với **6 câu lệnh cơ bản**:
     - `Move Left` / `Move Right`
     - `Write <symbol>` (có thể ghi `Blank`)
     - `Goto <label>`
     - `Return True` / `Return False`
     - `If <symbol> <command>`
     - `If Not <symbol> <command>`

#### Các kỹ thuật thiết kế & lập trình Máy Turing điển hình
1. **Đánh dấu & Quét qua lại (*Zig-zagging / Marking*):**
   - Nhận dạng $\{a^n b^n\}$ bằng ý tưởng đệ quy ($\varepsilon \in L$, $awb \in L \iff w \in L$): xóa `a` ở đầu trái → `ZipRight` tới cuối → kiểm tra và xóa `b` ở cuối phải → `ZipLeft` quay lại đầu → lặp lại.
2. **Bẫy xóa ở giữa chuỗi & Kỹ thuật gạch chéo (*Cross-out Marker*):**
   - Khi nhận dạng $\{ w \in \{a,b\}^* \mid \#a(w) = \#b(w) \}$, nếu xóa trực tiếp ký tự ở giữa bằng `Blank`, đầu đọc sẽ không phân biệt được ô trống ở giữa chuỗi với vùng `Blank` vô tận bên ngoài!
   - **Giải pháp:** Dùng ký hiệu đánh dấu riêng (như `'x'`) để gạch bỏ từng cặp `(a, b)`, giữ nguyên ranh giới `Blank` bên ngoài (`Start`, `FoundA`/`LoopA`, `FoundB`/`LoopB`, `GoHome`), và xử lý trường hợp mất cân bằng (`If Blank Return False`).
3. **Tư duy hợp thành / Chương trình con (*Composition*):**
   - Có thể giải bài toán phức tạp bằng cách nối tiếp các TM con: ví dụ *sắp xếp toàn bộ `a` về trước `b`* rồi chuyển tiếp sang TM nhận dạng $a^n b^n$; hoặc nhận dạng số Fibonacci hệ thập phân bằng cách chuyển thập phân → hệ nhất phân (*unary*) rồi chạy TM kiểm tra Fibonacci nhất phân.
4. **Cầu nối sang Khả tính & Khả quyết (*Next Time*):**
   - **Luận đề Church–Turing:** Mọi tính toán thực hiện được bằng thuật toán đều có thể mô phỏng bởi Máy Turing.
   - **Decidability vs. Recognizability:** Một TM *nhận dạng* có thể chạy mãi không dừng với đầu vào sai; một TM *quyết định* (*decider*) luôn phải dừng và trả lời `True`/`False`. Đây chính là ranh giới sống còn quyết định bài toán kiểm chứng nào tự động hóa triệt để được.

---

### 3.9. Phụ lục: Tệp lạc môn & So sánh Unit Testing với Model Checking

Tệp [Session 10 - Unit Test in Web API applications.pdf](file:///d:/CTU_SubjectFile/CT287/Session%2010%20-%20Unit%20Test%20in%20Web%20API%20applications.pdf) là bài thực hành của môn **Application Development with .NET** (Pair Programming, Ping-Pong TDD, viết Unit Test bằng **xUnit** `[Fact]`/`[Theory]`/`[InlineData]` và giả lập dependency bằng **Moq** `Mock<IStaffRepository>` cho dự án `StaffsAPI`).

Dù lạc môn, bảng so sánh sau giúp người học CT287 thấy rõ vị trí của **Model Checking** trong bức tranh Đảm bảo chất lượng phần mềm (*Software Verification & Validation*):

| Tiêu chí | Unit Testing (xUnit / Moq) | Model Checking (CT287) |
| :--- | :--- | :--- |
| **Đối tượng kiểm tra** | Mã nguồn cụ thể (method, controller, service) | Mô hình hình thức trừu tượng (FA, Kripke, hệ chuyển trạng thái) |
| **Phạm vi kiểm tra** | Các ca kiểm thử (*test cases*) hữu hạn do lập trình viên chọn | **Vét cạn toàn bộ không gian trạng thái** và mọi kịch bản chuyển tiếp |
| **Khả năng chứng minh** | Chỉ chứng minh **có lỗi**, không chứng minh được là không còn lỗi (Dijkstra) | Chứng minh toán học hệ thống thỏa tính chất, hoặc xuất **phản ví dụ (*Counterexample*)** chính xác |
| **Thời điểm mạnh nhất** | Kiểm tra logic nghiệp vụ & hồi quy trong quá trình viết code | Phát hiện lỗi thiết kế, deadlock, race condition, sai luồng trạng thái ngay từ giai đoạn mô hình hóa |

---

## 4. Người học vận dụng được gì sau khi học hết môn học?

Học xong nền tảng CT287 (từ *Sets & Proofs* đến *FA, Regex, CFG, LL(1), Turing Machines*), một sinh viên Kỹ thuật phần mềm không chỉ học "toán lý thuyết" mà sở hữu **6 năng lực thực chiến** có giá trị lâu dài:

### 4.1. Thiết kế hệ thống theo máy trạng thái chặt chẽ (*State-Machine Engineering*)
- Biết mô hình hóa quy trình nghiệp vụ phức tạp (đơn hàng, thanh toán, xác thực đa bước, trạng thái UI trong React/XState, giao thức mạng, thiết bị IoT/nhúng) thành **DFA/NFA** rõ ràng.
- Nhờ tư duy *"mỗi trạng thái đại diện cho phần thông tin tối thiểu cần nhớ"* và *"mọi cặp (trạng thái, sự kiện) trong DFA phải xác định đầy đủ"*, lập trình viên **loại bỏ triệt để các trạng thái bất hợp lệ (impossible states)** và các edge-case bị bỏ quên so với cách viết `if/else` + hàng loạt biến cờ `boolean` rời rạc.

### 4.2. Tư duy kiểm chứng hình thức & Đảm bảo chất lượng phần mềm ở mức thiết kế
- Biết vận dụng **tư duy phản ví dụ (*Counterexample*)**, **tính nhất quán (*Soundness*)** và **tính đầy đủ (*Completeness*)** khi thẩm định đặc tả yêu cầu (nối tiếp trực tiếp môn tiên quyết CT241) hoặc khi thiết kế test case biên.
- Có đầy đủ nền tảng toán học để tiếp cận ngay các công cụ kiểm chứng công nghiệp hiện đại như **TLA+** (Amazon AWS dùng để kiểm chứng hệ thống phân tán), **SPIN**, **NuSMV**, **UPPAAL** hay **Alloy** — nơi mọi hệ thống đều là đồ thị trạng thái và thuật toán kiểm tra đều dựa trên duyệt đồ thị + tìm điểm bất động.

### 4.3. Làm chủ Biểu thức chính quy (*Regex*) ở mức hiểu sâu bản chất
- Thay vì "copy-paste Regex và cầu nguyện", người học hiểu bản chất bên dưới của các Regex engine (NFA backtracking vs. DFA tuyến tính — định lý Kleene & Thompson).
- Nhờ đó biết cách viết Regex sạch, chính xác cho validation, log parsing, data cleaning, và đặc biệt **tránh được lỗ hổng bảo mật ReDoS (*Regular Expression Denial of Service*)** gây treo CPU do NFA backtracking theo hàm mũ.

### 4.4. Tự xây dựng Parser, Ngôn ngữ miền riêng (*DSL*) & Hiểu công cụ tĩnh (*Static Analysis*)
- Nắm vững cách thiết kế **CFG** không đệ quy trái, tính `FIRST`/`FOLLOW` và cài đặt bộ phân tích cú pháp **Recursive Descent / `LL(1)`** cho các bài toán thực tế: trình phân tích file cấu hình, ngôn ngữ truy vấn/lọc dữ liệu (như bộ lọc tìm kiếm kiểu Jira/GitHub), biểu thức công thức, trình biên dịch nhỏ.
- Hiểu rõ cơ chế hoạt động bên trong của trình biên dịch, linter (ESLint/SonarQube), formatter và các công cụ phân tích mã nguồn tĩnh (vốn dùng AST từ Parser + thuật toán **Fixed-Point Iteration** cho phân tích luồng dữ liệu).

### 4.5. Nâng cao tư duy giải thuật tìm kiếm không gian trạng thái
- Thành thạo cách chuyển đổi bài toán hệ thống thành **bài toán tìm kiếm trên đồ thị** (BFS theo tầng, DFS quay lui, cắt tỉa nhánh *pruning*, khử trạng thái trùng lặp, tính bao đóng/điểm bất động).
- Đây là cùng một họ kỹ thuật xuất hiện trong AI search, định tuyến, kiểm tra phụ thuộc (*dependency resolution*), và kiểm chứng tự động.

### 4.6. Nhận diện đúng giới hạn tính toán & Chọn đúng công cụ (*Engineering Trade-offs*)
- Biết **phân loại bài toán theo phân cấp ngôn ngữ** để không dùng sai công cụ:
  - Dạng mẫu phẳng, bộ nhớ hữu hạn (email, token, số điện thoại, log đơn giản) → **Regex / DFA** ($O(n)$).
  - Dạng lồng nhau, đệ quy (HTML, JSON, XML, biểu thức toán học, cú pháp code) → **CFG / Parser** (*không cố dùng Regex thuần để parse HTML/JSON lồng nhau*).
  - Bài toán đánh đổi tốc độ vs. độ linh hoạt → biết khi nào thu hẹp đặc tả (như `LL(1)`) để đạt hiệu năng tuyến tính.
- Hiểu giới hạn của **Máy Turing & tính bất khả quyết (*Undecidability*)**: biết tại sao không thể viết một công cụ "phát hiện 100% mọi bug hay mọi vòng lặp vô hạn cho mọi chương trình bất kỳ" — từ đó biết cách thiết kế mô hình trừu tượng có kiểm soát khi kiểm chứng phần mềm.
