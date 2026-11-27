# Tổng quan Ôn thi Tự luận Cuối kỳ – CT287 (Kiểm chứng Mô hình)

> **Bộ tài liệu ôn tập tổng hợp từ toàn bộ slide bài giảng trong thư mục CT287**, được biên soạn theo đúng **5 miền kiến thức thi chính**:
> 1. **Set and Proofs**
> 2. **Regular Expression (DFA, NFA, NFA-ε, RE)**
> 3. **Context-Free Grammar (CFG) – Parser (Top-Down / LL(1))**
> 4. **Expression Trees (Cây biểu thức / AST)**
> 5. **Turing Machine**

---

## 1. Mục lục Bộ Tài liệu Ôn tập

| Chương | Tài liệu ôn tập | Nguồn slide bài giảng | Trọng tâm thi tự luận |
| :-: | :--- | :--- | :--- |
| **01** | [01_Set_and_Proofs.md](file:///d:/CTU_SubjectFile/CT287/OnTap_CuoiKy/01_Set_and_Proofs.md) | [1 - Set and Proofs.pdf](file:///d:/CTU_SubjectFile/CT287/1%20-%20Set%20and%20Proofs.pdf) | Tập hợp, tích Descartes, quan hệ tương đương, chứng minh **Suy diễn**, **Phản chứng**, **Phản ví dụ**, **Quy nạp** |
| **02** | [02_Finite_Automata_and_Regular_Expressions.md](file:///d:/CTU_SubjectFile/CT287/OnTap_CuoiKy/02_Finite_Automata_and_Regular_Expressions.md) | [2 - Finite Automata.pdf](file:///d:/CTU_SubjectFile/CT287/2%20-%20Finite%20Automata.pdf), [3 - Finite Automata 2.pdf](file:///d:/CTU_SubjectFile/CT287/3%20-%20Finite%20Automata%202.pdf), [4 - Finite Automata 3.pdf](file:///d:/CTU_SubjectFile/CT287/4%20-%20Finite%20Automata%203.pdf), [5 - Regular expression.pdf](file:///d:/CTU_SubjectFile/CT287/5%20-%20Regular%20expression.pdf) | Thiết kế DFA/NFA/RE, phép bù DFA, **NFA $\to$ DFA** (*Subset Construction*), **NFA-$\varepsilon$ $\to$ DFA** ($\varepsilon$-closure), **RE $\to$ NFA-$\varepsilon$** (*Thompson*), **NFA/DFA $\to$ RE** (*State Elimination*) |
| **03** | [03_CFG_and_Top_Down_Parsing.md](file:///d:/CTU_SubjectFile/CT287/OnTap_CuoiKy/03_CFG_and_Top_Down_Parsing.md) | [6a.pdf](file:///d:/CTU_SubjectFile/CT287/6a.pdf), [Top down parsing.pdf](file:///d:/CTU_SubjectFile/CT287/Top%20down%20parsing.pdf), [SDD.md](file:///d:/CTU_SubjectFile/CT287/SDD.md) | Thiết kế CFG, dẫn xuất trái nhất, **Consistency & Completeness**, BFS/DFS/Left Recursion, **Khử đệ quy trái & Rút nhân tử trái**, tính **`FIRST`/`FOLLOW`**, lập bảng **`LL(1)`** & **Stack Trace** |
| **04** | [04_Expression_Trees.md](file:///d:/CTU_SubjectFile/CT287/OnTap_CuoiKy/04_Expression_Trees.md) | [Top down parsing.pdf](file:///d:/CTU_SubjectFile/CT287/Top%20down%20parsing.pdf), [SDD.md](file:///d:/CTU_SubjectFile/CT287/SDD.md) | Phân biệt **Parse Tree vs. Expression Tree (AST)**, độ ưu tiên & tính kết hợp, dựng cây từ Infix/Postfix/Prefix, duyệt **Pre/In/Post-order**, định giá Post-order |
| **05** | [05_Turing_Machine.md](file:///d:/CTU_SubjectFile/CT287/OnTap_CuoiKy/05_Turing_Machine.md) | [TM.pdf](file:///d:/CTU_SubjectFile/CT287/TM.pdf) | Phân cấp ngôn ngữ, lập trình TM theo **6 lệnh CS103** (`Move`, `Write`, `Goto`, `Return`, `If`, `If Not`), kỹ thuật `Blank` vs `'x'`, hợp thành TM, đối chiếu **7-tuple Sipser**, Decider vs. Recognizer |

---

## 2. Bức tranh Tổng thể: So sánh các Mô hình Tính toán (Câu lý thuyết tổng hợp)

```mermaid
flowchart LR
    M1["1. Sets & Proofs<br/>(Nền tảng toán học)"] --> M2["2. DFA / NFA / RE<br/>(Bộ nhớ hữu hạn)"]
    M2 -->|"Không đếm vô hạn được<br/>(vd: 0^n 1^n)"| M3["3. CFG & LL(1) Parser<br/>(Đệ quy / Ngăn xếp)"]
    M3 -->|"Lược bỏ biến & ngoặc"| M4["4. Expression Trees<br/>(AST & Định giá)"]
    M3 -->|"Không đếm 3 biến được<br/>(vd: a^n b^n c^n)"| M5["5. Turing Machine<br/>(Băng vô hạn 2 chiều)"]
```

| Tiêu chí | Finite Automata (DFA / NFA / RE) | Context-Free Grammar (CFG / Parser) | Turing Machine (TM) |
| :--- | :--- | :--- | :--- |
| **Lớp ngôn ngữ** | Ngôn ngữ chính quy (*Regular*) | Ngôn ngữ phi ngữ cảnh (*CFL*) | Ngôn ngữ Turing-nhận dạng / khả quyết |
| **Bộ nhớ** | Hữu hạn (chỉ nhớ trạng thái hiện tại) | Vô hạn dạng ngăn xếp (*LIFO / đệ quy*) | **Băng vô hạn 2 chiều** đọc & ghi tùy ý |
| **Ví dụ điển hình** | $(a\cup b)^*aa(a\cup b)^*$, số `b` mod 3 = 2, email | $0^n 1^n$, Palindrome, `#0 = #1`, biểu thức toán học | $a^n b^n c^n$, $ww$, số Fibonacci, mọi thuật toán |
| **Không làm được** | $0^n 1^n$, ngoặc cân bằng | $a^n b^n c^n$, $ww$ | Bài toán bất khả quyết (*Halting Problem*) |
| **Ứng dụng chính** | Phân tích từ vựng (*Lexer*), tìm kiếm văn bản, kiểm chứng mạch/hệ hữu hạn | Phân tích cú pháp (*Parser*), dựng Parse Tree / Expression Tree | Mô hình hóa máy tính tổng quát, nghiên cứu ranh giới khả tính & khả quyết |

---

## 3. Tờ Công thức & Thuật toán Nhớ Nhanh (Cheat Sheet trước giờ thi)

### 3.1. Set & Proofs
- **Quan hệ tương đương trên $A$:** Phản xạ ($\forall a, aRa$) + Đối xứng ($aRb \implies bRa$) + Bắc cầu ($aRb \land bRc \implies aRc$).
- **Phản chứng ($H \implies C$):** Giả sử **$H$ đúng và $\neg C$ đúng** $\implies$ suy ra mâu thuẫn. *(Nhớ: Slide 20 ghi nhầm `C and ¬H`!)*
- **Quy nạp ($n \ge n_0$):** (1) Kiểm tra cơ sở $S(n_0)$; (2) Giả sử $S(k)$ đúng; (3) Chứng minh $S(k+1)$ đúng.

### 3.2. DFA, NFA, NFA-$\varepsilon$, RE
- **Phép bù DFA:** Đảo $F \to Q - F$ (CHỈ đúng cho DFA đủ cung & có trap state; KHÔNG dùng trực tiếp cho NFA).
- **NFA $\to$ DFA:** $q_0^* = \{q_0\}$; $\delta^*(S, a) = \bigcup_{q \in S}\delta(q, a)$; chấp nhận nếu $S \cap F \ne \emptyset$.
- **NFA-$\varepsilon$ $\to$ DFA:** $q_0' = \varepsilon\text{-closure}(q_0)$; $\delta'(S, a) = \varepsilon\text{-closure}\!\left(\bigcup_{q \in S}\delta(q, a)\right)$; chấp nhận nếu $S \cap F \ne \emptyset$.
- **Thứ tự ưu tiên RE:** `()` $>$ `*` (`+`, `?`) $>$ nối ($R_1 R_2$) $>$ hợp ($\cup$). Đặc biệt: **$\emptyset^0 = \emptyset^* = \{\varepsilon\} \ne \emptyset$**.
- **State Elimination (GNFA):** Thêm $q_s \xrightarrow{\varepsilon} q_0$, nối mọi $q_{\text{acc}} \xrightarrow{\varepsilon} q_f$. Khi khử $q$, với mọi cặp $(q_{\text{in}}, q_{\text{out}})$ (kể cả $q_{\text{in}} = q_{\text{out}}$):
  $$R_{\text{new}} = R_{\text{old}} \;\cup\; (R_{\text{in}})(R_{\text{stay}})^*(R_{\text{out}})$$

### 3.3. CFG & LL(1) Parser
- **Chứng minh $L(G) = L$:** Đủ 2 chiều: **Consistency** ($L(G) \subseteq L$) + **Completeness** ($L \subseteq L(G)$).
- **Khử đệ quy trái:** $A \to A\alpha \mid \beta \;\implies\; A \to \beta A',\; A' \to \alpha A' \mid \varepsilon$.
- **Rút nhân tử trái:** $A \to \alpha\beta_1 \mid \alpha\beta_2 \;\implies\; A \to \alpha A',\; A' \to \beta_1 \mid \beta_2$.
- **Tính `FOLLOW` (3 quy tắc, KHÔNG BAO GIỜ chứa $\varepsilon$):**
  1. `$` $\in \text{FOLLOW}(S)$.
  2. $A \to \alpha B \beta \implies \text{FIRST}^*(\beta) - \{\varepsilon\} \subseteq \text{FOLLOW}(B)$.
  3. $A \to \alpha B$ hoặc ($A \to \alpha B \beta$ với $\varepsilon \in \text{FIRST}^*(\beta)$) $\implies \text{FOLLOW}(A) \subseteq \text{FOLLOW}(B)$.
- **Điền bảng `LL(1)` cho luật $A \to \alpha$:**
  - Đặt vào $T[A, t]$ với mọi $t \in \text{FIRST}^*(\alpha) - \{\varepsilon\}$.
  - Nếu $\varepsilon \in \text{FIRST}^*(\alpha)$: đặt vào $T[A, b]$ với mọi $b \in \text{FOLLOW}(A)$ (kể cả `$`).
  - Văn phạm là `LL(1)` $\iff$ mọi ô có **nhiều nhất 1 luật**.

### 3.4. Expression Trees
- **Độ ưu tiên (cao $\to$ thấp):** `()` $>$ `^` (phải) $>$ unary `-` (phải) $>$ `*`, `/` (trái) $>$ `+`, `-` (trái).
- **3 phép duyệt:** Pre-order (`N-L-R` $\to$ Prefix) | In-order (`L-N-R` $\to$ Infix có ngoặc) | Post-order (`L-R-N` $\to$ Postfix & **Evaluation**).
- **Dựng cây từ Postfix (Stack):** Gặp toán tử hai ngôi $\implies$ pop lần 1 là **`right`**, pop lần 2 là **`left`**!

### 3.5. Turing Machine
- **6 lệnh CS103:** `Move Left|Right`, `Write <sym>|Blank`, `Goto <label>`, `Return True|False`, `If <sym> <cmd>`, `If Not <sym> <cmd>`.
- **Nguyên tắc vàng:** Xóa ở **hai đầu** mới dùng `Write Blank`; gạch **ở giữa chuỗi** bắt buộc dùng `'x'`, `'y'` và luôn chặn `If Blank Return False` trong vòng lặp quét.

---

## 4. Đề Ôn tập Tự luận Mô phỏng Cuối kỳ (5 câu – Tự kiểm tra)

Hãy tự giải trên giấy trong 75–90 phút, sau đó đối chiếu với gợi ý đáp án bên dưới:

- **Câu 1 (Sets & Proofs – 2đ):**
  a) Cho quan hệ $R$ trên $\mathbb{Z}$ định nghĩa bởi $aRb \iff (a + b)$ là số chẵn. Chứng minh $R$ là quan hệ tương đương.  
  b) Chứng minh bằng quy nạp toán học: với mọi $n \ge 1$, $\sum_{i=1}^{n} (2i - 1) = n^2$.
- **Câu 2 (FA & RE – 2.5đ):**
  Cho NFA-$\varepsilon$ trên $\Sigma = \{a, b\}$ gồm $Q = \{q_0, q_1, q_2\}$, start $q_0$, $F = \{q_2\}$ với các cung: $q_0 \xrightarrow{a} q_0$, $q_0 \xrightarrow{\varepsilon} q_1$, $q_1 \xrightarrow{b} q_1$, $q_1 \xrightarrow{a} q_2$, $q_2 \xrightarrow{b} q_2$.  
  a) Chuyển NFA-$\varepsilon$ trên thành DFA tương đương (ghi rõ bảng $\varepsilon\text{-closure}$ và bảng chuyển trạng thái).  
  b) Dùng thuật toán Khử trạng thái (*State Elimination*) tìm biểu thức chính quy tương đương.
- **Câu 3 (CFG & LL(1) Parser – 2.5đ):**
  Cho văn phạm $G$:
  $$S \to S + A \mid A, \qquad A \to a A \mid b$$
  a) Khử đệ quy trái của $G$ để thu được văn phạm $G'$.  
  b) Tính tập `FIRST`, `FOLLOW` và lập bảng phân tích `LL(1)` cho $G'$.  
  c) Chạy vết ngăn xếp (*Stack Trace*) kiểm tra chuỗi `a b + b`.
