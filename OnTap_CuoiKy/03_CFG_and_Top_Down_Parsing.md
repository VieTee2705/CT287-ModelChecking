# Chương 3: Văn phạm Phi ngữ cảnh (CFG) & Bộ phân tích cú pháp Top-Down (LL(1) Parser)

> **Nguồn bài giảng:**
> - [6a.pdf](file:///d:/CTU_SubjectFile/CT287/6a.pdf) (Goddard – Context-Free Grammars, 20 trang)
> - [Top down parsing.pdf](file:///d:/CTU_SubjectFile/CT287/Top%20down%20parsing.pdf) (Stanford CS143 – Keith Schwarz, 359 trang / 57 slide nội dung)
> - Tham khảo mở rộng trong môn học: [SDD.md](file:///d:/CTU_SubjectFile/CT287/SDD.md) (khử đệ quy trái, rút nhân tử trái, thuật toán `FOLLOW` đầy đủ & kiểm tra xung đột `LL(1)`)
>
> **Mục tiêu ôn thi tự luận:** Thiết kế CFG từ ngôn ngữ, viết dẫn xuất (đặc biệt Leftmost Derivation), vẽ cây cú pháp (*Parse Tree*), chứng minh tính nhất quán & đầy đủ (*Consistency & Completeness*), khử đệ quy trái / rút nhân tử trái, tính bảng tập `FIRST` & `FOLLOW`, lập bảng phân tích `LL(1)` và mô phỏng vết ngăn xếp (*Stack Trace*).

---

## Phần A: Văn phạm Phi ngữ cảnh (Context-Free Grammar – CFG)

### 1. Động lực & Định nghĩa hình thức (Slide 2–7, `6a.pdf`)
- **Tại sao cần CFG?** Otomat hữu hạn / Regex có bộ nhớ hữu hạn nên **không thể đếm vô hạn** hoặc mô tả cấu trúc lồng nhau tùy ý (ví dụ: $\{0^n 1^n \mid n \ge 0\}$, chuỗi đối xứng *palindrome*, dấu ngoặc cân bằng, biểu thức toán học, câu lệnh `if-else` lồng nhau).
- **Định nghĩa hình thức:** Một văn phạm phi ngữ cảnh (CFG) là bộ 4 phần tử $G = (V, \Sigma, S, P)$:
  1. $V$: Tập hữu hạn các **biến / ký hiệu không kết thúc** (*variables / nonterminals*, thường viết chữ IN HOA: $S, A, B, E, T, \dots$).
  2. $\Sigma$: Tập hữu hạn các **ký hiệu kết thúc** (*terminals*, từ bảng chữ cái, thường viết thường hoặc ký hiệu toán học; $V \cap \Sigma = \emptyset$).
  3. $S \in V$: **Biến bắt đầu** (*start variable*).
  4. $P$: Tập hữu hạn các **luật sinh** (*productions / rules*), mỗi luật có dạng $A \to \alpha$ với $A \in V$ và $\alpha \in (V \cup \Sigma)^*$.
     - Viết gọn nhiều luật cùng vế trái bằng dấu `|` (nghĩa là *hoặc*): $S \to 0S1 \mid \varepsilon$.

### 2. Dẫn xuất (*Derivation*), Cây cú pháp (*Parse Tree*) & Nhập nhằng (*Ambiguity*)
- **Một bước dẫn xuất ($\Rightarrow$):** Nếu có luật $A \to \gamma$, ta thay $A$ trong chuỗi $\alpha A \beta$ bằng $\gamma$: $\alpha A \beta \Rightarrow \alpha \gamma \beta$.
- **Dẫn xuất 0 hoặc nhiều bước ($\Rightarrow^*$):** Chuỗi $w \in \Sigma^*$ được sinh bởi $G$ nếu $S \Rightarrow^* w$. Ngôn ngữ của văn phạm là:
  $$L(G) = \{w \in \Sigma^* \mid S \Rightarrow^* w\}$$
- **Dẫn xuất trái nhất (*Leftmost Derivation*):** Ở **mỗi bước**, luôn thay thế **biến ngoài cùng bên trái**. (Tương tự, *Rightmost Derivation* luôn thay biến ngoài cùng bên phải.)
- **Cây cú pháp (*Parse Tree / Derivation Tree*):**
  - Gốc là biến bắt đầu $S$.
  - Mỗi nút trong là một biến $A \in V$; nếu áp dụng luật $A \to X_1 X_2 \dots X_k$ thì các nút con từ trái sang phải của $A$ lần lượt là $X_1, X_2, \dots, X_k$.
  - Các nút lá là terminal (hoặc $\varepsilon$). Đọc các lá từ trái sang phải thu được chuỗi $w$ (gọi là *yield*).
- **Văn phạm nhập nhằng (*Ambiguous Grammar*):** Văn phạm $G$ là nhập nhằng nếu tồn tại **ít nhất một** chuỗi $w \in L(G)$ có **từ 2 cây cú pháp khác nhau trở lên** (tương đương: có $\ge 2$ dẫn xuất trái nhất khác nhau).
  - *Ví dụ kinh điển:* $E \to E + E \mid E * E \mid \text{id}$ là nhập nhằng với chuỗi `id + id * id` (có 2 cây ứng với `(id + id) * id` và `id + (id * id)`).
- **Cú pháp vs. Ngữ nghĩa (Slide 17, `6a.pdf`):** CFG chỉ đảm bảo câu đúng cấu trúc **cú pháp** (*legal syntax*), không kiểm tra ý nghĩa (*semantics*) — ví dụ văn phạm tiếng Anh đơn giản sinh được *"the canary sings the song"* nhưng cũng sinh *"the song eats the cat"*.

### 3. Bảng tổng hợp các mẫu thiết kế CFG trong Slide (`6a.pdf`)

| Ngôn ngữ cần thiết kế | Văn phạm CFG | Tư duy phân rã đệ quy (*Recursive Decomposition*) |
| :--- | :--- | :--- |
| $\{0^n 1^n \mid n \ge 0\}$ | $S \to 0S1 \mid \varepsilon$ | Ghép từng cặp `0` đầu – `1` cuối |
| Palindrome độ dài **chẵn** trên $\{a,b\}$ | $P \to aPa \mid bPb \mid \varepsilon$ | Bóc 2 ký tự giống nhau ở 2 đầu |
| **Mọi** Palindrome trên $\{a,b\}$ (chẵn & lẻ) | $P \to aPa \mid bPb \mid a \mid b \mid \varepsilon$ | Bổ sung trường hợp cơ sở độ dài 1 (`a`, `b`) |
| Chuỗi nhị phân có **số `0` chẵn** (Cách 1) | $S \to 1S \mid 0A0S \mid \varepsilon;\quad A \to 1A \mid \varepsilon$ | Nếu gặp `1` giữ nguyên; gặp `0` phải đi tới `0` kế tiếp (ở giữa toàn `1`) |
| Chuỗi nhị phân có **số `0` chẵn** (Cách 2 – mô phỏng DFA) | $S \to 1S \mid 0T \mid \varepsilon;\quad T \to 1T \mid 0S$ | $S$: chẵn `0`, $T$: lẻ `0` (chuyển thẳng từ DFA 2 trạng thái!) |
| Ngôn ngữ của RE `00*11*` ($0^i 1^j, i,j \ge 1$) | $S \to CD;\; C \to 0C \mid 0;\; D \to 1D \mid 1$ | Nối 2 ngôn ngữ con (ít nhất một `0` nối ít nhất một `1`) |
| **Phần bù** của RE `00*11*` *(Slide 13)* | $S \to A \mid B \mid C;\; A \to D10D;\; D \to 0D \mid 1D \mid \varepsilon;\; B \to 0B \mid 0;\; C \to 1C \mid 1$ | Mẹo: *"CFG không làm phép AND nhưng làm phép OR tốt"*: không thuộc $0^+1^+$ $\iff$ chứa `10` HOẶC toàn `0` HOẶC toàn `1` *(lưu ý: để chứa cả $\varepsilon$, thêm $\mid \varepsilon$ vào $S$ hoặc $B$!)* |
| **Số `0` bằng số `1`** *(Slide 15)* | $S \to 0S1S \mid 1S0S \mid \varepsilon$ | Nếu bắt đầu bằng `0` thì ghép cặp với `1` đầu tiên cân bằng, phần giữa và phần sau đều cân bằng |
| Số `0` chẵn **VÀ** số `1` chẵn *(Practice 1, Slide 18–19)* | $S \to 0X \mid 1Y \mid \varepsilon$<br>$X \to 0S \mid 1Z$ *(lẻ 0, chẵn 1)*<br>$Y \to 1S \mid 0Z$ *(chẵn 0, lẻ 1)*<br>$Z \to 0Y \mid 1X$ *(lẻ 0, lẻ 1)* | Mô phỏng DFA 4 trạng thái (quy tắc chuyển DFA $\to$ CFG: cung $q_i \xrightarrow{a} q_j$ thành $Q_i \to a Q_j$; trạng thái chấp nhận $q_f$ thêm $Q_f \to \varepsilon$) |
| $\{0^a 1^b 0^c \mid a + c = b\}$ *(Practice 2, Slide 18–19)* | $S \to TU;\; T \to 0T1 \mid \varepsilon;\; U \to 1U0 \mid \varepsilon$ | Tách $1^b = 1^a 1^c \implies 0^a 1^a \cdot 1^c 0^c$ |

### 4. Chứng minh tính đúng đắn của CFG: Tính nhất quán & Tính đầy đủ (Slide 14–16, `6a.pdf`)

Khi đề tự luận hỏi *"Chứng minh văn phạm $G$ sinh đúng ngôn ngữ $L$"* ($L(G) = L$), bắt buộc chứng minh **đủ 2 chiều**:
1. **Tính nhất quán (*Consistency / Soundness* — $L(G) \subseteq L$):** Mọi chuỗi $w$ mà $G$ sinh ra đều thỏa mãn mô tả của $L$.
   - *Kỹ thuật:* Quy nạp theo số bước dẫn xuất (hoặc theo cấu trúc luật sinh).
2. **Tính đầy đủ (*Completeness* — $L \subseteq L(G)$):** Mọi chuỗi $w \in L$ đều có thể được dẫn xuất từ $S$.
   - *Kỹ thuật:* Quy nạp mạnh theo độ dài chuỗi $|w|$ bằng cách phân rã chuỗi $w$ thành các chuỗi con ngắn hơn cũng thuộc $L$.

#### Bài mẫu tự luận (Slide 15–16, `6a.pdf`): Chứng minh $S \to 0S1S \mid 1S0S \mid \varepsilon$ sinh đúng ngôn ngữ $L = \{w \in \{0,1\}^* \mid \#_0(w) = \#_1(w)\}$
- **Chiều 1 — Tính nhất quán ($L(G) \subseteq L$):**
  - Chứng minh bằng quy nạp theo số bước dẫn xuất $n \ge 1$ rằng mọi dạng câu dẫn xuất từ $S$ đều có số `0` bằng số `1`:
    - *Cơ sở ($n = 1$):* Từ $S$ áp dụng 1 luật chỉ thu được `0S1S` (một `0`, một `1`), `1S0S` (một `1`, một `0`), hoặc $\varepsilon$ (không `0`, không `1`) $\implies$ đều có $\#_0 = \#_1$.
    - *Quy nạp:* Giả sử sau $k$ bước dạng câu có $\#_0 = \#_1$. Ở bước $k+1$, thay một biến $S$ bằng `0S1S` (cộng thêm một `0` và một `1`), `1S0S` (cộng thêm một `1` và một `0`), hoặc $\varepsilon$ (cộng $0$) $\implies$ hiệu $\#_0 - \#_1$ không đổi, vẫn bằng $0$.
    - Do đó mọi chuỗi terminal sinh ra đều có $\#_0(w) = \#_1(w)$.
- **Chiều 2 — Tính đầy đủ ($L \subseteq L(G)$):**
  - Chứng minh bằng quy nạp mạnh theo độ dài $|u|$ của chuỗi $u \in L$:
    - *Cơ sở ($|u| = 0$):* $u = \varepsilon$, dẫn xuất ngay bằng $S \Rightarrow \varepsilon$.
    - *Giả thiết quy nạp:* Giả sử mọi chuỗi $v \in L$ có độ dài $|v| < |u|$ đều sinh được bởi $S$.
    - *Bước quy nạp ($|u| > 0$):* Không mất tính tổng quát, giả sử $u$ bắt đầu bằng `0` (trường hợp bắt đầu bằng `1` hoàn toàn đối xứng).
      - Duyệt $u$ từ trái sang phải, tính hiệu $d(i) = \#_0(\text{tiền tố } i) - \#_1(\text{tiền tố } i)$. Tại vị trí $1$, $d(1) = +1$; tại cuối chuỗi, $d(|u|) = 0$.
      - Vì mỗi ký tự chỉ thay đổi $d$ đi $\pm 1$, tồn tại vị trí **đầu tiên** $m \ge 2$ sao cho $d(m) = 0$. Ký tự tại vị trí $m$ **bắt buộc phải là `1`** (vì $d(m-1) = +1$ giảm xuống $d(m) = 0$).
      - Do đó ta tách được $u = 0 w 1 x$, trong đó:
        - $w$ là phần nằm giữa `0` đầu tiên và `1` tại vị trí $m \implies \#_0(w) = \#_1(w)$ (tức $w \in L$) và $|w| < |u|$.
        - $x$ là phần còn lại sau vị trí $m \implies \#_0(x) = \#_1(x)$ (tức $x \in L$) và $|x| < |u|$.
      - *(Minh họa Slide 16: `00101101` tách thành `0` + `[0101]` ($w$) + `1` + `[01]` ($x$).)*
      - Theo giả thiết quy nạp, $S \Rightarrow^* w$ và $S \Rightarrow^* x$. Vậy $S \Rightarrow 0S1S \Rightarrow^* 0w1x = u$. $\square$

---

## Phần B: Phân tích cú pháp Top-Down & Bộ phân tích dự đoán LL(1)

### 5. Vị trí trong Trình biên dịch & Phân tích cú pháp như Tìm kiếm Đồ thị (`Top down parsing.pdf`, p. 3–124)

- **Dây chuyền biên dịch (*Compiler Pipeline*):**
  `Source Code` $\to$ `Lexical Analysis` *(Regex/DFA)* $\to$ **`Syntax Analysis / Parsing`** *(CFG $\to$ Parse Tree)* $\to$ `Semantic Analysis` $\to$ `IR Gen & Opt` $\to$ `Code Gen & Opt` $\to$ `Machine Code`.
- **Top-Down vs. Bottom-Up Parsing:**
  - **Top-Down:** Xuất phát từ biến bắt đầu $S$, đoán và áp dụng luật sinh đi xuống cho tới khi tạo ra chuỗi token đầu vào.
  - **Bottom-Up:** Xuất phát từ chuỗi token đầu vào, thu gọn ngược theo vế phải luật sinh để quay về $S$.
- **Mô hình hóa Top-Down Parsing thành Tìm kiếm trên Đồ thị:**
  - **Đỉnh (*Node*):** Một dạng câu (*sentential form*).
  - **Cạnh có hướng:** $\alpha \to \beta$ nếu $\alpha \Rightarrow \beta$ trong đúng 1 bước dẫn xuất.
- **Tiến hóa các thuật toán tìm kiếm (Câu hỏi lý thuyết rất hay ra thi!):**

| Thuật toán | Cơ chế chính | Ưu điểm | Nhược điểm chí mạng |
| :--- | :--- | :--- | :--- |
| **Naïve BFS** | Mở rộng *mọi* biến ở *mọi* vị trí theo chiều rộng | Luôn tìm được cây cú pháp nếu có | Bùng nổ hệ số nhánh, trùng lặp đường đi, sinh vô số dạng câu vô ích |
| **Leftmost BFS + Prefix Pruning** | Chỉ mở rộng biến **trái nhất** (*leftmost derivation*) + **cắt tỉa tiền tố** (*nếu tiền tố terminal $\alpha$ không khớp đầu chuỗi đích $\gamma$ thì bỏ nhánh*) | Giảm mạnh hệ số nhánh; hoạt động trên mọi CFG | Vẫn tốn **thời gian hàm mũ** và **bộ nhớ hàm mũ** (vd: $A \to Aa \mid Ab \mid c$ với input `caaaaaaaaaa`, $2^k$ đỉnh ở độ sâu $k$!) |
| **Leftmost DFS** (*Recursive Descent with Backtracking*) | Duyệt sâu theo dẫn xuất trái nhất, sai thì quay lui | **Bộ nhớ tuyến tính** $O(n)$, dễ cài bằng hàm đệ quy | **Vòng lặp vô hạn** khi gặp **Đệ quy trái (*Left Recursion*)** (vd: $A \to Aa \mid c$ chạy mãi $A \Rightarrow Aa \Rightarrow Aaa \dots$); thời gian xấu nhất vẫn hàm mũ |
| **LL(1) Predictive Parsing** | Đọc **L**eft-to-right, dẫn xuất **L**eftmost, nhìn trước **1** token (*lookahead*) tra bảng $T[A, t]$, **không quay lui** | **Thời gian tuyến tính $O(n)$**, chạy bằng bảng đơn giản, phát hiện lỗi sớm | **Đánh đổi (*Trade-off*):** Thu hẹp lớp văn phạm chấp nhận (cấm đệ quy trái, cấm nhập nhằng, cấm tiền tố chung chưa rút gọn) |

---

### 6. Tiền xử lý Văn phạm để đưa về dạng LL(1)

> **Lưu ý:** Slide `Top down parsing.pdf` định nghĩa đệ quy trái (p. 123: $A \Rightarrow^+ A\omega$) và ghi chú *"eliminate left recursion"*, còn phần biến đổi văn phạm chi tiết được dùng trực tiếp trong tài liệu thiết kế của môn (`SDD.md`). Đây là **kỹ năng cực kỳ quan trọng** cho bài tập tự luận biến đổi CFG thành LL(1)!

#### 6.1. Khử đệ quy trái trực tiếp (*Eliminating Immediate Left Recursion*)
- **Dạng lỗi:**
  $$A \to A\alpha_1 \mid A\alpha_2 \mid \dots \mid A\alpha_m \mid \beta_1 \mid \beta_2 \mid \dots \mid \beta_n$$
  (trong đó các $\beta_j$ **không** bắt đầu bằng $A$).
- **Công thức chuyển đổi chuẩn (thêm biến mới $A'$):**
  $$\begin{aligned}
  A &\to \beta_1 A' \mid \beta_2 A' \mid \dots \mid \beta_n A' \\
  A' &\to \alpha_1 A' \mid \alpha_2 A' \mid \dots \mid \alpha_m A' \mid \varepsilon
  \end{aligned}$$
- **Ví dụ áp dụng (văn phạm biểu thức số học):**
  - Ban đầu (đệ quy trái):
    $$E \to E + T \mid E - T \mid T$$
    $$T \to T * F \mid T / F \mid F$$
    $$F \to (E) \mid \text{id}$$
  - Sau khi khử đệ quy trái:
    $$\begin{aligned}
    E &\to T E' \\
    E' &\to + T E' \mid - T E' \mid \varepsilon \\
    T &\to F T' \\
    T' &\to * F T' \mid / F T' \mid \varepsilon \\
    F &\to (E) \mid \text{id}
    \end{aligned}$$

*(Nếu gặp **đệ quy trái gián tiếp** kiểu $A \to B\alpha,\; B \to A\beta$, ta thay thế $B$ vào $A$ thành $A \to A\beta\alpha$ rồi khử đệ quy trái trực tiếp.)*

#### 6.2. Rút nhân tử trái (*Left Factoring*)
- **Khi nào cần?** Khi hai luật sinh của cùng biến $A$ có **cùng tiền tố chung $\alpha \ne \varepsilon$**, làm bộ phân tích nhìn trước 1 token không biết chọn luật nào (gây xung đột `FIRST/FIRST`):
  $$A \to \alpha \beta_1 \mid \alpha \beta_2 \mid \dots \mid \alpha \beta_k \mid \gamma$$
- **Công thức chuyển đổi chuẩn:**
  $$\begin{aligned}
  A &\to \alpha A' \mid \gamma \\
  A' &\to \beta_1 \mid \beta_2 \mid \dots \mid \beta_k
  \end{aligned}$$
- **Ví dụ 1 (từ CalcCheck `SDD.md`):** $P \to A \text{\textasciicircum} U \mid A \implies P \to A P',\; P' \to \text{\textasciicircum} U \mid \varepsilon$.
- **Ví dụ 2 (`if-then-else`):**
  - $S \to \text{if } E \text{ then } S \mid \text{if } E \text{ then } S \text{ else } S$
  - Rút nhân tử trái: $S \to \text{if } E \text{ then } S S',\; S' \to \text{else } S \mid \varepsilon$.

---

### 7. Tập `FIRST`, Tập `FOLLOW` & Thuật toán Xây dựng Bảng `LL(1)`

#### 7.1. Định nghĩa & Thuật toán tính `FIRST` (Fixed-Point Iteration – Slide 234–235, 302–304)
- **Định nghĩa:**
  $$\text{FIRST}(A) = \{t \in \Sigma \mid A \Rightarrow^* t\omega\} \;\cup\; (\{\varepsilon\} \text{ nếu } A \Rightarrow^* \varepsilon)$$
- **Định nghĩa mở rộng $\text{FIRST}^*(\alpha)$ cho một chuỗi ký hiệu $\alpha = X_1 X_2 \dots X_k$:**
  - $\text{FIRST}^*(\varepsilon) = \{\varepsilon\}$.
  - $\text{FIRST}^*(t\omega) = \{t\}$ (nếu ký hiệu đầu là terminal $t$).
  - Nếu ký hiệu đầu là biến $A$:
    - Nếu $\varepsilon \notin \text{FIRST}(A)$: $\text{FIRST}^*(A\omega) = \text{FIRST}(A)$.
    - Nếu $\varepsilon \in \text{FIRST}(A)$ ("nhìn xuyên qua" biến nullable $A$): $\text{FIRST}^*(A\omega) = (\text{FIRST}(A) - \{\varepsilon\}) \cup \text{FIRST}^*(\omega)$.
- **Thuật toán lặp điểm bất động (*Fixed-Point Iteration*) tính `FIRST`:**
  1. Khởi tạo $\text{FIRST}(t) = \{t\}$ với mọi terminal $t$, và $\text{FIRST}(A) = \emptyset$ với mọi biến $A$.
  2. Lặp lại cho đến khi **một lượt duyệt không thêm được phần tử mới nào** (đạt điểm bất động):
     - Với mọi luật sinh $A \to \alpha$: cập nhật $\text{FIRST}(A) = \text{FIRST}(A) \cup \text{FIRST}^*(\alpha)$.
     *(Cụ thể: duyệt từng ký hiệu $X_1, X_2, \dots, X_k$ của $\alpha$: thêm $\text{FIRST}(X_i) - \{\varepsilon\}$ vào $\text{FIRST}(A)$; nếu $\varepsilon \notin \text{FIRST}(X_i)$ thì dừng duyệt luật này; nếu TẤT CẢ $X_1 \dots X_k$ đều có $\varepsilon \in \text{FIRST}(X_i)$ — hoặc luật là $A \to \varepsilon$ — thì thêm $\varepsilon$ vào $\text{FIRST}(A)$.)*

#### 7.2. Định nghĩa & Thuật toán tính `FOLLOW` (Slide 359 + thuật toán chuẩn `SDD.md`)
- **Định nghĩa:**
  $$\text{FOLLOW}(A) = \{t \in \Sigma \cup \{\$\} \mid S\$ \Rightarrow^* \alpha A t \omega\}$$
  *(Tập các terminal — bao gồm ký hiệu kết thúc input `$` — có thể đứng **ngay sau** biến $A$ trong một dẫn xuất hợp lệ.)*
- **Lưu ý cực quan trọng:** $\varepsilon$ **KHÔNG BAO GIỜ** nằm trong $\text{FOLLOW}(A)$!
- **Thuật toán lặp điểm bất động tính `FOLLOW` (3 quy tắc vàng):**
  1. **Quy tắc 1 (Biến bắt đầu):** Đặt **`$` $\in \text{FOLLOW}(S)$** (với $S$ là biến bắt đầu). Khởi tạo các biến khác là $\emptyset$.
  2. **Lặp** cho đến khi không còn thay đổi nào, duyệt mọi luật sinh $A \to \alpha B \beta$ (xét từng biến $B$ xuất hiện ở **vế phải**):
     - **Quy tắc 2 (Nhìn phần đuôi $\beta$):** Thêm toàn bộ **$\text{FIRST}^*(\beta) - \{\varepsilon\}$** vào $\text{FOLLOW}(B)$.
     - **Quy tắc 3 (Đuôi rỗng hoặc nullable):** Nếu $\beta = \varepsilon$ (tức $B$ đứng cuối vế phải: $A \to \alpha B$) **HOẶC** $\varepsilon \in \text{FIRST}^*(\beta)$ (tức $\beta \Rightarrow^* \varepsilon$), thì thêm toàn bộ **$\text{FOLLOW}(A)$** vào $\text{FOLLOW}(B)$.

#### 7.3. Quy tắc xây dựng Bảng `LL(1)` $T[A, t]$ & Điều kiện `LL(1)`
Với **mỗi** luật sinh $A \to \alpha$ trong văn phạm:
1. Với mỗi terminal $t \in \text{FIRST}^*(\alpha)$ (với $t \ne \varepsilon$): đặt luật $A \to \alpha$ vào ô **$T[A, t]$**.
2. Nếu **$\varepsilon \in \text{FIRST}^*(\alpha)$** (tức $\alpha = \varepsilon$ hoặc $\alpha \Rightarrow^* \varepsilon$): với mỗi ký hiệu $b \in \text{FOLLOW}(A)$ (kể cả **`$`**!), đặt luật $A \to \alpha$ vào ô **$T[A, b]$**.
3. Các ô không được điền là **ô trống (Error)**.

- **Kiểm tra văn phạm có phải `LL(1)` hay không:**
  - Văn phạm là **`LL(1)`** $\iff$ **mỗi ô $T[A, t]$ chứa nhiều nhất 1 luật sinh** (không có xung đột).
  - Hai dạng xung đột:
    - **Xung đột `FIRST / FIRST`:** $A \to \alpha \mid \beta$ có $\text{FIRST}^*(\alpha) \cap \text{FIRST}^*(\beta) \ne \emptyset$.
    - **Xung đột `FIRST / FOLLOW`:** $A \to \alpha \mid \beta$ với $\varepsilon \in \text{FIRST}^*(\beta)$ và $\text{FIRST}^*(\alpha) \cap \text{FOLLOW}(A) \ne \emptyset$.

#### 7.4. Thuật toán chạy Bộ phân tích `LL(1)` bằng Stack (Slide 214)
- **Đầu vào:** Chuỗi token $\omega$ gắn thêm `$` ở cuối; ngăn xếp khởi tạo là `S $` (đỉnh stack nằm **bên trái**).
- **Vòng lặp** cho đến khi stack rỗng (hoặc gặp `$` khớp `$`): gọi $X$ là đỉnh stack, $t$ là token đầu chuỗi input còn lại:
  - **Trường hợp 1 ($X$ là terminal hoặc `$`):**
    - Nếu $X = t$: **Match** — pop $X$ khỏi stack, dịch sang token kế tiếp của input. (Nếu $X = t = \$$ $\implies$ **ACCEPT**!)
    - Nếu $X \ne t$: **Báo lỗi cú pháp** (*Terminal mismatch*, Slide 197–203).
  - **Trường hợp 2 ($X$ là biến $A \in V$):**
    - Tra bảng ô $T[A, t]$:
      - Nếu ô trống: **Báo lỗi cú pháp** (*Blank table entry*, Slide 204–213).
      - Nếu $T[A, t] = (A \to Y_1 Y_2 \dots Y_k)$: **Predict** — pop $A$, push $Y_k, \dots, Y_2, Y_1$ vào stack để $Y_1$ nằm ở đỉnh (nếu $A \to \varepsilon$ thì chỉ pop $A$, không push gì).

---

## 8. Bài tập Tự luận Mẫu & Lời giải Chi tiết (Trọn quy trình LL(1))

### Bài 1 (Bài kinh điển thi cuối kỳ): Tính `FIRST`, `FOLLOW`, lập bảng `LL(1)` và chạy Stack Trace cho văn phạm biểu thức số học

**Đề bài:** Cho văn phạm sau (đã khử đệ quy trái):
$$\begin{aligned}
E &\to T E' \\
E' &\to + T E' \mid \varepsilon \\
T &\to F T' \\
T' &\to * F T' \mid \varepsilon \\
F &\to (E) \mid \text{id}
\end{aligned}$$
a) Tính tập `FIRST` và `FOLLOW` của mọi biến.  
b) Xây dựng bảng phân tích `LL(1)`. Văn phạm có phải là `LL(1)` không?  
c) Mô phỏng quá trình phân tích chuỗi `id + id * id`.

**Lời giải mẫu:**

#### a) Tính `FIRST` và `FOLLOW`

**Tính `FIRST` (lặp đến điểm bất động):**
- `FIRST(F)` $= \{\text{`(`, `id`}\}$ (từ $F \to (E) \mid \text{id}$).
- `FIRST(T')` $= \{\text{`*`, }\varepsilon\}$ (từ $T' \to *FT' \mid \varepsilon$).
- `FIRST(T)` $= \text{FIRST}(F) = \{\text{`(`, `id`}\}$ (vì $T \to FT'$ và $\varepsilon \notin \text{FIRST}(F)$).
- `FIRST(E')` $= \{\text{`+`, }\varepsilon\}$ (từ $E' \to +TE' \mid \varepsilon$).
- `FIRST(E)` $= \text{FIRST}(T) = \{\text{`(`, `id`}\}$ (vì $E \to TE'$ và $\varepsilon \notin \text{FIRST}(T)$).

**Tính `FOLLOW` (áp dụng đúng 3 quy tắc):**
1. Biến bắt đầu $E$: đặt **`$` $\in \text{FOLLOW}(E)$**.
   - Ngoài ra, $E$ xuất hiện trong $F \to (E)$ đứng ngay trước `)` $\implies$ thêm **`)`** vào $\text{FOLLOW}(E)$.
   - Vậy $\text{FOLLOW}(E) = \{\text{`)`, `\$`}\}$.
2. Biến $E'$ xuất hiện cuối vế phải của $E \to TE'$ (và $E' \to +TE'$) $\implies$ $\text{FOLLOW}(E') \supseteq \text{FOLLOW}(E) = \{\text{`)`, `\$`}\}$.
3. Biến $T$ xuất hiện trong $E \to TE'$ và $E' \to +TE'$, đứng trước $E'$:
   - Theo Quy tắc 2: thêm $\text{FIRST}(E') - \{\varepsilon\} = \{\text{`+`}\}$.
   - Vì $\varepsilon \in \text{FIRST}(E')$, theo Quy tắc 3: thêm $\text{FOLLOW}(E)$ và $\text{FOLLOW}(E')$ $= \{\text{`)`, `\$`}\}$.
   - Vậy $\text{FOLLOW}(T) = \{\text{`+`, `)`, `\$`}\}$.
4. Biến $T'$ xuất hiện cuối vế phải của $T \to FT'$ (và $T' \to *FT'$) $\implies$ $\text{FOLLOW}(T') = \text{FOLLOW}(T) = \{\text{`+`, `)`, `\$`}\}$.
5. Biến $F$ xuất hiện trong $T \to FT'$ và $T' \to *FT'$, đứng trước $T'$:
   - Thêm $\text{FIRST}(T') - \{\varepsilon\} = \{\text{`*`}\}$.
   - Vì $\varepsilon \in \text{FIRST}(T')$, thêm $\text{FOLLOW}(T) = \{\text{`+`, `)`, `\$`}\}$.
   - Vậy $\text{FOLLOW}(F) = \{\text{`*`, `+`, `)`, `\$`}\}$.

| Biến | `FIRST` | `FOLLOW` |
| :---: | :--- | :--- |
| **`E`** | `{ (, id }` | `{ ), $ }` |
| **`E'`** | `{ +, ε }` | `{ ), $ }` |
| **`T`** | `{ (, id }` | `{ +, ), $ }` |
| **`T'`** | `{ *, ε }` | `{ +, ), $ }` |
| **`F`** | `{ (, id }` | `{ *, +, ), $ }` |

#### b) Bảng phân tích `LL(1)`
- Đặt $E' \to \varepsilon$ vào các cột thuộc $\text{FOLLOW}(E') = \{\text{`)`, `\$`}\}$.
- Đặt $T' \to \varepsilon$ vào các cột thuộc $\text{FOLLOW}(T') = \{\text{`+`, `)`, `\$`}\}$.

| Biến \ Token | `id` | `+` | `*` | `(` | `)` | `$` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`E`** | `E -> T E'` | — | — | `E -> T E'` | — | — |
| **`E'`** | — | `E' -> + T E'` | — | — | `E' -> ε` | `E' -> ε` |
| **`T`** | `T -> F T'` | — | — | `T -> F T'` | — | — |
| **`T'`** | — | `T' -> ε` | `T' -> * F T'` | — | `T' -> ε` | `T' -> ε` |
| **`F`** | `F -> id` | — | — | `F -> ( E )` | — | — |

- **Kết luận:** Mọi ô trong bảng chứa nhiều nhất 1 luật sinh (không có xung đột) $\implies$ Văn phạm là **`LL(1)`**.

#### c) Vết phân tích (*Stack Trace*) trên chuỗi `id + id * id$` *(đỉnh stack ở bên trái)*

| Bước | Ngăn xếp (Stack) | Input còn lại | Hành động (Action) |
| :-: | :--- | :--- | :--- |
| 1 | `E $` | `id + id * id $` | Predict `E -> T E'` |
| 2 | `T E' $` | `id + id * id $` | Predict `T -> F T'` |
| 3 | `F T' E' $` | `id + id * id $` | Predict `F -> id` |
| 4 | `id T' E' $` | `id + id * id $` | **Match** `id` |
| 5 | `T' E' $` | `+ id * id $` | Predict `T' -> ε` *(tra `T[T', +]`)* |
| 6 | `E' $` | `+ id * id $` | Predict `E' -> + T E'` |
| 7 | `+ T E' $` | `+ id * id $` | **Match** `+` |
| 8 | `T E' $` | `id * id $` | Predict `T -> F T'` |
| 9 | `F T' E' $` | `id * id $` | Predict `F -> id` |
| 10 | `id T' E' $` | `id * id $` | **Match** `id` |
| 11 | `T' E' $` | `* id $` | Predict `T' -> * F T'` |
| 12 | `* F T' E' $` | `* id $` | **Match** `*` |
| 13 | `F T' E' $` | `id $` | Predict `F -> id` |
| 14 | `id T' E' $` | `id $` | **Match** `id` |
| 15 | `T' E' $` | `$` | Predict `T' -> ε` |
| 16 | `E' $` | `$` | Predict `E' -> ε` |
| 17 | `$` | `$` | **Match `$` $\implies$ ACCEPT** |

---

### Bài 2 (Slide 284–358, `Top down parsing.pdf`): Văn phạm số nguyên có dấu (*Signed Integers*)
- **Văn phạm:** `Num -> Sign Digits`, `Sign -> + | - | ε`, `Digits -> Digit More`, `More -> Digits | ε`, `Digit -> #` *(đại diện `0..9`)*.
- **`FIRST`:**
  - `FIRST(Digit) = {#}`
  - `FIRST(Digits) = {#}`
  - `FIRST(More) = {#, ε}`
  - `FIRST(Sign) = {+, -, ε}`
  - `FIRST(Num) = {+, -, #}` *(nhìn xuyên qua `Sign` nullable để lấy thêm `FIRST(Digits) = {#}`!)*
- **`FOLLOW`:**
  - `FOLLOW(Num) = {$}`
  - `FOLLOW(Sign) = FIRST(Digits) = {#}` *(vì `Sign` đứng trước `Digits` trong `Num -> Sign Digits`)*
  - `FOLLOW(Digits) = FOLLOW(Num) ∪ FOLLOW(More) = {$}`
  - `FOLLOW(More) = FOLLOW(Digits) = {$}`
  - `FOLLOW(Digit) = (FIRST(More) - {ε}) ∪ FOLLOW(Digits) = {#, $}`
- **Điểm tinh tế cần nhớ (Slide 358):**
  - `Sign -> ε` nằm ở cột **`#`** (`T[Sign, #] = ε`), **KHÔNG** nằm ở cột `$`! Vì khi gặp chữ số `#`, ta biết số này không có dấu `+`/`-` nên `Sign` phải sinh ra $\varepsilon$.
  - `More -> ε` nằm ở cột **`$`** (`T[More, $] = ε`).

---

## 9. Checklist & Các bẫy mất điểm khi thi tự luận Chương 3

1. **Đưa $\varepsilon$ vào tập `FOLLOW`:** Lỗi cực phổ biến! Nhớ: `FIRST` **có thể** chứa $\varepsilon$, `FOLLOW` **không bao giờ** chứa $\varepsilon$ (nhưng có thể chứa `$`).
2. **Quên đặt `$` vào `FOLLOW(S)`:** Quên bước khởi tạo này sẽ làm thiếu toàn bộ luật $\varepsilon$ ở cột `$`!
3. **Quên "nhìn xuyên qua" biến nullable khi tính `FIRST` hoặc `FOLLOW`:**
   - Trong $A \to B C D$, nếu $B$ sinh được $\varepsilon$ thì `FIRST(A)` lấy thêm `FIRST(C)` (và nếu $C$ cũng nullable thì lấy tiếp `FIRST(D)`!).
   - Tương tự, trong $A \to \alpha B C D$, nếu cả $C$ và $D$ đều nullable thì `FOLLOW(B)` lấy cả `FOLLOW(A)`!
4. **Dừng quá sớm khi lặp điểm bất động:** Sau khi tính xong 1 lượt `FIRST`/`FOLLOW`, **luôn kiểm tra lại toàn bộ luật sinh thêm 1 lượt nữa** để chắc chắn không còn tập nào nhận thêm phần tử mới.
5. **Đẩy sai thứ tự vào Stack trong `LL(1)`:** Khi áp dụng $A \to X_1 X_2 X_3$, đỉnh stack là bên trái nên viết $X_1 X_2 X_3$ đúng thứ tự từ trái sang phải (tức push $X_3$ trước, $X_1$ sau cùng để $X_1$ nằm ở đỉnh).
6. **Chứng minh CFG thiếu 1 chiều:** Khi chứng minh $L(G) = L$, phải chứng minh đủ cả **Consistency** ($L(G) \subseteq L$) lẫn **Completeness** ($L \subseteq L(G)$).
