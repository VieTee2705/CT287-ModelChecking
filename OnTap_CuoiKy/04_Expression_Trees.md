# Chương 4: Cây Biểu thức (Expression Trees) & Cú pháp Biểu thức

> **Liên kết nội dung môn học:** Tiếp nối trực tiếp từ **CFG & Parser** ([6a.pdf](file:///d:/CTU_SubjectFile/CT287/6a.pdf), [Top down parsing.pdf](file:///d:/CTU_SubjectFile/CT287/Top%20down%20parsing.pdf)) và kiến trúc **AST / Expression Tree** của học phần CT287 ([SDD.md](file:///d:/CTU_SubjectFile/CT287/SDD.md), [Huong_Dan_Xay_Dung_CalcCheck_Tu_A_Den_Z.md](file:///d:/CTU_SubjectFile/CT287/Huong_Dan_Xay_Dung_CalcCheck_Tu_A_Den_Z.md)).
>
> **Mục tiêu ôn thi tự luận:** Hiểu rõ cấu trúc Expression Tree (AST), phân biệt **Parse Tree** vs **Expression Tree (AST)**, biết thiết kế CFG phản ánh đúng **độ ưu tiên (*precedence*)** và **tính kết hợp (*associativity*)**, thành thạo **vẽ cây biểu thức** từ biểu thức trung tố/hậu tố/tiền tố, **duyệt cây** (Pre-order / In-order / Post-order), **định giá biểu thức** (*evaluation*), và tránh lỗi kết hợp khi khử đệ quy trái.

---

## 1. Khái niệm Cây Biểu thức (Expression Tree)

### 1.1. Định nghĩa
**Cây biểu thức (*Expression Tree*)** là một cây nhị phân (hoặc cây có gốc nếu có toán tử một ngôi như dấu `-` âm) biểu diễn cấu trúc phân cấp của một biểu thức toán học hoặc logic:
- **Nút lá (*Leaf nodes*):** Chứa các **toán hạng (*operands*)** — hằng số (như `3`, `5.5`) hoặc tên biến (`a`, `b`, `x`, `id`).
- **Nút trong (*Internal nodes*):** Chứa các **toán tử (*operators*)**:
  - **Toán tử hai ngôi (*Binary operator*, ví dụ `+`, `-`, `*`, `/`, `^`):** Có đúng 2 nút con — con trái (*Left operand*) và con phải (*Right operand*).
  - **Toán tử một ngôi (*Unary operator*, ví dụ `-` âm, `not`):** Có 1 nút con duy nhất (*Operand*).
- **Gốc cây (*Root*):** Là phép toán được thực hiện **CUỐI CÙNG** khi tính giá trị biểu thức.
- **Đặc điểm then chốt:** Cây biểu thức **KHÔNG cần lưu dấu ngoặc `(` `)`**, vì thứ tự ưu tiên và nhóm phép toán đã được mã hóa hoàn toàn vào **cấu trúc tầng (độ sâu)** của cây (càng nằm sâu ở dưới thì càng được tính **trước**!).

### 1.2. Phân biệt Parse Tree (Cây phân tích cú pháp) vs. Expression Tree / AST (Cây cú pháp trừu tượng)

Đây là câu hỏi lý thuyết so sánh rất hay xuất hiện trong đề thi tự luận:

| Tiêu chí | Parse Tree (Concrete Syntax Tree – CST) | Expression Tree (Abstract Syntax Tree – AST) |
| :--- | :--- | :--- |
| **Mục đích** | Ghi lại **mọi bước dẫn xuất** theo đúng văn phạm CFG | Lưu gọn **cấu trúc toán học/ngữ nghĩa cốt lõi** để tính toán hoặc sinh mã |
| **Nút trong** | Toàn bộ các **biến (nonterminals)** của CFG (`E`, `E'`, `T`, `T'`, `F`) | Chỉ là các **toán tử** (`+`, `-`, `*`, `/`, `^`, unary `-`) |
| **Nút lá** | Toàn bộ các **terminal** của chuỗi, bao gồm cả dấu ngoặc `(`, `)`, toán tử và thậm chí nút $\varepsilon$ | Chỉ là các **toán hạng** (số, biến `id`) |
| **Độ gọn** | Cồng kềnh, nhiều nút trung gian dư thừa (`E -> T -> F -> id`) | Gọn gàng, tối giản, trực tiếp phục vụ đánh giá (*evaluation*) |
| **Liên hệ** | Sinh ra trực tiếp từ CFG / Parser | Thu được bằng cách **lược bỏ** dấu ngoặc, nút nonterminal trung gian và giữ lại cấu trúc toán tử – toán hạng |

#### Minh họa so sánh trên biểu thức `(3 + 4) * 5`

**1. Expression Tree (AST):** Gọn chỉ gồm 5 nút:
```mermaid
flowchart TD
    R["*"] --> L["+"]
    R --> N5["5"]
    L --> N3["3"]
    L --> N4["4"]
```

**2. Parse Tree (với CFG `E -> E+T | T`, `T -> T*F | F`, `F -> (E) | num`):** Gồm đủ mọi biến `E, T, F` và dấu ngoặc `(`, `)`:
```mermaid
flowchart TD
    E1["E"] --> T1["T"]
    T1 --> T2["T"]
    T1 --> Mul["*"]
    T1 --> F1["F"]
    F1 --> N5["5"]
    T2 --> F2["F"]
    F2 --> LP["("]
    F2 --> E2["E"]
    F2 --> RP[")"]
    E2 --> E3["E"]
    E2 --> Plus["+"]
    E2 --> T3["T"]
    E3 --> T4["T"]
    T4 --> F3["F"]
    F3 --> N3["3"]
    T3 --> F4["F"]
    F4 --> N4["4"]
```

---

## 2. Độ ưu tiên (*Precedence*) & Tính kết hợp (*Associativity*) trong CFG và Expression Tree

### 2.1. Quy ước độ ưu tiên chuẩn (từ CAO đến THẤP)

| Mức ưu tiên | Phép toán | Tính kết hợp (*Associativity*) | Ví dụ phân nhóm đúng |
| :-: | :--- | :--- | :--- |
| **1 (Cao nhất)** | Dấu ngoặc `( E )`, hằng số, biến | — | `(2 + 3) * 4` |
| **2** | Lũy thừa `^` | **Kết hợp PHẢI (*Right-associative*)** | `2 ^ 3 ^ 2` $= 2^{(3^2)} = 2^9 = 512$ |
| **3** | Toán tử một ngôi `-` (âm), `+` | **Kết hợp PHẢI** | `--5 = -(-5) = 5`; `-2 ^ 2 = -(2^2) = -4` *(nếu `^` cao hơn unary `-`)* |
| **4** | Nhân `*`, Chia `/` | **Kết hợp TRÁI (*Left-associative*)** | `12 / 3 / 2` $= (12 / 3) / 2 = 2$ |
| **5 (Thấp nhất)** | Cộng `+`, Trừ `-` | **Kết hợp TRÁI (*Left-associative*)** | `10 - 3 - 2` $= (10 - 3) - 2 = 5$ |

### 2.2. Nguyên tắc mã hóa Độ ưu tiên & Tính kết hợp vào CFG (Khử nhập nhằng!)
Nếu dùng văn phạm ngây thơ $E \to E + E \mid E * E \mid \text{num}$, văn phạm bị **nhập nhằng** (không phân biệt được `2 + 3 * 4` là `(2 + 3) * 4` hay `2 + (3 * 4)`, và không phân biệt `10 - 3 - 2` là `(10 - 3) - 2` hay `10 - (3 - 2)`).

Để thiết kế CFG **không nhập nhằng**, nhớ đúng **2 nguyên tắc vàng**:
1. **Độ ưu tiên (*Precedence*) = phân tầng nonterminal:**
   - Toán tử có **độ ưu tiên THẤP HƠN** đặt ở **tầng CAO HƠN (gần gốc $E$ hơn)** $\implies$ sẽ nằm gần gốc cây hơn và tính sau.
   - Toán tử có **độ ưu tiên CAO HƠN** đặt ở **tầng SÂU HƠN (gần lá hơn)** $\implies$ nằm sâu dưới cây và tính trước.
   - Ví dụ 5 tầng chuẩn (từ `SDD.md`):
     - Tầng 1 (`+`, `-`): $E \to E + T \mid E - T \mid T$
     - Tầng 2 (`*`, `/`): $T \to T * U \mid T / U \mid U$
     - Tầng 3 (unary `-`): $U \to -U \mid P$
     - Tầng 4 (`^`): $P \to A \text{\textasciicircum} U \mid A$
     - Tầng 5 (ngoặc & số): $A \to (E) \mid \text{num}$
2. **Tính kết hợp (*Associativity*) = hướng đệ quy:**
   - **Kết hợp TRÁI** (`+`, `-`, `*`, `/`) $\implies$ dùng **đệ quy TRÁI** ($E \to E - T$): cây nghiêng sang trái $\implies$ `(10 - 3) - 2`.
   - **Kết hợp PHẢI** (`^`, gán `=`) $\implies$ dùng **đệ quy PHẢI** ($P \to A \text{\textasciicircum} P$ hoặc $A \text{\textasciicircum} U$): cây nghiêng sang phải $\implies$ `2 ^ (3 ^ 2)`.

> [!IMPORTANT]
> **Bẫy cực tinh tế khi kết hợp LL(1) Parser với Expression Tree (từ `SDD.md`):**  
> Khi ta khử đệ quy trái $E \to E - T \mid T$ thành dạng `LL(1)` là $E \to T E',\; E' \to - T E' \mid \varepsilon$, cấu trúc luật sinh của $E'$ trở thành **đệ quy phải**!  
> Nếu người cài đặt dựng cây biểu thức một cách ngây thơ theo đúng hình dáng cây Parse Tree của $E'$, biểu thức `10 - 3 - 2` sẽ bị biến thành `10 - (3 - 2) = 9` (**SAI!**).  
> **Cách xử lý đúng:** Khi phân tích $E' \to - T E'$, phải **tạo nút nhị phân `BinaryOp('-', left, right)` ngay sau khi đọc xong `T` (trước khi đệ quy sang `E'` tiếp theo)** — đóng vai trò bộ tích lũy từ trái sang phải (*left-associative accumulator*) để giữ đúng cây `((10 - 3) - 2) = 5`!

---

## 3. Ba phép Duyệt Cây Biểu thức & Ba dạng Ký pháp Biểu thức

Từ một cây biểu thức, 3 phép duyệt cây chuẩn tương ứng trực tiếp với 3 dạng ký pháp biểu thức kinh điển:

| Phép duyệt (*Traversal*) | Thứ tự thăm nút | Ký pháp biểu thức tạo ra | Ví dụ trên `(a + b) * (c - d)` |
| :--- | :--- | :--- | :--- |
| **Tiền thứ tự (*Pre-order*)** | **Gốc $\to$ Trái $\to$ Phải** (`N - L - R`) | **Tiền tố (*Prefix / Polish Notation*)** — không cần ngoặc | `* + a b - c d` |
| **Trung thứ tự (*In-order*)** | **Trái $\to$ Gốc $\to$ Phải** (`L - N - R`) | **Trung tố (*Infix Notation*)** — **phải thêm ngoặc** tại mỗi nút trong để tránh mất độ ưu tiên | `((a + b) * (c - d))` |
| **Hậu thứ tự (*Post-order*)** | **Trái $\to$ Phải $\to$ Gốc** (`L - R - N`) | **Hậu tố (*Postfix / Reverse Polish Notation – RPN*)** — không cần ngoặc | `a b + c d - *` |

> [!TIP]
> **Ghi nhớ cách viết In-order đầy đủ ngoặc (*Fully Parenthesized Infix*):**  
> Khi duyệt In-order một nút toán tử hai ngôi `op(L, R)`:
> 1. In `(`
> 2. Duyệt In-order cây con trái `L`
> 3. In `op`
> 4. Duyệt In-order cây con phải `R`
> 5. In `)`
> *(Với nút lá thì chỉ in giá trị toán hạng, không bọc ngoặc.)*

---

## 4. Thuật toán Xây dựng & Định giá Cây Biểu thức (Dạng bài tự luận trọng tâm)

### 4.1. Xây dựng Expression Tree từ Biểu thức Hậu tố (Postfix / RPN) — Thuật toán dùng Stack
Đây là thuật toán dễ ăn điểm tuyệt đối nhất khi ra thi:
- **Khởi tạo:** Một ngăn xếp rỗng `S` chứa các nút cây.
- **Duyệt từng token $x$ từ TRÁI sang PHẢI:**
  1. Nếu $x$ là **toán hạng** (số/biến): tạo nút lá `Node(x)` và **push** vào `S`.
  2. Nếu $x$ là **toán tử hai ngôi** (`+`, `-`, `*`, `/`, `^`):
     - **Pop** phần tử thứ nhất khỏi `S` làm **con PHẢI (`right`)**! *(Cực kỳ chú ý thứ tự Pop: cái pop đầu tiên là `right`, cái pop thứ hai là `left`!)*
     - **Pop** phần tử thứ hai khỏi `S` làm **con TRÁI (`left`)**.
     - Tạo nút mới `Node(x, left, right)` và **push** trở lại `S`.
  3. Nếu $x$ là **toán tử một ngôi**: pop 1 nút làm con duy nhất, tạo nút mới và push lại `S`.
- **Kết thúc:** Phần tử duy nhất còn lại trong `S` chính là **gốc của Expression Tree**.

### 4.2. Xây dựng Expression Tree từ Biểu thức Tiền tố (Prefix)
- Tương tự Postfix, nhưng **duyệt từ PHẢI sang TRÁI**!
- Khi gặp toán tử hai ngôi: phần tử **pop đầu tiên** là **con TRÁI (`left`)**, phần tử **pop thứ hai** là **con PHẢI (`right`)**.

### 4.3. Xây dựng Expression Tree từ Biểu thức Trung tố (Infix)
Có **2 cách làm bài tự luận** rất rõ ràng:
- **Cách 1 (Trực tiếp theo nguyên tắc "Toán tử làm sau cùng nằm ở gốc"):**
  1. Bỏ cặp ngoặc ngoài cùng bao trọn cả biểu thức (nếu có).
  2. Tìm toán tử **nằm ngoài mọi cặp ngoặc** có **độ ưu tiên THẤP NHẤT**:
     - Nếu có nhiều toán tử cùng mức ưu tiên thấp nhất và **kết hợp trái** (`+`, `-`, `*`, `/`) $\implies$ chọn toán tử **ngoài cùng bên PHẢI** làm gốc! *(Vì toán tử bên phải cùng được thực hiện sau cùng!)*
     - Nếu cùng mức ưu tiên thấp nhất và **kết hợp phải** (`^`) $\implies$ chọn toán tử **ngoài cùng bên TRÁI** làm gốc!
  3. Tách biểu thức thành phần bên trái và phần bên phải của toán tử gốc đó, rồi đệ quy vẽ 2 cây con.
- **Cách 2 (Chuẩn thuật toán 2 bước — Shunting-Yard / Infix $\to$ Postfix $\to$ Tree):**
  1. Chuyển Infix sang Postfix bằng thuật toán Shunting-Yard (dùng stack toán tử).
  2. Dùng thuật toán Mục 4.1 dựng Expression Tree từ Postfix.

### 4.4. Định giá Cây Biểu thức (*Post-order Evaluation*)
Để tính giá trị của Expression Tree tại nút `node`, dùng đệ quy **duyệt hậu thứ tự (*Post-order*)**:
```text
function Eval(node):
    if node is NumberNode:
        return node.value
    if node is UnaryOpNode:
        v = Eval(node.operand)
        return ApplyUnary(node.op, v)
    if node is BinaryOpNode:
        leftVal  = Eval(node.left)
        rightVal = Eval(node.right)
        if node.op == '/' and rightVal == 0:
            throw DivisionByZeroError
        return ApplyBinary(node.op, leftVal, rightVal)
```
*(Tại sao phải Post-order? Vì muốn tính giá trị ở nút cha thì bắt buộc phải có kết quả của cây con trái và cây con phải trước!)*

---

## 5. Bài tập Tự luận Mẫu & Lời giải Chi tiết

### Bài 1: Vẽ Expression Tree, duyệt 3 thứ tự và định giá biểu thức Infix có đủ độ ưu tiên & tính kết hợp

**Đề bài:** Cho biểu thức trung tố:
$$E = 10 - 3 - 2 * 2 \text{\textasciicircum} 3 \text{\textasciicircum} 2 / 4$$
a) Vẽ cây biểu thức (Expression Tree) đúng theo độ ưu tiên và tính kết hợp toán học.  
b) Viết biểu thức dạng Tiền tố (*Prefix*) và Hậu tố (*Postfix*).  
c) Tính giá trị biểu thức bằng cách định giá từ dưới lên (*Post-order*).