- **Câu 4 (Expression Trees – 1.5đ):**
  Cho biểu thức trung tố: `18 / 3 / 2 + 2 ^ 3 ^ 2 - 4 * 5`.  
  a) Vẽ Expression Tree đúng độ ưu tiên và tính kết hợp.  
  b) Viết biểu thức dạng Postfix (RPN) và Prefix.  
  c) Tính giá trị biểu thức theo thứ tự Post-order.
- **Câu 5 (Turing Machine – 1.5đ):**
  Viết chương trình Máy Turing (theo bộ 6 lệnh CS103) nhận dạng ngôn ngữ $L = \{a^n b^n \mid n \ge 1\}$ *(lưu ý: $n \ge 1$, tức **từ chối** chuỗi rỗng $\varepsilon$!)*. Trình bày vết chạy trên chuỗi `aabb` và `aab`.

### Gợi ý kiểm tra nhanh đáp án
1. **Câu 1:** (a) Phản xạ: $a+a=2a$ chẵn; Đối xứng: $a+b=b+a$; Bắc cầu: $(a+b)+(b+c)=a+c+2b$ chẵn $\implies a+c$ chẵn. (b) Cơ sở $n=1$: $1=1^2$; Quy nạp: $k^2 + (2(k+1)-1) = k^2 + 2k + 1 = (k+1)^2$.
2. **Câu 2:** (a) $\varepsilon\text{-closure}(q_0)=\{q_0,q_1\},\; q_1:\{q_1\},\; q_2:\{q_2\}$. DFA có 6 trạng thái đạt tới: $A=\{q_0,q_1\}$ (`a`$\to\{q_0,q_1,q_2\}=B$, `b`$\to\{q_1\}=C$), $*B=\{q_0,q_1,q_2\}$ (`a`$\to B$, `b`$\to\{q_1,q_2\}=D$), $C=\{q_1\}$ (`a`$\to\{q_2\}=E$, `b`$\to C$), $*D=\{q_1,q_2\}$ (`a`$\to E$, `b`$\to D$), $*E=\{q_2\}$ (`a`$\to\Phi$, `b`$\to E$), $\Phi$ (trap). (b) Kết quả RE: **`a* b* a b*`**.
3. **Câu 3:** (a) $S \to A S',\; S' \to + A S' \mid \varepsilon,\; A \to aA \mid b$. (b) `FIRST(S)=FIRST(A)={a,b}`, `FIRST(S')={+, ε}`; `FOLLOW(S)=FOLLOW(S')={$}`, `FOLLOW(A)={+, $}`. Không có xung đột $\implies$ `LL(1)`. (c) `S $` $\to$ `A S' $` $\to$ `a A S' $` $\xrightarrow{\text{match } a}$ `A S' $` $\to$ `b S' $` $\xrightarrow{\text{match } b}$ `S' $` $\to$ `+ A S' $` $\xrightarrow{\text{match } +}$ `A S' $` $\to$ `b S' $` $\xrightarrow{\text{match } b}$ `S' $` $\to$ `$` $\implies$ **ACCEPT**.
4. **Câu 4:** Nhóm đúng: `(((18 / 3) / 2) + (2 ^ (3 ^ 2))) - (4 * 5)`. Postfix: `18 3 / 2 / 2 3 2 ^ ^ + 4 5 * -`. Prefix: `- + / / 18 3 2 ^ 2 ^ 3 2 * 4 5`. Giá trị: $(3 + 512) - 20 = \mathbf{495}$.
5. **Câu 5:** Chỉ cần tách riêng bước kiểm tra đầu tiên (ví dụ `Init: If Blank Return False`, sau đó rơi vào nhãn `Start:` giống hệt bài $a^n b^n$ ở Chương 5!).
