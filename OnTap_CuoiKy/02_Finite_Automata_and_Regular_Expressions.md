# Chương 2: Otomat Hữu hạn (DFA, NFA, NFA-ε) & Biểu thức Chính quy (Regular Expressions)

> **Nguồn bài giảng:**
> - [2 - Finite Automata.pdf](file:///d:/CTU_SubjectFile/CT287/2%20-%20Finite%20Automata.pdf) (GV Lâm Hoài Bảo)
> - [3 - Finite Automata 2.pdf](file:///d:/CTU_SubjectFile/CT287/3%20-%20Finite%20Automata%202.pdf) (GV Lâm Hoài Bảo)
> - [4 - Finite Automata 3.pdf](file:///d:/CTU_SubjectFile/CT287/4%20-%20Finite%20Automata%203.pdf) (GV Lâm Hoài Bảo)
> - [5 - Regular expression.pdf](file:///d:/CTU_SubjectFile/CT287/5%20-%20Regular%20expression.pdf) (Stanford CS103)
>
> **Mục tiêu ôn thi tự luận:** Thành thạo định nghĩa hình thức, thiết kế DFA/NFA/RE từ mô tả ngôn ngữ, mô phỏng duyệt chuỗi, và thực hiện chính xác các thuật toán chuyển đổi: **NFA $\to$ DFA**, **NFA-$\varepsilon$ $\to$ DFA**, **RE $\to$ NFA-$\varepsilon$ (Thompson)**, **DFA/NFA $\to$ RE (State Elimination)**.

---

## 1. Các khái niệm nền tảng về Chuỗi & Ngôn ngữ hình thức

### 1.1. Bảng chữ cái, Chuỗi, Ngôn ngữ
- **Bảng chữ cái (*Alphabet*, $\Sigma$):** Tập **hữu hạn, khác rỗng** các ký hiệu (*symbols*). Ví dụ: $\Sigma = \{0, 1\}$, $\Sigma = \{a, b\}$.
- **Chuỗi (*String*, $w$):** Dãy hữu hạn các ký hiệu lấy từ $\Sigma$. Độ dài chuỗi ký hiệu là $|w|$.
  - **Chuỗi rỗng (*Empty string*, $\varepsilon$):** Chuỗi có độ dài $0$ ($|\varepsilon| = 0$).
- **$\Sigma^*$:** Tập tất cả các chuỗi hữu hạn lập từ $\Sigma$ (bao gồm cả $\varepsilon$).
  - Ví dụ: $\{a, b\}^* = \{\varepsilon, a, b, aa, ab, ba, bb, aaa, \dots\}$.
- **Ngôn ngữ hình thức (*Formal Language*, $L$):** Là một tập con bất kỳ của $\Sigma^*$, tức $L \subseteq \Sigma^*$.
  - **Cảnh báo phân biệt cực kỳ quan trọng:**
    - $\emptyset = \{\}$: **Ngôn ngữ rỗng** (không chứa chuỗi nào, $|\emptyset| = 0$).
    - $\{\varepsilon\}$: Ngôn ngữ gồm **đúng 1 phần tử** là chuỗi rỗng ($|\{\varepsilon\}| = 1$).
    - Do đó: $\emptyset \ne \{\varepsilon\}$ và $\{\varepsilon\} \ne \varepsilon$!

### 1.2. Các phép toán trên Ngôn ngữ & Tính đóng của Ngôn ngữ chính quy

Cho hai ngôn ngữ $L_1, L_2 \subseteq \Sigma^*$:

| Phép toán | Ký hiệu | Định nghĩa hình thức | Ví dụ / Lưu ý đặc biệt |
| :--- | :---: | :--- | :--- |
| **Phần bù (*Complement*)** | $\overline{L_1}$ | $\Sigma^* - L_1 = \{w \in \Sigma^* \mid w \notin L_1\}$ | Phụ thuộc vào bảng chữ cái $\Sigma$ |
| **Hợp (*Union*)** | $L_1 \cup L_2$ | $\{w \mid w \in L_1 \lor w \in L_2\}$ | Có thể viết là $+$ hoặc $\mid$ trong một số sách |
| **Giao (*Intersection*)** | $L_1 \cap L_2$ | $\{w \mid w \in L_1 \land w \in L_2\}$ | — |
| **Nối (*Concatenation*)** | $L_1 L_2$ | $\{wx \mid w \in L_1 \land x \in L_2\}$ | $L \cdot \emptyset = \emptyset$; $L \cdot \{\varepsilon\} = L$ |
| **Lũy thừa (*Exponentiation*)** | $L^n$ | $L^0 = \{\varepsilon\},\quad L^{n+1} = L L^n$ | **$\emptyset^0 = \{\varepsilon\}$** (câu hay gài bẫy!) |
| **Bao đóng Kleene (*Kleene Star*)** | $L^*$ | $\bigcup_{n=0}^{\infty} L^n = \{w \in \Sigma^* \mid \exists n \in \mathbb{N},\; w \in L^n\}$ | **$\emptyset^* = \{\varepsilon\}$**, $\{\varepsilon\}^* = \{\varepsilon\}$ |

- **Tính đóng (*Closure Properties*):** Nếu $L_1, L_2$ là ngôn ngữ chính quy thì $\overline{L_1}$, $L_1 \cup L_2$, $L_1 \cap L_2$, $L_1 L_2$ và $L_1^*$ **đều là ngôn ngữ chính quy**.

---

## 2. Otomat Hữu hạn Đơn định (DFA – Deterministic Finite Automaton)

### 2.1. Định nghĩa hình thức
Một DFA là bộ 5 phần tử $D = (Q, \Sigma, q_0, \delta, F)$:
1. $Q$: Tập hữu hạn, khác rỗng các **trạng thái** (*states*).
2. $\Sigma$: Bảng chữ cái đầu vào (*alphabet*).
3. $q_0 \in Q$: **Đúng 1** trạng thái bắt đầu (*start state*, vẽ mũi tên từ ngoài trỏ vào hoặc đánh dấu `->` trong bảng).
4. $\delta: Q \times \Sigma \to Q$: **Hàm chuyển trạng thái đơn định** — tại **mọi** trạng thái $q \in Q$ và với **mọi** ký tự $a \in \Sigma$, có **đúng 1** cung chuyển đi ra mang nhãn $a$.
5. $F \subseteq Q$: Tập các trạng thái chấp nhận / kết thúc (*accepting / final states*, vẽ vòng tròn kép hoặc đánh dấu `*` trong bảng). **Lưu ý:** $F$ có thể có $0$, $1$, hoặc nhiều trạng thái!

- **Ngôn ngữ nhận dạng bởi DFA $D$:**
  $$\mathcal{L}(D) = \{w \in \Sigma^* \mid D \text{ chấp nhận } w\}$$
  ($D$ đọc lần lượt các ký tự của $w$ từ trái sang phải bắt đầu từ $q_0$; sau khi đọc hết $w$, nếu dừng tại trạng thái thuộc $F$ thì **Chấp nhận / YES**, ngược lại **Từ chối / NO**.)
- **Định nghĩa Ngôn ngữ chính quy (*Regular Language*):** $L$ là ngôn ngữ chính quy $\iff$ tồn tại một DFA $D$ sao cho $\mathcal{L}(D) = L$.

### 2.2. Kiểm tra điều kiện DFA (Câu hỏi lý thuyết hay gặp – Slide 25–26)
Một đồ thị trạng thái **KHÔNG PHẢI** là DFA nếu vi phạm bất kỳ điều nào sau đây:
- Thiếu cung chuyển cho một ký tự $a \in \Sigma$ tại trạng thái nào đó (Slide 19: tại $q_2$ thiếu cung nhãn `1`).
- Có từ 2 cung trở lên mang cùng một nhãn $a$ đi ra từ cùng 1 trạng thái (Slide 21: tại $q_2$ có 2 cung cùng nhãn `0`).
- Có cung chuyển mang nhãn $\varepsilon$.
- *Lưu ý:* Một DFA có $F = \emptyset$ (không có vòng tròn kép nào, ví dụ Slide 18 & 26 hình dưới) **vẫn là DFA hợp lệ** — nó nhận dạng ngôn ngữ rỗng $\mathcal{L}(D) = \emptyset$.

### 2.3. Tư duy thiết kế DFA & Kỹ thuật Phép bù
- **Nguyên tắc vàng (Slide 27):**
  > *Mỗi trạng thái của DFA đại diện cho **một mẩu thông tin tối thiểu cần nhớ** về phần chuỗi đã đọc tính tới thời điểm hiện tại.*
- **Các bước thiết kế DFA làm bài tự luận:**
  1. Xác định rõ bảng chữ cái $\Sigma$ và các trường hợp trạng thái cần ghi nhớ (ví dụ: số dư mod $k$, độ dài chẵn/lẻ, độ dài tiền tố trùng khớp với chuỗi mẫu).
  2. Xác định trạng thái bắt đầu $q_0$ (ứng với chuỗi rỗng $\varepsilon$ — kiểm tra xem $\varepsilon$ có thuộc $L$ không để quyết định $q_0 \in F$ hay không!).
  3. Với **mỗi** trạng thái và **mỗi** ký tự $a \in \Sigma$, điền đúng 1 cung chuyển (nếu sai hoàn toàn không cứu vãn được nữa, đưa về **trạng thái bẫy / trap state / dead state** có vòng khuyên $\Sigma$).
  4. Kiểm tra lại trên các chuỗi biên: $\varepsilon$, chuỗi ngắn nhất thuộc $L$, và chuỗi suýt thuộc $L$.
- **Kỹ thuật Phép bù trên DFA (Slide 6–7, FA2):**
  - Nếu $D = (Q, \Sigma, q_0, \delta, F)$ là **DFA** nhận dạng $L$, thì $D' = (Q, \Sigma, q_0, \delta, Q - F)$ (giữ nguyên toàn bộ mũi tên, chỉ **đảo trạng thái chấp nhận thành không chấp nhận và ngược lại**) là DFA nhận dạng $\overline{L} = \Sigma^* - L$.
  - **Mẹo làm bài thi:** Khi đề yêu cầu *"không chứa chuỗi con `aa`"* hoặc *"khác từ khóa `then`"*, hãy vẽ DFA cho *"chứa `aa`"* hoặc *"bằng `then`"* (nhớ vẽ đủ **trap state**!), rồi đảo ngược vòng tròn kép!
  - **CẢNH BÁO:** Phép đảo $F \to Q - F$ **CHỈ ĐÚNG CHO DFA**, **SAI** nếu áp dụng trực tiếp cho NFA!

### 2.4. Tổng hợp các ví dụ DFA kinh điển trong Slide
1. **Trạm thu phí (Slide 7–8):** Phí 25 xu, $\Sigma = \{5, 10, 25\}$, 6 trạng thái $q_0 \dots q_5$ (tích lũy $0, 5, 10, 15, 20, \ge 25$). Ví dụ `(10, 5, 5, 10)`: $q_0 \xrightarrow{10} q_2 \xrightarrow{5} q_3 \xrightarrow{5} q_4 \xrightarrow{10} q_5 \in F \implies$ Chấp nhận.
2. **Duyệt chuỗi trên DFA 3 trạng thái (Slide 10):** $q_0 \xrightarrow{0} q_0, q_0 \xrightarrow{1} q_1$; $q_1 \text{ (accept)} \xrightarrow{1} q_1, q_1 \xrightarrow{0} q_2$; $q_2 \xrightarrow{0,1} q_1$.
   - $w = 0101$: $q_0 \xrightarrow{0} q_0 \xrightarrow{1} q_1 \xrightarrow{0} q_2 \xrightarrow{1} q_1 \in F \implies$ **YES**.
   - $w = 0101010$: $q_0 \xrightarrow{0} q_0 \xrightarrow{1} q_1 \xrightarrow{0} q_2 \xrightarrow{1} q_1 \xrightarrow{0} q_2 \xrightarrow{1} q_1 \xrightarrow{0} q_2 \notin F \implies$ **NO**.
3. **Số ký tự `b` chia 3 dư 2 trên $\{a, b\}$ (Slide 28):**
   - 3 trạng thái: $q_0$ (dư 0), $q_1$ (dư 1), $q_2$ (dư 2 — **trạng thái chấp nhận**). *(Lưu ý: Slide 28 vẽ thiếu vòng tròn kép ở $q_2$, khi đi thi nhớ vẽ vòng tròn kép cho $q_2$!)*
   - Gặp `a`: tự lặp tại chỗ. Gặp `b`: đi theo vòng $q_0 \to q_1 \to q_2 \to q_0$.
4. **Đúng từ khóa `then` trên $\{t, h, e, n\}$ (Slide 29):**
   - $q_0 \xrightarrow{t} q_1 \xrightarrow{h} q_2 \xrightarrow{e} q_3 \xrightarrow{n} q_4 \text{ (accept)}$.
   - Mọi ký tự khác ở $q_0, q_1, q_2, q_3$ và mọi ký tự $\Sigma$ ở $q_4$ đều đi về trạng thái bẫy $q_5$ (vòng khuyên $\Sigma$).
5. **DFA dạng bảng (Slide 30):**

| Trạng thái | `0` | `1` |
| :--- | :---: | :---: |
| `-> q0` | `q1` | `q3` |
| `q1` | `q2` | `q0` |
| `* q2` | `q2` | `q2` |
| `q3` | `q3` | `q3` |

*(Nhận dạng chuỗi có dạng $(01)^* 00 (0 \cup 1)^*$ — bắt đầu bằng các cặp `01` rồi gặp `00` trước khi gặp `1` ở $q_0$.)*

---

## 3. Otomat Hữu hạn Không đơn định (NFA) & Biến đổi NFA $\to$ DFA

### 3.1. Định nghĩa hình thức NFA
$$N = (Q, \Sigma, q_0, \delta, F)$$
- Khác biệt duy nhất so với DFA nằm ở hàm chuyển:
  $$\delta: Q \times \Sigma \to 2^Q$$
  Tại mỗi trạng thái $q$ với ký tự $a$, máy có thể có **$0$, $1$, hoặc nhiều** trạng thái kế tiếp (trả về một **tập hợp** các trạng thái, ví dụ $\emptyset, \{q_0\}, \{q_0, q_1\}$).
- **Quy tắc chấp nhận:** NFA chấp nhận chuỗi $w$ khi và chỉ khi **tồn tại ít nhất một** đường đi hợp lệ từ $q_0$ theo các ký tự của $w$ kết thúc tại một trạng thái thuộc $F$. (Nếu mọi nhánh đều kẹt giữa chừng hoặc kết thúc ngoài $F$ thì từ chối.)

### 3.2. Hai chiến lược mô phỏng NFA (Slide 22–23, FA2)
Khi đề bài yêu cầu mô phỏng quá trình chạy của NFA trên một chuỗi $w$:
1. **DFS (*Depth-First Search* – Tìm kiếm theo chiều sâu):** Đi thử một nhánh đến hết chuỗi hoặc đến khi kẹt (không có cung chuyển), rồi quay lui (*backtrack*) sang nhánh khác.
2. **BFS (*Breadth-First Search* – Tìm kiếm theo chiều rộng):** Bắt đầu từ tập $\{q_0\}$; ở ký tự thứ $i$, mở rộng đồng thời toàn bộ tập các trạng thái đạt tới được sau đúng $i$ bước nhảy (*hops*).
   - Ví dụ bàn cờ 3×3 (`c` = đi ngang/dọc, `d` = đi chéo, start `1`, accept `*9`) với chuỗi `cdc` (Slide 12–20):
     - Ban đầu: $\{1\}$
     - Đọc `c`: $\{2, 4\}$
     - Đọc `d`: $\delta(2, d) \cup \delta(4, d) = \{4, 6\} \cup \{2, 8\} = \{2, 4, 6, 8\}$
     - Đọc `c`: $\{1, 3, 5, 7, 9\}$ $\implies$ chứa `9` $\in F \implies$ **Accept**.

### 3.3. Thuật toán Tập con (*Subset Construction*): Biến đổi NFA $\to$ DFA

**Định lý:** Mọi NFA $N = (Q, \Sigma, q_0, \delta, F)$ đều có một DFA tương đương $D = (Q^*, \Sigma, q_0^*, \delta^*, F^*)$ sao cho $\mathcal{L}(D) = \mathcal{L}(N)$.

**Quy trình 4 bước làm bài tự luận (ăn điểm tuyệt đối):**
1. **Khởi tạo:** Trạng thái bắt đầu của DFA là $q_0^* = \{q_0\}$. Đưa $\{q_0\}$ vào hàng đợi / dòng đầu bảng chuyển.
2. **Mở rộng từng trạng thái $S \subseteq Q$ chưa xét:** Với mỗi ký tự $a \in \Sigma$, tính:
   $$\delta^*(S, a) = \bigcup_{q \in S} \delta(q, a)$$
   - Nếu sinh ra một tập con mới (kể cả $\emptyset$ nếu có!) chưa từng xuất hiện ở cột trạng thái thì thêm dòng mới cho nó.
   - *(Mẹo: Nếu xuất hiện $\emptyset$, nhớ thêm dòng $\emptyset$ với $\delta^*(\emptyset, a) = \emptyset$ cho mọi $a \in \Sigma$.)*
3. **Lặp** bước 2 cho đến khi không còn tập trạng thái mới nào được sinh ra.
4. **Đánh dấu trạng thái chấp nhận & Đổi tên:**
   - Mọi trạng thái tập con $S$ thỏa mãn **$S \cap F \ne \emptyset$** (chứa ít nhất 1 trạng thái chấp nhận của NFA) được đánh dấu `*` (thuộc $F^*$).
   - Đặt tên gọn ($A, B, C, \dots$) và vẽ lại sơ đồ DFA hoàn chỉnh.

#### Ví dụ mẫu từ Slide 26–29 (FA2): Chuyển NFA nhận chuỗi kết thúc bằng `aa` sang DFA
- **NFA gốc:** $Q = \{q_0, q_1, q_2\}$, $\Sigma = \{a, b\}$, start $q_0$, $F = \{q_2\}$ *(lưu ý Slide 11 viết nhầm `F = {}` ở cột chữ, đúng theo hình và bảng là $F = \{q_2\}$)*.
  - $\delta(q_0, a) = \{q_0, q_1\},\; \delta(q_0, b) = \{q_0\}$
  - $\delta(q_1, a) = \{q_2\},\; \delta(q_1, b) = \emptyset$
  - $\delta(q_2, a) = \emptyset,\; \delta(q_2, b) = \emptyset$

- **Lập bảng Subset Construction:**

| Trạng thái DFA ($\delta^*$) | Tên mới | Đọc `a` | Đọc `b` | Giải thích tính toán |
| :--- | :---: | :---: | :---: | :--- |
| `-> {q0}` | **A** | `{q0, q1}` (**B**) | `{q0}` (**A**) | $\delta(q_0, a)=\{q_0,q_1\};\;\delta(q_0,b)=\{q_0\}$ |
| `{q0, q1}` | **B** | `{q0, q1, q2}` (**C**) | `{q0}` (**A**) | $\delta(q_0,a)\cup\delta(q_1,a)=\{q_0,q_1,q_2\};\;\delta(q_0,b)\cup\delta(q_1,b)=\{q_0\}$ |
| `* {q0, q1, q2}` | **C** | `{q0, q1, q2}` (**C**) | `{q0}` (**A**) | Chứa $q_2 \in F \implies$ trạng thái chấp nhận (`*`) |

```mermaid
stateDiagram-v2
    direction LR
    [*] --> A
    A --> A : b
    A --> B : a
    B --> A : b
    B --> C : a
    C --> C : a
    C --> A : b
    C --> [*]
```
*(Trạng thái `C` là trạng thái chấp nhận; không sinh ra $\emptyset$ nên chỉ có 3 trạng thái đạt tới được trong tổng số $2^3 = 8$ tập con.)*

---

## 4. Otomat có chuyển trạng thái rỗng (NFA-$\varepsilon$) & Biến đổi NFA-$\varepsilon$ $\to$ DFA

### 4.1. Định nghĩa hình thức
$$N = (Q, \Sigma, q_0, \delta, F), \quad \text{với } \delta: Q \times (\Sigma \cup \{\varepsilon\}) \to 2^Q$$
Cung mang nhãn $\varepsilon$ cho phép máy **chuyển trạng thái tự phát** mà không tiêu thụ bất kỳ ký tự đầu vào nào.

### 4.2. Bao đóng Epsilon ($\varepsilon\text{-closure}$) & Hàm chuyển mở rộng
- **$\varepsilon\text{-closure}(q)$:** Tập tất cả các trạng thái có thể đi tới từ $q$ bằng cách đi qua **0 hoặc nhiều** cung $\varepsilon$.
  - **Quy tắc bất di bất dịch:** $q \in \varepsilon\text{-closure}(q)$ (luôn chứa chính nó!).
  - Với tập trạng thái $S$: $\varepsilon\text{-closure}(S) = \bigcup_{q \in S} \varepsilon\text{-closure}(q)$.
- **Hàm chuyển mở rộng (Slide 8, FA3):**
  - $\hat{\delta}(q, \varepsilon) = \varepsilon\text{-closure}(q)$
  - $\delta'(q, a) = \varepsilon\text{-closure}(\delta(q, a))$ *(đọc đúng 1 ký tự $a$, sau đó đi theo mọi cung $\varepsilon$ có thể!)*
  - $\hat{\delta}(q, xa) = \delta'(\hat{\delta}(q, x), a)$

### 4.3. Thuật toán biến đổi NFA-$\varepsilon$ $\to$ DFA (Slide 13–23, FA3)

**Quy trình 5 bước chuẩn tự luận:**
1. **Bước 1:** Liệt kê $\varepsilon\text{-closure}(q)$ cho **từng** trạng thái $q \in Q$. *(Bắt buộc viết rõ bước này ra giấy thi để ăn điểm phần!)*
2. **Bước 2:** Trạng thái bắt đầu của DFA là:
   $$q_0' = \varepsilon\text{-closure}(q_0)$$
3. **Bước 3:** Với mỗi tập trạng thái $S$ chưa xét và mỗi ký tự $a \in \Sigma$, tính theo đúng **2 nhịp**:
   - *Nhịp 1 (di chuyển theo $a$):* $T = \bigcup_{q \in S} \delta(q, a)$
   - *Nhịp 2 (lấy bao đóng $\varepsilon$):* $\delta'(S, a) = \varepsilon\text{-closure}(T)$ *(nếu $T = \emptyset$ thì kết quả là $\Phi$ / $\emptyset$).*
4. **Bước 4:** Lặp lại cho đến khi không còn tập trạng thái mới (nhớ thêm dòng cho $\Phi$ nếu nó xuất hiện: $\delta'(\Phi, a) = \Phi$).
5. **Bước 5:** Đánh dấu `*` cho mọi tập trạng thái $S$ có $S \cap F \ne \emptyset$, đổi tên thành $A, B, C, \dots$ và vẽ sơ đồ DFA.

#### Ví dụ mẫu hoàn chỉnh từ Slide 13–23 (FA3)
- **NFA-$\varepsilon$ đầu vào:** $Q = \{q_0, q_1, q_2, q_3, q_4\}$, $\Sigma = \{a, b\}$, start $q_0$, $F = \{q_3\}$.
  - Cung chuyển: $q_0 \xrightarrow{a} q_1$, $q_1 \xrightarrow{b} q_2$, $q_2 \xrightarrow{a,b} q_0$; $q_0 \xrightarrow{\varepsilon} q_3$; $q_3 \xrightarrow{a,b} q_4$, $q_4 \xrightarrow{b} q_3$.
- **Bước 1 — Tính $\varepsilon\text{-closure}$:**
  - $\varepsilon\text{-closure}(q_0) = \{q_0, q_3\}$
  - $\varepsilon\text{-closure}(q_1) = \{q_1\}$
  - $\varepsilon\text{-closure}(q_2) = \{q_2\}$
  - $\varepsilon\text{-closure}(q_3) = \{q_3\}$
  - $\varepsilon\text{-closure}(q_4) = \{q_4\}$
- **Bước 2–5 — Lập bảng chuyển trạng thái DFA:**
  - Start: $A = \varepsilon\text{-closure}(q_0) = \{q_0, q_3\}$ (chứa $q_3 \implies$ chấp nhận!).
  - Ví dụ kiểm tra 1 dòng dễ sai nhất — dòng $D = \{q_2, q_3\}$ với ký tự `a`:
    - $\delta(q_2, a) \cup \delta(q_3, a) = \{q_0\} \cup \{q_4\} = \{q_0, q_4\}$.
    - Lấy $\varepsilon\text{-closure}(\{q_0, q_4\}) = \varepsilon\text{-closure}(q_0) \cup \varepsilon\text{-closure}(q_4) = \{q_0, q_3\} \cup \{q_4\} = \{q_0, q_3, q_4\} = F$. *(Rất nhiều bạn quên lấy $\varepsilon\text{-closure}(q_0)$ ở bước này nên bị thiếu $q_3$!)*

| Trạng thái DFA ($\delta'$) | Tên | Đọc `a` | Đọc `b` |
| :--- | :---: | :---: | :---: |
| `-> * {q0, q3}` | **A** | `{q1, q4}` (**B**) | `{q4}` (**C**) |
| `{q1, q4}` | **B** | $\Phi$ (**H**) | `{q2, q3}` (**D**) |
| `{q4}` | **C** | $\Phi$ (**H**) | `{q3}` (**E**) |
| `* {q2, q3}` | **D** | `{q0, q3, q4}` (**F**) | `{q0, q3, q4}` (**F**) |
| `* {q3}` | **E** | `{q4}` (**C**) | `{q4}` (**C**) |
| `* {q0, q3, q4}` | **F** | `{q1, q4}` (**B**) | `{q3, q4}` (**G**) |
| `* {q3, q4}` | **G** | `{q4}` (**C**) | `{q3, q4}` (**G**) |
| $\Phi$ | **H** | $\Phi$ (**H**) | $\Phi$ (**H**) |

- Tập trạng thái chấp nhận: $F' = \{A, D, E, F, G\}$ (tất cả các tập chứa $q_3$).

---

## 5. Biểu thức Chính quy (Regular Expressions – RE)

### 5.1. Cú pháp, Thứ tự ưu tiên & Ngữ nghĩa đệ quy (Slide 16–20, 65)
- **Biểu thức nguyên tử (*Atomic*):**
  - $\emptyset$: biểu diễn ngôn ngữ rỗng $\mathcal{L}(\emptyset) = \emptyset$.
  - $\varepsilon$: biểu diễn ngôn ngữ chỉ chứa chuỗi rỗng $\mathcal{L}(\varepsilon) = \{\varepsilon\}$.
  - $a$ (với $a \in \Sigma$): biểu diễn ngôn ngữ 1 ký tự $\mathcal{L}(a) = \{a\}$.
- **Biểu thức hợp thành (*Compound*):**
  - Nối: $\mathcal{L}(R_1 R_2) = \mathcal{L}(R_1)\mathcal{L}(R_2)$.
  - Hợp: $\mathcal{L}(R_1 \cup R_2) = \mathcal{L}(R_1) \cup \mathcal{L}(R_2)$ *(Slide dùng $\cup$; một số tài liệu dùng $+$ hoặc $|$ — cần nhất quán theo ký hiệu đề bài)*.
  - Sao Kleene: $\mathcal{L}(R^*) = \mathcal{L}(R)^*$.
  - Nhóm: $\mathcal{L}((R)) = \mathcal{L}(R)$.
- **Thứ tự ưu tiên toán tử (từ CAO xuống THẤP):**
  1. Dấu ngoặc `(R)`
  2. Sao Kleene `R*` (và `R+`, `R?`)
  3. Phép nối `R1 R2`
  4. Phép hợp `R1 ∪ R2`
  - Ví dụ: `ab*c ∪ d` được hiểu là `((a(b*))c) ∪ d`.
- **Ký hiệu viết tắt (*Shorthands*):**
  - $\Sigma$: bất kỳ 1 ký tự nào thuộc bảng chữ cái (ví dụ với $\Sigma = \{a, b\}$ thì $\Sigma \equiv (a \cup b)$).
  - $R^n = \underbrace{RR\dots R}_{n \text{ lần}}$ (quy ước $R^0 = \varepsilon$).
  - $R? = (R \cup \varepsilon)$ (0 hoặc 1 lần).
  - $R^+ = R R^*$ (1 hoặc nhiều lần — **lưu ý** trong slide CS103, dấu `+` ở mũ là *một hoặc nhiều lần*, không phải phép hợp!).

#### Giải bài tập "Worthwhile Activity" (Slide 20): Khai triển ngữ nghĩa $\mathcal{L}(a(b \cup c)((d)))$
$$\begin{aligned}
\mathcal{L}(a(b \cup c)((d))) &= \mathcal{L}(a) \cdot \mathcal{L}(b \cup c) \cdot \mathcal{L}(((d))) \\
&= \{a\} \cdot (\mathcal{L}(b) \cup \mathcal{L}(c)) \cdot \mathcal{L}(d) \\
&= \{a\} \cdot (\{b\} \cup \{c\}) \cdot \{d\} \\
&= \{a\} \cdot \{b, c\} \cdot \{d\} = \{abd, acd\}
\end{aligned}$$

### 5.2. Các mẫu viết Regex thường gặp trong đề thi (Slide 21–64)

| Yêu cầu ngôn ngữ trên $\Sigma = \{a, b\}$ | Biểu thức chính quy (RE) | Giải thích nhanh |
| :--- | :--- | :--- |
| Chứa chuỗi con `aa` | $\Sigma^* aa \Sigma^*$ hay $(a \cup b)^* aa (a \cup b)^*$ | Trước và sau `aa` là chuỗi tùy ý |
| Có độ dài đúng bằng 4 | $\Sigma^4 = \Sigma\Sigma\Sigma\Sigma$ | 4 ký tự bất kỳ |
| Có độ dài ít nhất 4 | $\Sigma^4 \Sigma^*$ | 4 ký tự đầu + phần đuôi tùy ý |
| Có **nhiều nhất một** ký tự `a` | $b^* (a \cup \varepsilon) b^*$ hay $b^* a? b^*$ | **Bẫy Slide 36:** `b*a*b*` SAI vì cho phép nhiều `a`! `b*ab* ∪ b*` ĐÚNG. |
| Có **đúng hai** ký tự `a` | $b^* a b^* a b^*$ | Kẹp `b*` vào mọi khe giữa các `a` |
| Có **số chẵn** ký tự `a` | $b^* (a b^* a b^*)^*$ | Ghép từng cặp `a`, xung quanh là `b*` |
| Không chứa chuỗi con `aa` | $b^* (a b^+)^* (a \cup \varepsilon)$ hay $(b \cup ab)^* (a \cup \varepsilon)$ | Sau mỗi `a` (trừ cuối chuỗi) phải có ít nhất một `b` |
| Bắt đầu và kết thúc cùng ký tự | $a \cup b \cup a\Sigma^* a \cup b\Sigma^* b$ | Đừng quên chuỗi độ dài 1 (`a`, `b`)! |
| Địa chỉ Email đơn giản ($\Sigma=\{a, ., @\}$) | $a^+(.a^+)^* @ a^+(.a^+)^+$ | Ví dụ Slide 42–63 (phải có ít nhất 1 dấu `.` sau `@`) |

---

## 6. Định lý Kleene & Thuật toán Chuyển đổi 2 chiều (`RE ⇄ NFA-ε ⇄ DFA`)

**Định lý Kleene (Slide 142):** Bốn phát biểu sau là **tương đương**:
1. $L$ là ngôn ngữ chính quy.
2. Tồn tại DFA $D$ sao cho $\mathcal{L}(D) = L$.
3. Tồn tại NFA (hoặc NFA-$\varepsilon$) $N$ sao cho $\mathcal{L}(N) = L$.
4. Tồn tại biểu thức chính quy $R$ sao cho $\mathcal{L}(R) = L$.

```mermaid
flowchart LR
    DFA["DFA"] -->|"Mọi DFA là NFA"| NFA["NFA / NFA-ε"]
    NFA -->|"Subset Construction"| DFA
    NFA -->|"State Elimination (GNFA)"| RE["Regular Expression"]
    RE -->|"Thompson's Algorithm"| NFA
```

### 6.1. Chuyển RE $\to$ NFA-$\varepsilon$: Thuật toán Thompson (Ken Thompson)

Mỗi biểu thức con $R$ được biến thành một khối `NFA-ε` có **đúng 1 trạng thái vào** (không có cung đi vào) và **đúng 1 trạng thái ra/chấp nhận** (không có cung đi ra).

1. **Nguyên tử $\emptyset$:** 2 trạng thái $s$ (start) và $f$ (accept), **không có cung nối** giữa chúng.
2. **Nguyên tử $\varepsilon$:** $s \xrightarrow{\varepsilon} f$.
3. **Nguyên tử $a \in \Sigma$:** $s \xrightarrow{a} f$.
4. **Phép nối $R_1 R_2$:** Nối trạng thái ra của $R_1$ đến trạng thái vào của $R_2$ bằng cung $\varepsilon$ (hoặc gộp trực tiếp 2 trạng thái đó thành 1); chỉ giữ trạng thái vào của $R_1$ làm start và trạng thái ra của $R_2$ làm accept.
5. **Phép hợp $R_1 \cup R_2$:** Tạo trạng thái start mới $s$ và accept mới $f$:
   - $s \xrightarrow{\varepsilon} \text{start}(R_1)$ và $s \xrightarrow{\varepsilon} \text{start}(R_2)$.
   - $\text{end}(R_1) \xrightarrow{\varepsilon} f$ và $\text{end}(R_2) \xrightarrow{\varepsilon} f$.
6. **Sao Kleene $R^*$:** Tạo start mới $s$ và accept mới $f$:
   - $s \xrightarrow{\varepsilon} \text{start}(R)$ (đi vào lặp).
   - $\text{end}(R) \xrightarrow{\varepsilon} f$ (thoát lặp).
   - $\text{end}(R) \xrightarrow{\varepsilon} \text{start}(R)$ (lặp tiếp thêm lần nữa).
   - $s \xrightarrow{\varepsilon} f$ (bỏ qua — ứng với 0 lần lặp $\varepsilon$).

#### Ví dụ mẫu Thompson: Chuyển $R = (a \cup b)^* a$ sang NFA-$\varepsilon$
1. Khối $a \cup b$: nhánh trên $q_1 \xrightarrow{a} q_2$, nhánh dưới $q_3 \xrightarrow{b} q_4$, gom đầu $q_0 \xrightarrow{\varepsilon} q_1, q_3$ và gom cuối $q_2, q_4 \xrightarrow{\varepsilon} q_5$.
2. Bọc sao Kleene $(a \cup b)^*$: thêm $s_0$ và $s_1$, nối $s_0 \xrightarrow{\varepsilon} q_0$, $q_5 \xrightarrow{\varepsilon} s_1$, vòng lặp ngược $q_5 \xrightarrow{\varepsilon} q_0$, cung nhảy tắt $s_0 \xrightarrow{\varepsilon} s_1$.
3. Nối tiếp `a`: nối $s_1 \xrightarrow{a} s_2$ (với $s_2$ là trạng thái chấp nhận duy nhất).

*(Mẹo thi: Nếu đề yêu cầu chuyển RE $\to$ DFA, bạn dùng Thompson chuyển RE $\to$ NFA-$\varepsilon$ trước, rồi dùng thuật toán $\varepsilon$-closure chuyển NFA-$\varepsilon$ $\to$ DFA!)*

---

### 6.2. Chuyển DFA / NFA $\to$ RE: Thuật toán Khử trạng thái (*State Elimination* trên GNFA)

Đây là phần được trình bày cực kỳ chi tiết trong **Slide 105–140 (`5 - Regular expression.pdf`)**, rất dễ ra thi tự luận!

#### Quy trình 4 bước chuẩn (Slide 139–140)
- **Bước 1 (Tiền xử lý tạo GNFA chuẩn):**
  - Thêm trạng thái bắt đầu mới $q_s$ (chỉ có cung đi ra) và nối $q_s \xrightarrow{\varepsilon} q_0$ (trạng thái bắt đầu cũ).
  - Thêm **đúng 1** trạng thái chấp nhận mới $q_f$ (chỉ có cung đi vào), nối mọi trạng thái chấp nhận cũ $q_{\text{acc}} \xrightarrow{\varepsilon} q_f$, rồi **bỏ vòng tròn kép** ở tất cả các trạng thái chấp nhận cũ.
  - Nếu giữa 2 trạng thái bất kỳ có nhiều cung song song nhãn $R_1, R_2, \dots, R_k$, gộp thành 1 cung duy nhất mang nhãn $R_1 \cup R_2 \cup \dots \cup R_k$.
- **Bước 2 (Khử lần lượt từng trạng thái trung gian $q \notin \{q_s, q_f\}$):**
  - Xét **mọi cặp** trạng thái $(q_{\text{in}}, q_{\text{out}})$ (lưu ý: $q_{\text{in}}$ và $q_{\text{out}}$ **có thể trùng nhau**!) sao cho có cung vào $q_{\text{in}} \xrightarrow{R_{\text{in}}} q$ và cung ra $q \xrightarrow{R_{\text{out}}} q_{\text{out}}$:
    - Nếu $q$ có vòng khuyên $q \xrightarrow{R_{\text{stay}}} q$: thêm cung tắt $q_{\text{in}} \to q_{\text{out}}$ mang nhãn:
      $$R_{\text{new}} = (R_{\text{in}})(R_{\text{stay}})^*(R_{\text{out}})$$
    - Nếu $q$ không có vòng khuyên: thêm cung tắt $q_{\text{in}} \to q_{\text{out}}$ mang nhãn:
      $$R_{\text{new}} = (R_{\text{in}})(R_{\text{out}})$$
  - Nếu giữa $q_{\text{in}}$ và $q_{\text{out}}$ đã có sẵn cung nhãn $R_{\text{old}}$, gộp lại bằng phép hợp:
    $$R_{\text{total}} = R_{\text{old}} \cup R_{\text{new}}$$
  - Xóa bỏ trạng thái $q$ cùng toàn bộ các cung gắn với $q$.
- **Bước 3:** Lặp lại Bước 2 cho đến khi đồ thị chỉ còn đúng 2 trạng thái $q_s \to q_f$.
- **Bước 4:** Nhãn duy nhất trên cung $q_s \to q_f$ chính là biểu thức chính quy cần tìm! *(Nếu không có cung nào đi tới $q_f$ thì kết quả là $\emptyset$.)*

#### Ví dụ mẫu 1 (Slide 105–138): GNFA tổng quát 2 trạng thái $q_1, q_2$
- **Đề bài:** $q_1$ (start), $q_2$ (accept), các cung: $q_1 \xrightarrow{R_{11}} q_1$, $q_1 \xrightarrow{R_{12}} q_2$, $q_2 \xrightarrow{R_{21}} q_1$, $q_2 \xrightarrow{R_{22}} q_2$.
- **Bước 1:** Thêm $q_s \xrightarrow{\varepsilon} q_1$ và $q_2 \xrightarrow{\varepsilon} q_f$ (bỏ chấp nhận ở $q_2$).
- **Bước 2 — Khử $q_1$:** Các trạng thái đi vào $q_1$ là $\{q_s, q_2\}$; trạng thái đi ra từ $q_1$ là $\{q_2\}$; vòng khuyên tại $q_1$ là $R_{11}$. Có $2 \times 1 = 2$ cặp cần nối tắt:
  1. Cặp $(q_s, q_2)$: tạo cung $q_s \xrightarrow{\varepsilon R_{11}^* R_{12}} q_2 \equiv R_{11}^* R_{12}$.
  2. Cặp $(q_2, q_2)$: tạo vòng khuyên mới $q_2 \xrightarrow{R_{21} R_{11}^* R_{12}} q_2$. Gộp với vòng khuyên cũ $R_{22}$ tại $q_2$ thành: $R_{22} \cup R_{21} R_{11}^* R_{12}$.
  - Xóa $q_1$.
- **Bước 3 — Khử $q_2$:** Chỉ còn 1 cặp $(q_s, q_f)$ đi qua $q_2$ với vòng khuyên $R_{\text{stay}} = R_{22} \cup R_{21} R_{11}^* R_{12}$:
  - Tạo cung $q_s \to q_f$ mang nhãn:
    $$(R_{11}^* R_{12})(R_{22} \cup R_{21} R_{11}^* R_{12})^* \varepsilon = R_{11}^* R_{12}(R_{22} \cup R_{21} R_{11}^* R_{12})^*$$

#### Ví dụ mẫu 2 (Áp dụng cụ thể trên DFA số `0, 1`): Chuyển DFA nhận chuỗi có số `1` lẻ sang RE
- **DFA:** $q_0$ (start), $q_1$ (accept); $q_0 \xrightarrow{0} q_0,\; q_0 \xrightarrow{1} q_1,\; q_1 \xrightarrow{0} q_1,\; q_1 \xrightarrow{1} q_0$.
- Áp dụng trực tiếp công thức từ Ví dụ 1 (với $R_{11} = 0,\; R_{12} = 1,\; R_{21} = 1,\; R_{22} = 0$):
  1. Thêm $q_s \xrightarrow{\varepsilon} q_0$ và $q_1 \xrightarrow{\varepsilon} q_f$.
  2. Khử $q_0$:
     - $q_s \to q_1$: $\varepsilon 0^* 1 = 0^* 1$.
     - $q_1 \to q_1$: vòng khuyên mới $1 0^* 1$, gộp vòng khuyên cũ $0$ thành $0 \cup 1 0^* 1$.
  3. Khử $q_1$:
     - $q_s \to q_f$: $0^* 1 (0 \cup 1 0^* 1)^* \varepsilon = \mathbf{0^* 1 (0 \cup 1 0^* 1)^*}$.
- *Kiểm tra nhanh:* `1` $\checkmark$, `010` $\checkmark$, `111` $\checkmark$, `00` (không khớp) $\checkmark$, `11` (không khớp) $\checkmark$.

---

## 7. Checklist & Các bẫy mất điểm khi thi tự luận Chương 2

1. **Vẽ DFA thiếu cung chuyển hoặc quên Trap State:** Đếm nhanh: DFA có $|Q|$ trạng thái và $|\Sigma|$ ký tự thì **mỗi đỉnh bắt buộc có đúng $|\Sigma|$ mũi tên đi ra** (tổng số nhãn đi ra = $|Q| \times |\Sigma|$).
2. **Đảo trạng thái chấp nhận trực tiếp trên NFA để lấy phần bù:** Sai hoàn toàn! Phải chuyển NFA $\to$ DFA trước rồi mới đảo $F \to Q - F$.
3. **Quên $\varepsilon\text{-closure}$ khi biến đổi `NFA-ε` $\to$ DFA:**
   - Quên lấy $\varepsilon\text{-closure}(q_0)$ làm trạng thái đầu.
   - Quên lấy $\varepsilon\text{-closure}$ **SAU KHI** đi qua cung ký tự $a$ (nhịp 2).
   - Quên thêm dòng trạng thái chết $\Phi$ khi tập đích rỗng.
4. **Quên cặp tự nối $(q_i, q_i)$ trong State Elimination:** Khi khử một trạng thái $q$, nếu một trạng thái $p$ vừa có cung đi **vào** $q$ vừa có cung đi **từ** $q$ quay lại $p$, bắt buộc phải sinh **vòng khuyên mới trên $p$**!
5. **Quên dấu ngoặc khi gộp phép hợp trước khi lấy sao Kleene:** $R_{\text{old}} \cup R_{\text{new}}$ khi đặt dưới dấu `*` phải viết là $(R_{\text{old}} \cup R_{\text{new}})^*$, nếu bỏ ngoặc thành $R_{\text{old}} \cup R_{\text{new}}^*$ sẽ sai hoàn toàn thứ tự ưu tiên!
6. **Phân biệt rõ $\emptyset$, $\varepsilon$, $\{\varepsilon\}$:** $\emptyset^* = \{\varepsilon\}$, còn $\emptyset \cdot R = \emptyset$.