**Lời giải mẫu:**

#### a) Xác định gốc và dựng cây (theo Cách 1)
1. Nhóm theo độ ưu tiên:
   - `^` cao nhất, kết hợp phải: `2 ^ 3 ^ 2` $= 2^{(3^2)}$.
   - `*`, `/` mức tiếp theo, kết hợp trái: `(2 * (2 ^ (3 ^ 2))) / 4`.
   - `-` thấp nhất, kết hợp trái: `(10 - 3) - ((2 * (2 ^ (3 ^ 2))) / 4)`.
2. Toán tử thực hiện **cuối cùng** là dấu `-` thứ hai $\implies$ đặt làm **gốc**:

```mermaid
flowchart TD
    Root["- (thứ 2)"] --> L1["- (thứ 1)"]
    Root --> R1["/"]
    L1 --> N10["10"]
    L1 --> N3["3"]
    R1 --> Mul["*"]
    R1 --> N4["4"]
    Mul --> N2a["2"]
    Mul --> Pow1["^ (thứ 1)"]
    Pow1 --> N2b["2"]
    Pow1 --> Pow2["^ (thứ 2)"]
    Pow2 --> N3b["3"]
    Pow2 --> N2c["2"]
```

#### b) Kết quả duyệt cây
- **Pre-order (Prefix):** `- - 10 3 / * 2 ^ 2 ^ 3 2 4`
- **Post-order (Postfix / RPN):** `10 3 - 2 2 3 2 ^ ^ * 4 / -`

