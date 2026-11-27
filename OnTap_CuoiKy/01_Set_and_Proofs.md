# Chương 1: Tập hợp, Quan hệ & Chứng minh hình thức (Sets and Proofs)

> **Nguồn bài giảng:** [1 - Set and Proofs.pdf](file:///d:/CTU_SubjectFile/CT287/1%20-%20Set%20and%20Proofs.pdf) (GV Lâm Hoài Bảo – SE Dept, CICT)  
> **Mục tiêu ôn thi tự luận:** Nắm chắc định nghĩa hình thức về tập hợp, tích Descartes, quan hệ tương đương và trình bày chặt chẽ 4 phương pháp chứng minh cốt lõi: **Suy diễn (Deductive)**, **Phản chứng (Contradiction)**, **Phản ví dụ (Counterexample)** và **Quy nạp toán học (Induction)**.

---

## 1. Bối cảnh mở đầu: Lý thuyết Otomat (Automata Theory)

- **Lý thuyết Otomat (*Automata Theory*):** Nghiên cứu các **thiết bị tính toán trừu tượng** (*abstract computing devices*).
  - Thập niên 1930: Alan Turing đề xuất mô hình máy tính trừu tượng (Turing Machine).
  - Thập niên 1940–1950: Nghiên cứu nền tảng về máy tính cơ bản và máy hữu hạn trạng thái.
- **Vai trò (*Roles*):**
  1. Thiết kế các thành phần phần mềm (*Designing some pieces of software*).
  2. Hiểu và dự đoán kết quả mong đợi khi thực thi (*Understanding expected results from executions*).
  3. Giải quyết vấn đề theo hướng heuristic (*Heuristic problem solving*).
- **4 ứng dụng điển hình (hay hỏi câu lý thuyết ngắn):**
  1. Kiểm chứng mạch số (*Verifying circuits*).
  2. Phân tích từ vựng trong trình biên dịch (*Lexical analysis*).
  3. Tìm kiếm mẫu trong văn bản (*Text searching*).
  4. Kiểm chứng các hệ thống hữu hạn trạng thái (*Verifying finite state systems* — nền tảng của **Model Checking**).
- **Hai ví dụ minh họa mở đầu trong slide:**
  - **Công tắc (*Switch*):** 2 trạng thái `{off, on}`, đầu vào `Push`. Bảng chuyển trạng thái: `off --Push--> on`, `on --Push--> off`.
  - **Nhận dạng từ khóa `then`:** 5 trạng thái (bắt đầu từ trạng thái rỗng $\to$ `t` $\to$ `th` $\to$ `the` $\to$ `then` là trạng thái kết thúc/chấp nhận).

---

## 2. Lý thuyết Tập hợp (Set Theory)

### 2.1. Định nghĩa & Các phép toán cơ bản
- **Tập hợp (*Set*):** Bộ sưu tập các phần tử **phân biệt** (*unique*) và **không có thứ tự** (*unordered*). Ví dụ: $\{1, 2, 2\} = \{1, 2\} = \{2, 1\}$.
- **Ký hiệu kích thước (lực lượng):** Trong slide dùng $\|S\|$ hoặc $|S|$ để chỉ số phần tử của tập $S$.
  - $S$ là **tập hữu hạn (*finite set*)** $\iff$ tồn tại số nguyên không âm $n$ sao cho $|S| = n$.
  - $S$ là **tập vô hạn (*infinite set*)** $\iff$ $S$ không hữu hạn (không tồn tại số nguyên $p$ nào sao cho $|S| = p$).
- **Các phép toán cơ bản:**
  | Phép toán | Ký hiệu | Định nghĩa hình thức |
  | :--- | :---: | :--- |
  | Thuộc (*Membership*) | $x \in S$ | $x$ là một phần tử của tập $S$ |
  | Tập con (*Subset*) | $A \subseteq B$ | $\forall x, (x \in A \implies x \in B)$ |
  | Tập cha (*Superset*) | $A \supseteq B$ | $B \subseteq A$ |
  | Hai tập bằng nhau | $A = B$ | $A \subseteq B \land B \subseteq A$ |
  | Hợp (*Union*) | $A \cup B$ | $\{x \mid x \in A \lor x \in B\}$ |
  | Giao (*Intersection*) | $A \cap B$ | $\{x \mid x \in A \land x \in B\}$ |
  | Hiệu (*Difference*) | $A - B$ (hoặc $A \setminus B$) | $\{x \mid x \in A \land x \notin B\}$ |
  | Phần bù (*Complement*) của $S$ trong $U$ | $T = \overline{S} = U - S$ | $S \cup T = U \;\land\; S \cap T = \emptyset$ (với $S, T \subseteq U$) |
  | Tập lũy thừa (*Power set*) | $2^A$ hoặc $\mathcal{P}(A)$ | $\{X \mid X \subseteq A\}$, có $|2^A| = 2^{|A|}$ |

### 2.2. Hai cách mô tả tập hợp (*Set Descriptions*)
1. **Liệt kê phần tử (*Listing elements*):**
   - Ví dụ: $\{1, 4, 9, 16, \dots\}$, $\{0, \dots, n\}$, $\mathbb{N} = \{0, 1, 2, \dots\}$.
2. **Mô tả đặc trưng (*Characteristics / Set-builder notation*):**
   $$\{\text{Expression} \mid \text{Property}\}$$
   - Ví dụ (Slide 11): Tập bình phương các số nguyên từ 1 đến 5:
     $$\{x^2 \mid x \in \mathbb{Z} \land 1 \le x \le 5\} = \{1, 4, 9, 16, 25\}$$

### 2.3. Cặp có thứ tự & Tích Descartes (*Cartesian Product*)
- **Cặp có thứ tự (*Ordered pair*):** $(a, b)$ gồm 2 phần tử $a, b$ theo đúng thứ tự xác định:
  - $(a, b) \ne (b, a)$ (khi $a \ne b$).
  - $(a, b) \ne \{a, b\}$ (vì $\{a, b\}$ là cặp không có thứ tự).
- **Tích Descartes của 2 tập $A$ và $B$:**
  $$A \times B := \{(a, b) \mid a \in A \land b \in B\}$$
  - Lực lượng: $|A \times B| = |A| \cdot |B|$.
  - Ví dụ (Slide 12): $\{1, 2, 3\} \times \{a, b\} = \{(1, a), (1, b), (2, a), (2, b), (3, a), (3, b)\}$.

---

## 3. Quan hệ & Quan hệ tương đương (Relations)

### 3.1. Định nghĩa Quan hệ
- Một **quan hệ (*Relation*)** $R$ từ tập $A$ đến tập $B$ là một **tập con bất kỳ của tích Descartes $A \times B$**:
  $$R \subseteq A \times B$$
- Ký hiệu: $(a, b) \in R$ được viết gọn là $aRb$.
- **Ví dụ trong slide (Slide 13):**
  - Cho $A = \{0, 1, 2\}$, $B = \{2, 3\}$. Định nghĩa $(a, b) \in R \iff (a - b) \bmod 2 = 0$.
  - Kiểm tra mọi cặp trong $A \times B$:
    - $(0, 2): (0-2) \bmod 2 = 0 \checkmark$
    - $(0, 3): (0-3) \bmod 2 \ne 0$
    - $(1, 2): (1-2) \bmod 2 \ne 0$
    - $(1, 3): (1-3) \bmod 2 = 0 \checkmark$
    - $(2, 2): (2-2) \bmod 2 = 0 \checkmark$
    - $(2, 3): (2-3) \bmod 2 \ne 0$
  - Kết quả: $R = \{(0, 2), (1, 3), (2, 2)\}$.

### 3.2. Tính chất của quan hệ trên tập $A$ ($R \subseteq A \times A$)

| Tính chất | Định nghĩa hình thức | Cách kiểm tra nhanh | Cách bác bỏ (Phản ví dụ) |
| :--- | :--- | :--- | :--- |
| **Phản xạ (*Reflexive*)** | $\forall a \in A,\; aRa$ | Mọi phần tử $a \in A$ đều có cặp $(a, a) \in R$ | Chỉ ra **1** phần tử $a \in A$ sao cho $(a, a) \notin R$ |
| **Đối xứng (*Symmetric*)** | $\forall a, b \in A,\; (aRb \implies bRa)$ | Hễ có $(a, b) \in R$ thì phải có $(b, a) \in R$ | Chỉ ra **1** cặp $(a, b) \in R$ nhưng $(b, a) \notin R$ |
| **Bắc cầu (*Transitive*)** | $\forall a, b, c \in A,\; (aRb \land bRc \implies aRc)$ | Hễ có $(a, b) \in R$ và $(b, c) \in R$ thì phải có $(a, c) \in R$ | Chỉ ra **1** bộ $a, b, c$ có $(a, b), (b, c) \in R$ nhưng $(a, c) \notin R$ |

- **Quan hệ tương đương (*Equivalence Relation*):** Quan hệ $R$ trên tập $A$ là quan hệ tương đương khi và chỉ khi $R$ thỏa mãn **đồng thời cả 3 tính chất**: Phản xạ, Đối xứng và Bắc cầu.

---

## 4. Bốn phương pháp Chứng minh Hình thức (Formal Proofs)

Đây là phần **trọng tâm ăn điểm tự luận** của Chương 1. Khi gặp đề bài yêu cầu chứng minh hoặc bác bỏ một mệnh đề, hãy xác định đúng loại phương pháp theo bảng sau:

### 4.1. Chứng minh suy diễn trực tiếp (*Deductive Proofs*) & Quy về định nghĩa (*Reduction to Definitions*)

- **Bản chất:** Một dãy các khẳng định đúng liên tiếp dẫn từ **Giả thiết ($H$)** đến **Kết luận ($C$)** ($H \implies P_1 \implies P_2 \implies \dots \implies C$).
- **Kỹ thuật Quy về định nghĩa (*Reduction to definitions*):** Khi chưa biết bắt đầu chứng minh từ đâu, hãy **thay thế toàn bộ các thuật ngữ trong giả thiết và kết luận bằng định nghĩa toán học chính xác của chúng**.
- **Khung trình bày tự luận:**
  1. Giả sử giả thiết $H$ đúng.
  2. Khai triển các thuật ngữ trong $H$ theo định nghĩa (số chẵn $n = 2k$, chia hết $a = bk$, tập hữu hạn $|S| = n$, phần bù $S \cup T = U \land S \cap T = \emptyset$, v.v.).
  3. Biến đổi đại số / suy luận logic từng bước có nêu rõ căn cứ.
  4. Rút ra đúng định nghĩa của kết luận $C$. Kết luận điều phải chứng minh ($\square$).

### 4.2. Chứng minh phản chứng (*Proof by Contradiction*)

- **Bản chất:** Để chứng minh mệnh đề kéo theo *"Nếu $H$ thì $C$"* ($H \implies C$):
  1. Giả sử **$H$ đúng VÀ $C$ sai** ($H \land \neg C$).
  2. Suy luận hợp logic từ giả sử trên để dẫn tới một **mâu thuẫn ($\bot$)** (trái với giả thiết $H$, trái với tiên đề/định lý đã biết, hoặc tạo ra $P \land \neg P$).
  3. Do đó giả sử $\neg C$ là sai $\implies$ Kết luận $C$ phải đúng.

> [!CAUTION]
> **Lưu ý đính chính lỗi đánh máy trong Slide 20 (`1 - Set and Proofs.pdf`):**  
> Slide 20 ghi nhầm *"Starting with C and ¬H"*. **Đừng chép nhầm dòng này khi đi thi!**  
> Quy tắc logic chuẩn (và chính Slide 19 trong cùng file cũng giải theo quy tắc chuẩn) là: để chứng minh $H \implies C$ bằng phản chứng, phải bắt đầu bằng **$H$ và $\neg C$** (giả thiết đúng, phủ định kết luận) rồi suy ra mâu thuẫn.  
> *(Mẹo phân biệt: nếu bắt đầu bằng $\neg C$ và chứng minh $\neg H$, đó là phương pháp **Phản đảo – Proof by Contrapositive**, dựa trên đồng nhất thức $(H \implies C) \equiv (\neg C \implies \neg H)$.)*

### 4.3. Chứng minh bác bỏ bằng Phản ví dụ (*Counterexamples*)

- **Bản chất:** Dùng để **bác bỏ** một mệnh đề toàn xưng dạng $\forall x \in D,\; P(x)$ (hoặc $\forall x, H(x) \implies C(x)$).
- Phủ định của $\forall x, P(x)$ là $\exists x, \neg P(x)$. Do đó chỉ cần chỉ ra **đúng 1 giá trị cụ thể** thỏa mãn giả thiết nhưng làm kết luận **sai** là đủ bác bỏ hoàn toàn mệnh đề.
- **Lưu ý ăn điểm tối đa:** Khi đưa phản ví dụ, phải **thay số kiểm tra rõ ràng** hai ý: (1) giá trị đó thỏa mãn điều kiện/giả thiết, và (2) giá trị đó vi phạm kết luận.

### 4.4. Chứng minh Quy nạp toán học (*Inductive Proofs*)

- **Bản chất:** Dùng để chứng minh mệnh đề $S(n)$ đúng với mọi số nguyên $n \ge n_0$ (thường $n_0 = 0$ hoặc $n_0 = 1$).
- **Khung trình bày tự luận chuẩn (3 bước bắt buộc):**
  1. **Bước cơ sở (*Base Case*):** Kiểm tra trực tiếp $S(n_0)$ đúng bằng cách tính riêng Vế trái (VT) và Vế phải (VP) tại $n = n_0$, rồi chỉ ra $\text{VT} = \text{VP}$.
  2. **Giả thiết quy nạp (*Inductive Hypothesis – IH*):** Giả sử $S(k)$ đúng với một số nguyên $k \ge n_0$ bất kỳ (ghi rõ biểu thức của $S(k)$).
  3. **Bước quy nạp (*Inductive Step*):** Chứng minh $S(k+1)$ đúng. Biến đổi biểu thức của $S(k+1)$ sao cho xuất hiện $S(k)$, áp dụng giả thiết quy nạp (ghi chú rõ *"theo giả thiết quy nạp"*), rồi rút gọn về đúng dạng của $S(k+1)$.
  4. **Kết luận:** Theo nguyên lý quy nạp toán học, $S(n)$ đúng với mọi $n \ge n_0$.

> [!TIP]
> **Mở rộng sang Quy nạp mạnh (*Strong Induction*) & Quy nạp cấu trúc (*Structural Induction*):**  
> Trong các chương sau (chứng minh DFA, CFG, Expression Tree), bạn có thể cần **Quy nạp mạnh** (giả sử $S(j)$ đúng với mọi $n_0 \le j \le k$, chứng minh $S(k+1)$ đúng) — đặc biệt khi bài toán tách chuỗi/cây thành 2 phần nhỏ hơn có kích thước bất kỳ $\le k$ (ví dụ chứng minh tính đầy đủ của CFG cho ngôn ngữ số `0` = số `1`).

---

## 5. Bài tập Tự luận Mẫu & Lời giải Chi tiết

### Bài 1 (Slide 16 – Suy diễn + Quy nạp): Chứng minh Định lý 1 và Định lý 2
- **Định lý 1:** Với mọi số nguyên $x \ge 4$, chứng minh $2^x \ge x^2$.
- **Định lý 2:** Nếu $x$ là tổng bình phương của 4 số nguyên dương, chứng minh $2^x \ge x^2$.

**Lời giải mẫu:**
- **Chứng minh Định lý 1 (bằng Quy nạp toán học với $n_0 = 4$):**
  - *Bước cơ sở ($x = 4$):* $\text{VT} = 2^4 = 16$, $\text{VP} = 4^2 = 16 \implies 16 \ge 16$ (Đúng).
  - *Giả thiết quy nạp:* Giả sử mệnh đề đúng với $x = k \ge 4$, tức là $2^k \ge k^2$.
  - *Bước quy nạp:* Ta cần chứng minh $2^{k+1} \ge (k+1)^2$.
    - Ta có: $2^{k+1} = 2 \cdot 2^k \ge 2k^2$ (theo giả thiết quy nạp).
    - Ta cần chứng minh $2k^2 \ge (k+1)^2 \iff 2k^2 \ge k^2 + 2k + 1 \iff k^2 - 2k - 1 \ge 0 \iff (k-1)^2 \ge 2$.
    - Vì $k \ge 4 \implies k - 1 \ge 3 \implies (k-1)^2 \ge 9 \ge 2$ (Luôn đúng).
    - Suy ra $2^{k+1} \ge 2k^2 \ge (k+1)^2$.
  - *Kết luận:* Theo nguyên lý quy nạp, $2^x \ge x^2$ với mọi số nguyên $x \ge 4$. $\square$

- **Chứng minh Định lý 2 (Suy diễn trực tiếp từ Định lý 1):**
  - Giả sử $x = a^2 + b^2 + c^2 + d^2$ với $a, b, c, d$ là 4 số nguyên dương.
  - Vì $a, b, c, d \in \mathbb{Z}^+$, ta có $a \ge 1, b \ge 1, c \ge 1, d \ge 1$.
  - Suy ra $a^2 \ge 1, b^2 \ge 1, c^2 \ge 1, d^2 \ge 1$.
  - Cộng vế theo vế: $x = a^2 + b^2 + c^2 + d^2 \ge 1 + 1 + 1 + 1 = 4$, và rõ ràng $x \in \mathbb{Z}$.
  - Áp dụng **Định lý 1** với số nguyên $x \ge 4$, suy ra $2^x \ge x^2$. $\square$

---

### Bài 2 (Slide 17 & 19 – Quy về định nghĩa + Phản chứng): Chứng minh Định lý 3
- **Đề bài:** Cho $S$ là một tập con hữu hạn của tập vô hạn $U$. Gọi $T$ là phần bù của $S$ trong $U$. Chứng minh rằng $T$ là tập vô hạn.

**Lời giải mẫu:**
1. **Quy các giả thiết về định nghĩa:**
   - $S$ hữu hạn $\implies$ tồn tại số nguyên $n \ge 0$ sao cho $|S| = n$.
   - $U$ vô hạn $\implies$ không tồn tại số nguyên $p$ nào sao cho $|U| = p$.
   - $T$ là phần bù của $S$ trong $U$ $\implies S \cup T = U$ và $S \cap T = \emptyset$.
2. **Chứng minh bằng phản chứng:**
   - Giả sử ngược lại kết luận là sai, tức là **$T$ là tập hữu hạn**.
   - Theo định nghĩa tập hữu hạn, tồn tại một số nguyên $m \ge 0$ sao cho $|T| = m$.
   - Vì $S \cup T = U$ và $S \cap T = \emptyset$ (hai tập rời nhau), số phần tử của $U$ bằng tổng số phần tử của $S$ và $T$:
     $$|U| = |S| + |T| = n + m$$
   - Vì $n, m$ là các số nguyên không âm nên $p = n + m$ cũng là một số nguyên. Điều này suy ra $U$ là tập hữu hạn — **mâu thuẫn** với giả thiết $U$ là tập vô hạn!
3. **Kết luận:** Giả sử phản chứng là sai. Do đó $T$ phải là tập vô hạn. $\square$

---

### Bài 3 (Slide 24 – Quy nạp): Chứng minh công thức tổng bình phương
- **Đề bài:** Chứng minh rằng với mọi số nguyên $n \ge 0$:
  $$\sum_{i=0}^{n} i^2 = \frac{n(n+1)(2n+1)}{6}$$

**Lời giải mẫu:**
- **Bước cơ sở ($n = 0$):**
  - $\text{VT} = \sum_{i=0}^{0} i^2 = 0^2 = 0$.
  - $\text{VP} = \frac{0(0+1)(2\cdot 0+1)}{6} = 0$.
  - $\text{VT} = \text{VP} \implies S(0)$ đúng.
- **Giả thiết quy nạp:** Giả sử $S(k)$ đúng với một số nguyên $k \ge 0$, nghĩa là:
  $$\sum_{i=0}^{k} i^2 = \frac{k(k+1)(2k+1)}{6}$$
- **Bước quy nạp:** Ta chứng minh $S(k+1)$ đúng, tức là cần chỉ ra:
  $$\sum_{i=0}^{k+1} i^2 = \frac{(k+1)(k+2)(2k+3)}{6}$$
  Biến đổi vế trái:
  $$\begin{aligned}
  \sum_{i=0}^{k+1} i^2 &= \left(\sum_{i=0}^{k} i^2\right) + (k+1)^2 \\
  &= \frac{k(k+1)(2k+1)}{6} + (k+1)^2 \quad \text{(theo giả thiết quy nạp)} \\
  &= \frac{(k+1)\big[k(2k+1) + 6(k+1)\big]}{6} \\
  &= \frac{(k+1)(2k^2 + 7k + 6)}{6} \\
  &= \frac{(k+1)(k+2)(2k+3)}{6} = \text{VP}
  \end{aligned}$$
- **Kết luận:** Theo nguyên lý quy nạp toán học, công thức đúng với mọi số nguyên $n \ge 0$. $\square$

---

### Bài 4 (Slide 22 – Phản ví dụ): Bác bỏ các mệnh đề sai
1. **Mệnh đề A:** *"Mọi số nguyên tố đều là số lẻ."*
   - **Bác bỏ:** Chọn phản ví dụ $x = 2$. Ta thấy $2$ là số nguyên tố (chỉ chia hết cho $1$ và chính nó, $2 > 1$), nhưng $2$ là số chẵn (không phải số lẻ). Vậy mệnh đề A sai.
2. **Mệnh đề B:** *"Không tồn tại cặp số nguyên $(a, b)$ nào thỏa mãn $a \bmod b = b \bmod a$."*
   - **Bác bỏ:** Chọn phản ví dụ $a = 2, b = 2$ (cả hai đều là số nguyên dương). Khi đó $a \bmod b = 2 \bmod 2 = 0$ và $b \bmod a = 2 \bmod 2 = 0 \implies a \bmod b = b \bmod a$. Vậy mệnh đề B sai.

---

### Bài 5 (Dạng thi hay gặp – Kiểm tra Quan hệ tương đương)
- **Đề bài:** Trên tập số nguyên $\mathbb{Z}$, xét quan hệ $R$ định nghĩa bởi: $aRb \iff (a - b)$ chia hết cho $3$ (tức $a \equiv b \pmod 3$). Chứng minh $R$ là một quan hệ tương đương trên $\mathbb{Z}$.

**Lời giải mẫu:**
Ta kiểm tra lần lượt 3 tính chất trên $\mathbb{Z}$:
1. **Tính phản xạ (*Reflexive*):** Với mọi $a \in \mathbb{Z}$, ta có $a - a = 0 = 3 \cdot 0$ chia hết cho $3$. Suy ra $aRa$. Vậy $R$ có tính phản xạ.
2. **Tính đối xứng (*Symmetric*):** Giả sử $a, b \in \mathbb{Z}$ và $aRb$. Theo định nghĩa, tồn tại $k \in \mathbb{Z}$ sao cho $a - b = 3k$. Khi đó $b - a = -(a - b) = 3(-k)$ với $-k \in \mathbb{Z}$, nên $(b - a)$ chia hết cho $3$. Suy ra $bRa$. Vậy $R$ có tính đối xứng.
3. **Tính bắc cầu (*Transitive*):** Giả sử $a, b, c \in \mathbb{Z}$ thỏa $aRb$ và $bRc$. Khi đó tồn tại $k, m \in \mathbb{Z}$ sao cho $a - b = 3k$ và $b - c = 3m$. Cộng hai đẳng thức:
   $$a - c = (a - b) + (b - c) = 3k + 3m = 3(k + m)$$
   Vì $k + m \in \mathbb{Z}$ nên $(a - c)$ chia hết cho $3$, suy ra $aRc$. Vậy $R$ có tính bắc cầu.

Vì $R$ thỏa mãn cả 3 tính chất phản xạ, đối xứng và bắc cầu nên $R$ là một **quan hệ tương đương** trên $\mathbb{Z}$. $\square$

---

### Bài 6 (Dạng thi hay gặp – Chứng minh đẳng thức tập hợp bằng 2 chiều $\subseteq$)
- **Đề bài:** Chứng minh luật De Morgan cho tập hợp: $\overline{A \cup B} = \overline{A} \cap \overline{B}$ (trong tập vũ trụ $U$).

**Lời giải mẫu:**
Để chứng minh hai tập bằng nhau, ta chứng minh $x \in \overline{A \cup B} \iff x \in \overline{A} \cap \overline{B}$ với mọi $x \in U$:
$$\begin{aligned}
x \in \overline{A \cup B} &\iff x \notin (A \cup B) && \text{(định nghĩa phần bù)} \\
&\iff \neg(x \in A \lor x \in B) && \text{(định nghĩa phép hợp)} \\
&\iff (x \notin A) \land (x \notin B) && \text{(luật De Morgan logic)} \\
&\iff (x \in \overline{A}) \land (x \in \overline{B}) && \text{(định nghĩa phần bù)} \\
&\iff x \in (\overline{A} \cap \overline{B}) && \text{(định nghĩa phép giao)}
\end{aligned}$$
Suy ra $\overline{A \cup B} = \overline{A} \cap \overline{B}$. $\square$

---

## 6. Những lỗi mất điểm thường gặp khi làm bài tự luận Chương 1

1. **Nhầm lẫn $(a, b)$ với $\{a, b\}$:** Trong tích Descartes và quan hệ, thứ tự cực kỳ quan trọng; $(1, 2) \ne (2, 1)$.
2. **Dùng ví dụ cụ thể để chứng minh mệnh đề $\forall$:** Thử $n = 1, 2, 3$ chỉ giúp kiểm tra, **không phải chứng minh**. Phản ví dụ chỉ dùng để *bác bỏ*, không dùng để *chứng minh đúng*.
3. **Quên bước cơ sở hoặc không chỉ rõ nơi áp dụng giả thiết quy nạp:** Khi chứng minh quy nạp, thiếu bước cơ sở $n = n_0$ sẽ bị trừ nặng (hoặc 0 điểm phần logic).
4. **Nhầm giả sử phản chứng:** Để chứng minh $H \implies C$, phải giả sử $H \land \neg C$ (không phải $C \land \neg H$ như lỗi typo trong slide 20).
5. **Chứng minh tính chất quan hệ thiếu lượng từ:** Không chỉ kiểm tra 1–2 phần tử mà phải chứng minh tổng quát cho mọi $a, b, c \in A$.