#### c) Định giá Post-order (từ lá lên gốc)
1. `10 - 3` $= 7$
2. `3 ^ 2` $= 9$
3. `2 ^ 9` $= 512$
4. `2 * 512` $= 1024$
5. `1024 / 4` $= 256$
6. `7 - 256` $= \mathbf{-249}$

---

### Bài 2: Dựng Expression Tree từ Postfix bằng Stack Trace

**Đề bài:** Cho biểu thức hậu tố: `a b + c d e + * *`  
a) Trình bày từng bước dựng Expression Tree bằng ngăn xếp.  
b) Viết biểu thức trung tố (*Infix*) tương ứng.

**Lời giải mẫu:**

#### a) Bảng theo dõi ngăn xếp *(đỉnh stack nằm bên phải)*

| Bước | Token đọc | Hành động | Nội dung Stack (từ đáy $\to$ đỉnh) |
| :-: | :-: | :--- | :--- |
| 1 | `a` | Push lá `a` | `[ a ]` |
| 2 | `b` | Push lá `b` | `[ a, b ]` |
| 3 | `+` | Pop `right = b`, `left = a`; push `(a + b)` | `[ (a+b) ]` |
| 4 | `c` | Push lá `c` | `[ (a+b), c ]` |
| 5 | `d` | Push lá `d` | `[ (a+b), c, d ]` |
| 6 | `e` | Push lá `e` | `[ (a+b), c, d, e ]` |
| 7 | `+` | Pop `right = e`, `left = d`; push `(d + e)` | `[ (a+b), c, (d+e) ]` |
| 8 | `*` | Pop `right = (d+e)`, `left = c`; push `(c * (d+e))` | `[ (a+b), (c*(d+e)) ]` |
| 9 | `*` | Pop `right = (c*(d+e))`, `left = (a+b)`; push gốc | `[ ((a+b)*(c*(d+e))) ]` |

```mermaid
flowchart TD
    R["*"] --> L["+"]
    R --> RR["*"]
    L --> A["a"]
    L --> B["b"]
    RR --> C["c"]
    RR --> P["+"]
    P --> D["d"]
    P --> E["e"]
```

#### b) Biểu thức Infix (In-order)
- Đầy đủ ngoặc: `((a + b) * (c * (d + e)))`
- Rút gọn ngoặc thừa: `(a + b) * c * (d + e)`

---

### Bài 3 (Dạng câu hỏi lý thuyết nhập nhằng): Chứng minh CFG $E \to E - E \mid \text{num}$ nhập nhằng bằng 2 Expression Trees / Parse Trees
- **Đề bài:** Chứng minh văn phạm $E \to E - E \mid \text{num}$ là nhập nhằng bằng chuỗi `8 - 3 - 2`, và nêu hậu quả về ngữ nghĩa (giá trị tính toán).
- **Lời giải mẫu:**
  - Chuỗi `8 - 3 - 2` có **2 dẫn xuất trái nhất khác nhau** (tạo ra 2 Parse Tree / Expression Tree khác nhau):
    1. **Cây 1 (kết hợp trái — đúng toán học):**
       - Dẫn xuất: $E \Rightarrow E - E \Rightarrow E - E - E \Rightarrow 8 - E - E \Rightarrow 8 - 3 - E \Rightarrow 8 - 3 - 2$.
       - Biểu thức tương ứng: $(8 - 3) - 2 = 5 - 2 = \mathbf{3}$.
    2. **Cây 2 (kết hợp phải — sai toán học):**
       - Dẫn xuất: $E \Rightarrow E - E \Rightarrow 8 - E \Rightarrow 8 - E - E \Rightarrow 8 - 3 - E \Rightarrow 8 - 3 - 2$.
       - Biểu thức tương ứng: $8 - (3 - 2) = 8 - 1 = \mathbf{7}$.
  - Vì tồn tại chuỗi có 2 cây phân tích khác nhau (cho ra 2 kết quả khác nhau $3 \ne 7$) nên văn phạm bị **nhập nhằng (*ambiguous*)**.
  - **Cách sửa:** Đổi thành đệ quy trái $E \to E - \text{num} \mid \text{num}$ (nếu giữ đệ quy trái) hoặc tách thành $E \to \text{num } E',\; E' \to - \text{num } E' \mid \varepsilon$ kèm tích lũy kết hợp trái khi dựng AST.

---

## 6. Checklist & Các bẫy mất điểm khi thi tự luận Chương 4

1. **Đảo ngược `left` và `right` khi pop Stack dựng cây từ Postfix:** Với phép `-`, `/`, `^` (không giao hoán!), phần tử pop **đầu tiên** phải là **con PHẢI (`right`)**, phần tử pop thứ hai là **con TRÁI (`left`)**! (Nếu nhầm `10 3 -` thành `3 - 10 = -7` là sai ngay!)
2. **Chọn nhầm gốc khi dựng cây từ Infix có phép trừ/chia liên tiếp:** Với `a - b - c`, phải chọn dấu `-` **bên phải nhất** làm gốc để cây nghiêng trái `((a - b) - c)`. Ngược lại, với `a ^ b ^ c`, phải chọn dấu `^` **bên trái nhất** làm gốc để cây nghiêng phải `(a ^ (b ^ c))`.
3. **Nhầm Parse Tree với Expression Tree (AST):** Đọc kỹ đề xem đề yêu cầu vẽ *Parse Tree* (cây dẫn xuất đầy đủ các biến `E, T, F` và ngoặc `(`, `)`) hay *Expression Tree / AST* (chỉ gồm toán tử ở nút trong và toán hạng ở nút lá).
4. **Duyệt In-order quên ngoặc:** Với `((a + b) * c)`, nếu duyệt In-order mà không in ngoặc thành `a + b * c` thì biểu thức bị thay đổi hoàn toàn ý nghĩa!
5. **Chú ý độ ưu tiên của dấu âm một ngôi (`-2 ^ 2`):** Theo quy ước chuẩn trong toán học & CalcCheck, `^` cao hơn unary `-` nên `-2^2 = -(2^2) = -4`, còn `(-2)^2 = 4`.
