// Dữ liệu Lý thuyết Tổng hợp 5 Miền Kiến thức Thi Chính CT287
window.CT287_OVERVIEW_DOMAINS = [
  {
    id: "t1",
    solverId: "s1",
    num: "Chuyên đề 1",
    title: "Sets & Formal Proofs",
    slides: "1 - Set and Proofs.pdf",
    desc: "Tập hợp, tích Descartes, quan hệ tương đương (Phản xạ, Đối xứng, Bắc cầu) và 4 kỹ thuật chứng minh: Suy diễn, Phản chứng, Phản ví dụ, Quy nạp."
  },
  {
    id: "t2",
    solverId: "s2",
    num: "Chuyên đề 2",
    title: "DFA, NFA, NFA-ε & Regex",
    slides: "Slides 2, 3, 4 & 5",
    desc: "Thiết kế DFA/NFA/RE, phép bù DFA, mô phỏng DFS/BFS, Subset Construction (NFA→DFA), ε-closure (NFA-ε→DFA), Thompson & Khử trạng thái (GNFA)."
  },
  {
    id: "t3",
    solverId: "s3",
    num: "Chuyên đề 3",
    title: "CFG & Top-Down Parser LL(1)",
    slides: "6a.pdf & Top down parsing.pdf",
    desc: "Thiết kế CFG, Consistency & Completeness, BFS/DFS/Left Recursion, Khử đệ quy trái, Left Factoring, tập FIRST & FOLLOW, bảng LL(1) & Stack Trace."
  },
  {
    id: "t4",
    solverId: "s4",
    num: "Chuyên đề 4",
    title: "Expression Trees (AST)",
    slides: "Top down parsing.pdf & SDD",
    desc: "Phân biệt Parse Tree vs AST, 5 mức độ ưu tiên & tính kết hợp trái/phải, 3 phép duyệt (Prefix, Infix, Postfix), dựng cây từ Postfix/Infix & Định giá."
  },
  {
    id: "t5",
    solverId: "s5",
    num: "Chuyên đề 5",
    title: "Turing Machine",
    slides: "TM.pdf (Stanford CS103)",
    desc: "Phân cấp ngôn ngữ, lập trình băng vô hạn bằng 6 lệnh CS103, kỹ thuật xóa 2 đầu (Blank) vs gạch giữa ('x'), hợp thành TM, 7-tuple & Decidability."
  }
];

window.CT287_CHEATSHEET = [
  {
    title: "1. Sets, Relations & Proofs",
    items: [
      "<strong>Quan hệ tương đương R trên A:</strong> Phản xạ (<code>∀a ∈ A, aRa</code>) + Đối xứng (<code>aRb ⇒ bRa</code>) + Bắc cầu (<code>aRb ∧ bRc ⇒ aRc</code>).",
      "<strong>Quy về định nghĩa:</strong> Hữu hạn <code>|S| = n</code>; Phần bù <code>S ∪ T = U ∧ S ∩ T = ∅</code>.",
      "<strong>Chứng minh phản chứng (H ⇒ C):</strong> Giả sử <strong>H đúng và ¬C đúng</strong> → suy ra mâu thuẫn (<em>Lưu ý Slide 20 ghi nhầm C ∧ ¬H!</em>).",
      "<strong>Quy nạp toán học:</strong> (1) Bước cơ sở <code>n = n₀</code>; (2) Giả thiết quy nạp <code>S(k)</code> đúng; (3) Chứng minh <code>S(k+1)</code> đúng."
    ]
  },
  {
    title: "2. DFA, NFA, NFA-ε & Regular Expressions",
    items: [
      "<strong>Bẫy ngôn ngữ rỗng:</strong> <code>∅ ≠ {ε}</code>, nhưng <strong><code>∅⁰ = {ε}</code></strong> và <strong><code>∅* = {ε}</code></strong>.",
      "<strong>Phép bù DFA:</strong> Đảo <code>F' = Q - F</code> (CHỈ đúng cho DFA đủ mọi cung chuyển, <strong>SAI</strong> nếu áp dụng trực tiếp trên NFA!).",
      "<strong>NFA-ε → DFA:</strong> <code>q₀' = ε-closure(q₀)</code>; <code>δ'(S, a) = ε-closure(⋃_{q∈S} δ(q, a))</code>; chấp nhận nếu <code>S ∩ F ≠ ∅</code>.",
      "<strong>Ưu tiên Regex:</strong> <code>( )</code> &gt; <code>*</code> (<code>+</code>, <code>?</code>) &gt; Nối <code>R₁R₂</code> &gt; Hợp <code>R₁ ∪ R₂</code>.",
      "<strong>Khử trạng thái (GNFA):</strong> Với mọi cặp <code>(q_in, q_out)</code> qua <code>q</code> (kể cả <code>q_in = q_out</code>): <code>R_new = R_old ∪ (R_in)(R_stay)*(R_out)</code>."
    ]
  },
  {
    title: "3. CFG & Top-Down Parser LL(1)",
    items: [
      "<strong>Chứng minh L(G) = L:</strong> Phải chứng minh đủ 2 chiều: <strong>Consistency</strong> (<code>L(G) ⊆ L</code>) và <strong>Completeness</strong> (<code>L ⊆ L(G)</code>).",
      "<strong>Khử đệ quy trái:</strong> <code>A → Aα | β</code> ⟹ <code>A → βA'</code> và <code>A' → αA' | ε</code>.",
      "<strong>Rút nhân tử trái:</strong> <code>A → αβ₁ | αβ₂</code> ⟹ <code>A → αA'</code> và <code>A' → β₁ | β₂</code>.",
      "<strong>3 quy tắc FOLLOW (không bao giờ chứa ε!):</strong> (1) <code>$ ∈ FOLLOW(S)</code>; (2) <code>A → αBβ ⟹ FIRST*(β)\\{ε} ⊆ FOLLOW(B)</code>; (3) Nếu <code>β = ε</code> hoặc <code>ε ∈ FIRST*(β)</code> thì <code>FOLLOW(A) ⊆ FOLLOW(B)</code>.",
      "<strong>Bảng LL(1) cho A → α:</strong> Điền vào cột <code>t ∈ FIRST*(α)\\{ε}</code>; nếu <code>ε ∈ FIRST*(α)</code> thì điền vào mọi cột <code>b ∈ FOLLOW(A)</code>."
    ]
  },
  {
    title: "4. Expression Trees (AST)",
    items: [
      "<strong>Parse Tree vs AST:</strong> Parse Tree giữ mọi biến <code>E, T, F</code> và dấu ngoặc <code>( )</code>; Expression Tree (AST) chỉ giữ <strong>toán tử ở nút trong</strong> và <strong>toán hạng ở nút lá</strong>.",
      "<strong>5 mức ưu tiên:</strong> <code>( )</code> &gt; <code>^</code> (kết hợp <strong>phải</strong>) &gt; unary <code>-</code> (phải) &gt; <code>*, /</code> (kết hợp <strong>trái</strong>) &gt; <code>+, -</code> (kết hợp <strong>trái</strong>).",
      "<strong>3 phép duyệt:</strong> Pre-order (<code>N-L-R</code> → Prefix) | In-order (<code>L-N-R</code> → Infix có ngoặc) | Post-order (<code>L-R-N</code> → Postfix & Định giá).",
      "<strong>Dựng cây từ Postfix bằng Stack:</strong> Khi gặp toán tử 2 ngôi, phần tử Pop đầu tiên là <strong>con PHẢI (right)</strong>, Pop thứ hai là <strong>con TRÁI (left)</strong>!"
    ]
  },
  {
    title: "5. Turing Machine (CS103 & 7-Tuple)",
    items: [
      "<strong>6 lệnh CS103:</strong> <code>Move Left|Right</code>, <code>Write 'x'|Blank</code>, <code>Goto label</code>, <code>Return True|False</code>, <code>If sym cmd</code>, <code>If Not sym cmd</code>.",
      "<strong>Quy tắc rơi xuống đáy (Fall-off):</strong> Chạy hết dòng cuối cùng tự động hiểu là <code>Return False</code>.",
      "<strong>Bẫy lỗ trống (Blank Hole Caveat):</strong> Xóa ở <strong>2 đầu mút</strong> (như <code>aⁿbⁿ</code>, Palindrome) dùng được <code>Write Blank</code>; xóa ở <strong>giữa chuỗi</strong> (như <code>#a = #b</code>) BẮT BUỘC dùng ký tự đánh dấu <code>'x'</code>!",
      "<strong>Decider vs Recognizer:</strong> Decider <em>luôn dừng</em> trên mọi input; Recognizer có thể lặp vô hạn khi <code>w ∉ L</code>."
    ]
  }
];

window.CT287_THEORY = {
  t1: {
    title: "Chuyên đề 1: Tập hợp, Quan hệ & Chứng minh Hình thức (Sets and Proofs)",
    source: "1 - Set and Proofs.pdf (25 trang – GV Lâm Hoài Bảo)",
    solverId: "s1",
    sections: [
      {
        heading: "1.1. Tổng quan Lý thuyết Otomat & Ứng dụng (Slide 3–8)",
        html: `
          <ul>
            <li><strong>Lý thuyết Otomat (Automata Theory):</strong> Nghiên cứu các thiết bị tính toán trừu tượng (khởi nguồn từ Alan Turing những năm 1930; phát triển mạnh thập niên 1940–1950).</li>
            <li><strong>3 vai trò chính:</strong> (1) Thiết kế phần mềm; (2) Hiểu kết quả mong đợi khi thực thi; (3) Giải quyết bài toán theo hướng heuristic.</li>
            <li><strong>4 ứng dụng tiêu biểu (hay hỏi câu lý thuyết ngắn):</strong>
              <ol>
                <li>Kiểm chứng mạch số (<em>Verifying circuits</em>).</li>
                <li>Phân tích từ vựng trong trình biên dịch (<em>Lexical analysis</em>).</li>
                <li>Tìm kiếm mẫu trong văn bản (<em>Text searching</em>).</li>
                <li><strong>Kiểm chứng hệ thống hữu hạn trạng thái (<em>Verifying finite state systems</em>)</strong> — trọng tâm của <em>Model Checking</em>.</li>
              </ol>
            </li>
          </ul>
        `
      },
      {
        heading: "1.2. Lý thuyết Tập hợp, Tích Descartes & Quan hệ (Slide 10–14)",
        html: `
          <ul>
            <li><strong>Tập hợp (Set):</strong> Lưu trữ các phần tử <strong>phân biệt (unique)</strong> và <strong>không xét thứ tự (unordered)</strong>.
              <ul>
                <li>Liệt kê: <code>{1, 4, 9, 16, ...}</code>, <code>N = {0, 1, 2, ...}</code>.</li>
                <li>Đặc trưng (Set-builder): <code>{Expression | Property}</code>, ví dụ bình phương số nguyên từ 1 đến 5: <code>{x² | x ∈ Z ∧ 1 ≤ x ≤ 5}</code>.</li>
              </ul>
            </li>
            <li><strong>Cặp có thứ tự & Tích Descartes:</strong> <code>(a, b) ≠ (b, a)</code> và <code>(a, b) ≠ {a, b}</code>.
              <br/><code>A × B := {(a, b) | a ∈ A ∧ b ∈ B}</code>. Ví dụ: <code>{1, 2, 3} × {a, b} = {(1,a), (1,b), (2,a), (2,b), (3,a), (3,b)}</code>.
            </li>
            <li><strong>Quan hệ (Relation):</strong> <code>R ⊆ A × B</code>. Ký hiệu <code>(a, b) ∈ R</code> là <code>aRb</code>.
              <br/><em>Ví dụ Slide 13:</em> Cho <code>A = {0, 1, 2}, B = {2, 3}</code>, <code>(a, b) ∈ R ⇔ (a - b) % 2 = 0</code> ⟹ <code>R = {(0, 2), (1, 3), (2, 2)}</code>.
            </li>
            <li><strong>Quan hệ tương đương (Equivalence Relation) trên tập A (R ⊆ A × A):</strong> Phải thỏa mãn đủ 3 tính chất:
              <table class="data-table">
                <thead><tr><th>Tính chất</th><th>Định nghĩa hình thức</th><th>Cách chứng minh tự luận</th></tr></thead>
                <tbody>
                  <tr><td><strong>Phản xạ (Reflexive)</strong></td><td><code>∀a ∈ A: aRa</code></td><td>Kiểm tra <code>(a, a) ∈ R</code> đúng với mọi <code>a ∈ A</code>.</td></tr>
                  <tr><td><strong>Đối xứng (Symmetric)</strong></td><td><code>∀a, b ∈ A: aRb ⇒ bRa</code></td><td>Giả sử <code>(a, b) ∈ R</code>, biến đổi suy ra <code>(b, a) ∈ R</code>.</td></tr>
                  <tr><td><strong>Bắc cầu (Transitive)</strong></td><td><code>∀a, b, c ∈ A: (aRb ∧ bRc) ⇒ aRc</code></td><td>Giả sử <code>(a, b) ∈ R</code> và <code>(b, c) ∈ R</code>, kết hợp suy ra <code>(a, c) ∈ R</code>.</td></tr>
                </tbody>
              </table>
            </li>
          </ul>
        `
      },
      {
        heading: "1.3. Bốn Phương pháp Chứng minh Hình thức & Khung Trình bày Tự luận (Slide 15–24)",
        html: `
          <h4>① Chứng minh suy diễn (Deductive Proofs) & Quy về định nghĩa (Reduction to Definitions)</h4>
          <p>Chuỗi các mệnh đề đúng dẫn từ giả thiết <code>H</code> đến kết luận <code>C</code>. Khi bí hướng đi, hãy <strong>thay mọi thuật ngữ trong giả thiết bằng định nghĩa toán học</strong>:</p>
          <ul>
            <li>Tập <code>S</code> hữu hạn ⇔ tồn tại số nguyên <code>n</code> sao cho <code>||S|| = n</code>. Tập <code>U</code> vô hạn ⇔ không tồn tại số nguyên <code>p</code> nào để <code>||U|| = p</code>.</li>
            <li><code>T</code> là phần bù của <code>S</code> trong <code>U</code> ⇔ <code>S ∪ T = U</code> và <code>S ∩ T = ∅</code>.</li>
            <li><em>Định lý 1 (Slide 16):</em> Nếu <code>x ≥ 4</code> thì <code>2ˣ ≥ x²</code>.</li>
            <li><em>Định lý 2 (Slide 16):</em> Nếu <code>x</code> là tổng bình phương của 4 số nguyên dương (<code>x = a² + b² + c² + d² ≥ 1+1+1+1 = 4</code>) thì theo Định lý 1 suy ra ngay <code>2ˣ ≥ x²</code>.</li>
          </ul>

          <h4>② Chứng minh phản chứng (Proof by Contradiction – Slide 17–20)</h4>
          <p>Để chứng minh <em>"Nếu H thì C"</em> (<code>H ⇒ C</code>): Giả sử <strong>H đúng VÀ C sai (<code>H ∧ ¬C</code>)</strong>, rồi suy ra điều mâu thuẫn.</p>
          <div class="callout callout-danger">
            <strong>⚠️ Đính chính lỗi đánh máy Slide 20:</strong> Slide 20 ghi <em>"Starting with C and ¬H"</em> là lỗi typo! Ngay tại Slide 19 (chứng minh Định lý 3: <code>S</code> hữu hạn, <code>U</code> vô hạn, <code>T = U - S</code> ⇒ <code>T</code> vô hạn), bài giải làm đúng chuẩn là giả sử <strong><code>T</code> hữu hạn (tức <code>¬C</code>)</strong> kết hợp với giả thiết <code>H</code> (<code>||S|| = n, ||T|| = m ⇒ ||U|| = m + n</code> hữu hạn, mâu thuẫn với <code>U</code> vô hạn!). Khi đi thi luôn viết: <strong>Giả sử H đúng và kết luận C sai (<code>H ∧ ¬C</code>)</strong>.
          </div>

          <h4>③ Phản ví dụ (Counterexamples – Slide 21–22)</h4>
          <p>Để bác bỏ một định lý dạng <code>∀x, P(x)</code>, chỉ cần chỉ ra <strong>đúng 1 trường hợp cụ thể</strong> làm mệnh đề sai:</p>
          <ul>
            <li><em>"Mọi số nguyên tố đều là số lẻ"</em> → Phản ví dụ: <code>2</code> là số nguyên tố nhưng là số chẵn.</li>
            <li><em>"Không tồn tại cặp số nguyên a, b nào thỏa a mod b = b mod a"</em> → Phản ví dụ: <code>a = b = 2</code> có <code>2 mod 2 = 2 mod 2 = 0</code>.</li>
          </ul>

          <h4>④ Chứng minh quy nạp trên số nguyên (Induction on Integers – Slide 23–24)</h4>
          <p>Chứng minh mệnh đề <code>S(n)</code> đúng với mọi <code>n ≥ n₀</code> gồm <strong>3 bước bắt buộc</strong>:</p>
          <ol>
            <li><strong>Bước cơ sở (Base case):</strong> Thay <code>n = n₀</code> (vd <code>n = 0</code>), tính riêng VT và VP để chỉ ra <code>S(n₀)</code> đúng.</li>
            <li><strong>Giả thiết quy nạp (Inductive Hypothesis):</strong> Giả sử <code>S(n)</code> đúng với <code>n ≥ n₀</code>.</li>
            <li><strong>Bước quy nạp (Inductive Step):</strong> Chứng minh <code>S(n) ⇒ S(n+1)</code> bằng cách tách biểu thức của <code>n+1</code> theo <code>n</code> và thay giả thiết quy nạp vào.</li>
          </ol>
          <pre class="code-block">Ví dụ Slide 24: Chứng minh ∀n ≥ 0:  ∑_{i=0..n} i² = n(n+1)(2n+1) / 6
• Base case (n = 0): VT = 0² = 0; VP = 0(1)(1)/6 = 0 (Đúng).
• Giả sử đúng với n. Xét n + 1:
  VT = (∑_{i=0..n} i²) + (n+1)² = n(n+1)(2n+1)/6 + (n+1)²
     = (n+1)[n(2n+1) + 6(n+1)] / 6 = (n+1)(2n² + 7n + 6) / 6
     = (n+1)(n+2)(2n+3) / 6 = VP (Đúng theo nguyên lý quy nạp).</pre>
        `
      }
    ]
  },

  t2: {
    title: "Chuyên đề 2: Otomat Hữu hạn (DFA, NFA, NFA-ε) & Biểu thức Chính quy (RE)",
    source: "2 - Finite Automata.pdf, 3 - Finite Automata 2.pdf, 4 - Finite Automata 3.pdf, 5 - Regular expression.pdf",
    solverId: "s2",
    sections: [
      {
        heading: "2.1. Bảng chữ cái, Chuỗi, Ngôn ngữ & Phép toán (Slide FA1 & Regex)",
        html: `
          <ul>
            <li><strong>Bảng chữ cái (Alphabet Σ):</strong> Tập hữu hạn, khác rỗng các ký tự.</li>
            <li><strong>Chuỗi (String w):</strong> Dãy hữu hạn ký tự từ Σ. Chuỗi rỗng ký hiệu <code>ε</code> (<code>|ε| = 0</code>). Tập mọi chuỗi là <code>Σ*</code>.</li>
            <li><strong>Ngôn ngữ hình thức (Formal Language L):</strong> Tập hợp các chuỗi, <code>L ⊆ Σ*</code>.</li>
            <li><strong>Các phép toán trên ngôn ngữ & Tính đóng:</strong>
              <ul>
                <li><strong>Phần bù:</strong> <code>L̄ = Σ* - L</code>.</li>
                <li><strong>Nối (Concatenation):</strong> <code>L₁L₂ = {wx | w ∈ L₁ ∧ x ∈ L₂}</code>.</li>
                <li><strong>Lũy thừa (Exponentiation):</strong> <code>L⁰ = {ε}</code>, <code>Lⁿ⁺¹ = L·Lⁿ</code>. <strong>Đặc biệt: <code>∅⁰ = {ε}</code>!</strong></li>
                <li><strong>Bao đóng Kleene (Kleene Star):</strong> <code>L* = {w ∈ Σ* | ∃n ∈ ℕ, w ∈ Lⁿ} = L⁰ ∪ L¹ ∪ L² ∪ ...</code> (luôn chứa <code>ε</code>, kể cả <code>∅* = {ε}</code>).</li>
                <li><strong>Định lý tính đóng:</strong> Ngôn ngữ chính quy đóng với Phần bù (<code>L̄</code>), Hợp (<code>∪</code>), Giao (<code>∩</code>), Nối (<code>L₁L₂</code>) và Sao Kleene (<code>L*</code>).</li>
              </ul>
            </li>
          </ul>
        `
      },
      {
        heading: "2.2. DFA (Deterministic Finite Automaton) & Kỹ thuật Phép bù",
        html: `
          <ul>
            <li><strong>Đặc trưng DFA <code>D = (Q, Σ, q₀, δ, F)</code>:</strong>
              <ul>
                <li>Có đúng <strong>1 trạng thái bắt đầu</strong> <code>q₀</code> (mũi tên <code>-></code>).</li>
                <li>Có <strong>0 hoặc nhiều</strong> trạng thái kết thúc/chấp nhận <code>F ⊆ Q</code> (vòng tròn kép / dấu <code>*</code>).</li>
                <li><strong>Tính đơn định:</strong> Tại <strong>mỗi trạng thái</strong> và với <strong>mỗi ký tự <code>a ∈ Σ</code></strong>, phải có <strong>đúng 1</strong> cung chuyển đi ra (<code>δ: Q × Σ → Q</code>).</li>
              </ul>
            </li>
            <li><strong>Nguyên tắc thiết kế DFA (Slide 27 FA1):</strong> <em>Mỗi trạng thái đại diện cho thông tin tối thiểu cần ghi nhớ về phần chuỗi đã đi qua</em> (vd: số dư chia 3, độ dài chẵn/lẻ, tiền tố khớp từ khóa <code>then</code> + trạng thái bẫy <code>q₅</code>).
              <br/><em>Lưu ý nhỏ:</em> Hình vẽ Slide 28 FA1 (số ký tự <code>b</code> chia 3 dư 2) vẽ thiếu vòng tròn kép tại <code>q₂</code> — khi đi thi nhớ vẽ vòng tròn kép cho <code>q₂</code>!
            </li>
            <li><strong>Phép bù DFA (Slide 4–7 FA2):</strong> Để nhận dạng <code>L̄ = Σ* - L</code>, thiết kế <strong>DFA đầy đủ</strong> cho <code>L</code> rồi <strong>đảo trạng thái chấp nhận ↔ không chấp nhận</strong> (<code>F' = Q - F</code>).
              <div class="callout callout-warn"><strong>⚠️ Cảnh báo:</strong> Không bao giờ đảo trạng thái chấp nhận trực tiếp trên NFA! Muốn lấy phần bù của NFA, bắt buộc phải chuyển NFA → DFA (vẽ đủ cả trạng thái chết Φ) rồi mới đảo!</div>
            </li>
          </ul>
        `
      },
      {
        heading: "2.3. NFA, NFA-ε, Bao đóng ε-closure & Thuật toán Biến đổi sang DFA",
        html: `
          <ul>
            <li><strong>NFA <code>N = (Q, Σ, q₀, δ, F)</code>:</strong> Hàm chuyển <code>δ: Q × Σ → 2^Q</code> (tại mỗi điểm có 0, 1 hoặc nhiều lựa chọn). NFA chấp nhận chuỗi <code>w</code> nếu <strong>tồn tại ít nhất 1 đường đi</strong> từ <code>q₀</code> đến một trạng thái trong <code>F</code>.</li>
            <li><strong>Mô phỏng NFA (Slide 22–23 FA2):</strong>
              <ul>
                <li><strong>DFS:</strong> Đi sâu theo 1 đường đến hết chuỗi hoặc khi kẹt rồi quay lui (<em>backtrack</em>).</li>
                <li><strong>BFS:</strong> Duyệt theo tầng — tại ký tự thứ <code>i</code>, tìm tập tất cả trạng thái cách <code>q₀</code> đúng <code>i</code> bước nhảy.</li>
              </ul>
            </li>
            <li><strong>NFA-ε (Slide 3–8 FA3):</strong> Cho phép chuyển trạng thái tự phát qua cung <code>ε</code> mà không cần đọc ký tự đầu vào (<code>δ: Q × (Σ ∪ {ε}) → 2^Q</code>).
              <ul>
                <li><strong><code>ε-closure(q)</code>:</strong> Tập tất cả các trạng thái đi tới được từ <code>q</code> chỉ bằng các cung <code>ε</code> (<strong>luôn chứa chính <code>q</code></strong>).</li>
                <li><strong>Hàm chuyển mở rộng:</strong> <code>δ̂(q, ε) = ε-closure(q)</code>; <code>δ'(q, a) = ε-closure(δ(q, a))</code>; <code>δ̂(q, xa) = δ'(δ̂(q, x), a)</code>.</li>
              </ul>
            </li>
            <li><strong>Quy trình chuẩn biến đổi NFA-ε → DFA (Subset Construction – Slide 13–23 FA3):</strong>
              <ol>
                <li>Tính sẵn <code>ε-closure(q)</code> cho mọi <code>q ∈ Q</code>.</li>
                <li>Trạng thái bắt đầu của DFA: <code>A = ε-closure(q₀)</code>.</li>
                <li>Với mỗi tập trạng thái <code>S</code> và mỗi ký tự <code>a ∈ Σ</code>: tính <code>δ'(S, a) = ε-closure( ⋃_{q∈S} δ(q, a) )</code>. Nếu ra tập rỗng thì ghi <code>Φ</code> (trạng thái chết, tự lặp trên mọi ký tự).</li>
                <li>Đánh dấu chấp nhận (<code>*</code>) cho mọi tập <code>S</code> chứa ít nhất 1 trạng thái thuộc <code>F</code> (<code>S ∩ F ≠ ∅</code>).</li>
              </ol>
            </li>
          </ul>
        `
      },
      {
        heading: "2.4. Biểu thức Chính quy (RE), Thuật toán Thompson & Khử trạng thái (GNFA)",
        html: `
          <ul>
            <li><strong>Cú pháp & Ngữ nghĩa RE (Slide 16–20 Regex):</strong>
              <ul>
                <li>Nguyên tử: <code>∅</code> (ngôn ngữ rỗng <code>∅</code>), <code>ε</code> (ngôn ngữ <code>{ε}</code>), <code>a ∈ Σ</code> (ngôn ngữ <code>{a}</code>).</li>
                <li>Hợp thành: Nối <code>R₁R₂</code>, Hợp <code>R₁ ∪ R₂</code>, Sao Kleene <code>R*</code>, Ngoặc <code>(R)</code>.</li>
                <li>Thứ tự ưu tiên (cao → thấp): <strong><code>(R)</code> &gt; <code>R*</code> &gt; <code>R₁R₂</code> &gt; <code>R₁ ∪ R₂</code></strong>. (Ví dụ: <code>ab*c∪d ≡ ((a(b*))c)∪d</code>).</li>
                <li>Viết tắt: <code>Σ</code> (1 ký tự bất kỳ), <code>Rⁿ</code> (lặp <code>n</code> lần, <code>R⁰ = ε</code>), <code>R? = (R ∪ ε)</code>, <code>R⁺ = RR*</code>.</li>
              </ul>
            </li>
            <li><strong>Định lý tương đương Kleene (Slide 77–142):</strong> <code>DFA ⇄ NFA ⇄ NFA-ε ⇄ Regular Expression</code>.
              <ul>
                <li><strong>RE → NFA-ε (Thuật toán Thompson):</strong> Ghép từ các khối nguyên tử 2 trạng thái bằng cung <code>ε</code> cho phép nối, hợp (rẽ 2 nhánh <code>ε</code>) và sao Kleene (thêm đầu/cuối mới, vòng lặp ngược <code>ε</code> và cung nhảy tắt <code>ε</code>).</li>
                <li><strong>NFA → RE (Thuật toán Khử trạng thái – State Elimination trên GNFA, Slide 105–140):</strong>
                  <ol>
                    <li>Thêm trạng thái đầu mới <code>q_s --ε--> q₀</code> và trạng thái chấp nhận duy nhất mới <code>q_acc --ε--> q_f</code> (bỏ chấp nhận cũ).</li>
                    <li>Lần lượt xóa từng trạng thái trung gian <code>q</code>. Với <strong>mọi cặp <code>(q_in, q_out)</code></strong> có đường đi qua <code>q</code> (kể cả <code>q_in = q_out</code>!): thay bằng cung tắt nhãn <strong><code>R_old ∪ (R_in)(R_stay)*(R_out)</code></strong>.</li>
                    <li>Khi chỉ còn <code>q_s → q_f</code>, nhãn trên cung đó là Regex kết quả. (Công thức tổng quát 2 trạng thái Slide 138: <code>R₁₁* R₁₂ (R₂₂ ∪ R₂₁ R₁₁* R₁₂)*</code>).</li>
                  </ol>
                </li>
              </ul>
            </li>
          </ul>
        `
      }
    ]
  },

  t3: {
    title: "Chuyên đề 3: Văn phạm Phi ngữ cảnh (CFG) & Bộ Phân tích Cú pháp Top-Down LL(1)",
    source: "6a.pdf (20 trang – Goddard) & Top down parsing.pdf (359 trang – Stanford CS143)",
    solverId: "s3",
    sections: [
      {
        heading: "3.1. Định nghĩa CFG, Kỹ thuật Thiết kế & Chứng minh Consistency / Completeness (6a.pdf)",
        html: `
          <ul>
            <li><strong>Định nghĩa hình thức:</strong> <code>G = (V, Σ, S, P)</code> gồm tập biến <code>V</code> (chữ hoa), tập terminal <code>Σ</code>, biến bắt đầu <code>S ∈ V</code>, và tập luật sinh <code>P</code> dạng <code>A → α</code> với <code>α ∈ (V ∪ Σ)*</code>.</li>
            <li><strong>Các mẫu thiết kế CFG bắt buộc thuộc lòng từ Slide 6a.pdf:</strong>
              <table class="data-table">
                <thead><tr><th>Ngôn ngữ</th><th>Luật sinh CFG chuẩn trong Slide</th><th>Ý tưởng phân rã</th></tr></thead>
                <tbody>
                  <tr><td><code>{0ⁿ1ⁿ | n ≥ 0}</code></td><td><code>S → 0S1 | ε</code></td><td>Bóc đối xứng 0 đầu – 1 cuối</td></tr>
                  <tr><td>Palindrome chẵn / mọi Palindrome trên <code>{a,b}</code></td><td>Chẵn: <code>P → aPa | bPb | ε</code><br/>Mọi: <code>P → aPa | bPb | a | b | ε</code></td><td>Bóc 2 đầu giống nhau</td></tr>
                  <tr><td>Chuỗi nhị phân có số <code>0</code> chẵn</td><td>Cách 1: <code>S → 1S | 0A0S | ε; A → 1A | ε</code><br/>Cách 2: <code>S → 1S | 0T | ε; T → 1T | 0S</code></td><td>Cách 2 mô phỏng trực tiếp DFA 2 trạng thái (chẵn/lẻ)</td></tr>
                  <tr><td>Phần bù của RE <code>00*11*</code> (Slide 13)</td><td><code>S → A | B | C; A → D10D; D → 0D | 1D | ε; B → 0B | 0; C → 1C | 1</code></td><td>"CFG không làm AND nhưng làm OR": chứa <code>10</code> HOẶC toàn <code>0</code> HOẶC toàn <code>1</code></td></tr>
                  <tr><td>Số <code>0</code> bằng số <code>1</code> (Slide 15)</td><td><code>S → 0S1S | 1S0S | ε</code></td><td>Phân rã chuỗi thành <code>0w1x</code> hoặc <code>1w0x</code> với <code>w, x</code> cân bằng</td></tr>
                  <tr><td>Số <code>0</code> chẵn VÀ số <code>1</code> chẵn (Slide 19)</td><td><code>S → 0X | 1Y | ε; X → 0S | 1Z; Y → 1S | 0Z; Z → 0Y | 1X</code></td><td>Mô phỏng DFA 4 trạng thái <code>(chẵn/lẻ 0, chẵn/lẻ 1)</code></td></tr>
                  <tr><td><code>{0ᵃ1ᵇ0ᶜ | a + c = b}</code> (Slide 19)</td><td><code>S → TU; T → 0T1 | ε; U → 1U0 | ε</code></td><td>Nối hai khối <code>0ᵃ1ᵃ</code> và <code>1ᶜ0ᶜ</code></td></tr>
                </tbody>
              </table>
            </li>
            <li><strong>Kiểm chứng CFG khớp đặc tả ngôn ngữ (Slide 14–16):</strong> Phải chứng minh 2 chiều:
              <ol>
                <li><strong>Consistency (Tính nhất quán / Soundness – <code>L(G) ⊆ L</code>):</strong> Mọi chuỗi <code>G</code> sinh ra đều thỏa mô tả (quy nạp theo số bước dẫn xuất).</li>
                <li><strong>Completeness (Tính đầy đủ – <code>L ⊆ L(G)</code>):</strong> Mọi chuỗi thỏa mô tả đều sinh được bởi <code>G</code> (quy nạp mạnh theo độ dài chuỗi, vd tách <code>00101101 = 0 [0101] 1 [01] = 0w1x</code>).</li>
              </ol>
            </li>
          </ul>
        `
      },
      {
        heading: "3.2. Parsing như Tìm kiếm Đồ thị: BFS, Leftmost BFS, Leftmost DFS & Đệ quy trái",
        html: `
          <ul>
            <li><strong>Đồ thị dẫn xuất:</strong> Mỗi đỉnh là một dạng câu (<em>sentential form</em>), cạnh có hướng <code>α → β</code> nếu <code>α ⇒ β</code>.</li>
            <li><strong>Naïve BFS:</strong> Mở rộng mọi biến ở mọi vị trí → hệ số nhánh cực lớn, sinh trùng lặp vô số đường đi.</li>
            <li><strong>Leftmost BFS + Prefix Pruning (Slide 49–103):</strong>
              <ul>
                <li>Chỉ mở rộng <strong>biến trái nhất</strong> (<em>Leftmost Derivation</em>).</li>
                <li><strong>Cắt tỉa tiền tố (Prefix Pruning):</strong> Với <code>τ = αω</code> (<code>α</code> toàn terminal), nếu <code>α</code> không phải là tiền tố của chuỗi đích <code>γ</code> thì cắt bỏ ngay nhánh <code>τ</code>.</li>
                <li><em>Hạn chế:</em> Vẫn tốn <strong>thời gian và bộ nhớ hàm mũ</strong> trên văn phạm đệ quy trái như <code>A → Aa | Ab | c</code> (với đích <code>caaaaaaaaaa</code>, tiền tố terminal rỗng nên không cắt tỉa được!).</li>
              </ul>
            </li>
            <li><strong>Leftmost DFS (Recursive Descent with Backtracking – Slide 104–124):</strong>
              <ul>
                <li>Bộ nhớ <strong>tuyến tính</strong>, cài đặt dễ bằng các hàm đệ quy tương hỗ.</li>
                <li><strong>Điểm yếu chí mạng:</strong> Bị <strong>lặp vô hạn</strong> nếu văn phạm có <strong>Đệ quy trái (Left Recursion: <code>A ⇒⁺ Aω</code>)</strong>, ví dụ <code>A → Aa | c</code> lặp mãi <code>A ⇒ Aa ⇒ Aaa ⇒ ...</code></li>
              </ul>
            </li>
          </ul>
        `
      },
      {
        heading: "3.3. Biến đổi Văn phạm về LL(1): Khử Đệ quy trái & Rút nhân tử trái",
        html: `
          <div class="callout callout-info">
            <strong>1. Công thức Khử đệ quy trái trực tiếp:</strong><br/>
            <code>A → Aα₁ | Aα₂ | ... | β₁ | β₂</code>  ⟹  Đổi thành:<br/>
            <code>A → β₁A' | β₂A'</code><br/>
            <code>A' → α₁A' | α₂A' | ... | ε</code>
          </div>
          <div class="callout callout-info">
            <strong>2. Công thức Rút nhân tử trái (Left Factoring):</strong><br/>
            <code>A → αβ₁ | αβ₂ | γ</code> (chung tiền tố <code>α ≠ ε</code>)  ⟹  Đổi thành:<br/>
            <code>A → αA' | γ</code><br/>
            <code>A' → β₁ | β₂</code>
          </div>
        `
      },
      {
        heading: "3.4. Tập FIRST, FOLLOW, Bảng Phân tích LL(1) & Thuật toán Stack Trace (Slide 161–359)",
        html: `
          <ul>
            <li><strong>Ý nghĩa LL(1):</strong> Đọc <strong>L</strong>eft-to-right, dẫn xuất <strong>L</strong>eftmost, nhìn trước <strong>1</strong> token (<em>lookahead</em>) để chọn duy nhất 1 luật mà không quay lui (đánh đổi độ biểu đạt lấy tốc độ tuyến tính <code>O(n)</code>).</li>
            <li><strong>Tính <code>FIRST(A)</code> và <code>FIRST*(ω)</code> (Fixed-Point Iteration – Slide 302–304):</strong>
              <ul>
                <li><code>FIRST*(ε) = {ε}</code>; <code>FIRST*(tω) = {t}</code>.</li>
                <li>Nếu <code>ε ∉ FIRST(A)</code> thì <code>FIRST*(Aω) = FIRST(A)</code>.</li>
                <li>Nếu <code>ε ∈ FIRST(A)</code> (nhìn xuyên qua <code>A</code>): <code>FIRST*(Aω) = (FIRST(A) - {ε}) ∪ FIRST*(ω)</code>.</li>
                <li>Lặp với mọi luật <code>A → α</code>: <code>FIRST(A) = FIRST(A) ∪ FIRST*(α)</code> cho tới khi không đổi.</li>
              </ul>
            </li>
            <li><strong>Tính <code>FOLLOW(A) = {t | S$ ⇒* αAtω}</code> (3 quy tắc chuẩn):</strong>
              <ol>
                <li>Đặt <code>$ ∈ FOLLOW(S)</code> (<code>S</code> là biến bắt đầu).</li>
                <li>Với mọi luật <code>A → αBβ</code>: thêm <code>FIRST*(β) - {ε}</code> vào <code>FOLLOW(B)</code>.</li>
                <li>Với mọi luật <code>A → αB</code> hoặc <code>A → αBβ</code> mà <code>ε ∈ FIRST*(β)</code>: thêm <code>FOLLOW(A)</code> vào <code>FOLLOW(B)</code>.</li>
              </ol>
              <em>Nhớ: <code>ε</code> KHÔNG BAO GIỜ nằm trong tập <code>FOLLOW</code>!</em>
            </li>
            <li><strong>Quy tắc điền bảng <code>T[A, t]</code> cho mỗi luật <code>A → α</code>:</strong>
              <ul>
                <li>Với mỗi <code>t ∈ FIRST*(α) - {ε}</code>: điền <code>A → α</code> vào <code>T[A, t]</code>.</li>
                <li>Nếu <code>ε ∈ FIRST*(α)</code>: với mỗi <code>b ∈ FOLLOW(A)</code> (kể cả cột <code>$</code>), điền <code>A → α</code> vào <code>T[A, b]</code>.</li>
                <li>Văn phạm là <strong>LL(1)</strong> ⇔ mỗi ô chứa <strong>nhiều nhất 1 luật sinh</strong>.</li>
              </ul>
            </li>
            <li><strong>Thuật toán chạy Stack Trace LL(1) (Slide 214):</strong>
              <ul>
                <li>Khởi tạo Stack: <code>S $</code> (đỉnh ở bên trái), Input: <code>w $</code>.</li>
                <li>Đỉnh Stack là terminal <code>r</code>: nếu <code>r == t</code> thì <strong>Match</strong> (pop <code>r</code>, tiến input); nếu <code>r ≠ t</code> thì <strong>Error (Terminal mismatch)</strong>.</li>
                <li>Đỉnh Stack là biến <code>A</code>: tra <code>T[A, t]</code>. Nếu ô trống → <strong>Error (Blank entry)</strong>; nếu có <code>A → ω</code> → <strong>Predict</strong> (thay <code>A</code> trên đỉnh stack bằng <code>ω</code>).</li>
              </ul>
            </li>
          </ul>
        `
      }
    ]
  },

  t4: {
    title: "Chuyên đề 4: Cây Biểu thức (Expression Trees / AST)",
    source: "Top down parsing.pdf & Kiến trúc AST môn học (SDD.md)",
    solverId: "s4",
    sections: [
      {
        heading: "4.1. Cấu trúc Expression Tree & So sánh với Parse Tree",
        html: `
          <ul>
            <li><strong>Cây biểu thức (Expression Tree / AST):</strong>
              <ul>
                <li><strong>Nút lá (Leaves):</strong> Các toán hạng (hằng số <code>3, 10</code> hoặc biến <code>a, b, id</code>).</li>
                <li><strong>Nút trong (Internal nodes):</strong> Các toán tử (2 ngôi <code>+, -, *, /, ^</code> có 2 con <code>left, right</code>; 1 ngôi <code>-</code> âm có 1 con).</li>
                <li><strong>Gốc (Root):</strong> Phép toán được thực hiện <strong>SAU CÙNG</strong>. Không cần lưu dấu ngoặc <code>( )</code> trên cây vì cấu trúc cha–con đã quy định hoàn toàn thứ tự tính toán!</li>
              </ul>
            </li>
            <li><strong>So sánh Parse Tree (CST) vs. Expression Tree (AST):</strong>
              <table class="data-table">
                <thead><tr><th>Đặc điểm</th><th>Parse Tree (Cây phân tích cú pháp)</th><th>Expression Tree (AST)</th></tr></thead>
                <tbody>
                  <tr><td>Nút trong</td><td>Các biến văn phạm (<code>E, E', T, T', F</code>)</td><td>Các toán tử (<code>+, -, *, /, ^</code>)</td></tr>
                  <tr><td>Nút lá</td><td>Mọi terminal: số, biến, toán tử, dấu <code>( )</code>, và <code>ε</code></td><td>Chỉ các toán hạng (số, biến)</td></tr>
                  <tr><td>Mục đích</td><td>Chứng minh chuỗi hợp lệ theo luật CFG</td><td>Tính giá trị biểu thức (Evaluation) & sinh mã</td></tr>
                </tbody>
              </table>
            </li>
          </ul>
        `
      },
      {
        heading: "4.2. Mã hóa Độ ưu tiên & Tính kết hợp + Bẫy Khử Đệ quy trái",
        html: `
          <ul>
            <li><strong>5 mức độ ưu tiên từ CAO xuống THẤP:</strong>
              <ol>
                <li>Ngoặc <code>( E )</code>, số, biến (ở tầng sâu nhất của CFG: <code>A → (E) | num</code>).</li>
                <li>Lũy thừa <code>^</code> — <strong>Kết hợp PHẢI</strong> (<code>2 ^ 3 ^ 2 = 2^(3^2) = 512</code>).</li>
                <li>Dấu âm một ngôi <code>-</code> — <strong>Kết hợp PHẢI</strong> (<code>-2 ^ 2 = -(2^2) = -4</code>).</li>
                <li>Nhân <code>*</code>, Chia <code>/</code> — <strong>Kết hợp TRÁI</strong> (<code>18 / 3 / 2 = (18 / 3) / 2 = 3</code>).</li>
                <li>Cộng <code>+</code>, Trừ <code>-</code> — <strong>Kết hợp TRÁI</strong> (<code>10 - 3 - 2 = (10 - 3) - 2 = 5</code>).</li>
              </ol>
            </li>
          </ul>
          <div class="callout callout-warn">
            <strong>💡 Lưu ý ăn điểm câu hỏi lý thuyết nâng cao:</strong> Khi khử đệ quy trái <code>E → E - T | T</code> thành <code>E → T E', E' → - T E' | ε</code> để dùng cho LL(1), luật của <code>E'</code> bị biến thành đệ quy phải. Để Expression Tree không bị lệch sang kết hợp phải <code>10 - (3 - 2) = 9</code>, bộ Parser phải <strong>thu gọn tạo nút <code>BinaryOp('-', left, T)</code> ngay sau khi đọc xong <code>T</code></strong> (trước khi mở rộng <code>E'</code> kế tiếp)!
          </div>
        `
      },
      {
        heading: "4.3. Ba Phép Duyệt Cây, Thuật toán Dựng Cây & Định giá Post-order",
        html: `
          <ul>
            <li><strong>3 Phép duyệt cây chuẩn:</strong>
              <ul>
                <li><strong>Pre-order (Gốc → Trái → Phải):</strong> Tạo biểu thức <strong>Tiền tố (Prefix / Polish Notation)</strong>, không cần ngoặc.</li>
                <li><strong>In-order (Trái → Gốc → Phải):</strong> Tạo biểu thức <strong>Trung tố (Infix)</strong> (cần bọc ngoặc <code>(L op R)</code> tại mỗi nút trong để không mất thứ tự ưu tiên).</li>
                <li><strong>Post-order (Trái → Phải → Gốc):</strong> Tạo biểu thức <strong>Hậu tố (Postfix / RPN)</strong> và dùng để <strong>Định giá biểu thức (Evaluation)</strong> từ lá lên gốc.</li>
              </ul>
            </li>
            <li><strong>Thuật toán dựng Expression Tree từ Postfix bằng Stack:</strong>
              <ol>
                <li>Đọc từng token từ trái sang phải.</li>
                <li>Nếu là <strong>toán hạng</strong>: tạo nút lá và <code>Push</code> vào Stack.</li>
                <li>Nếu là <strong>toán tử 2 ngôi <code>op</code></strong>:
                  <br/>– <code>Pop</code> đỉnh Stack lần 1 làm <strong>con PHẢI (<code>right</code>)</strong>.
                  <br/>– <code>Pop</code> đỉnh Stack lần 2 làm <strong>con TRÁI (<code>left</code>)</strong>.
                  <br/>– Tạo nút <code>Node(op, left, right)</code> và <code>Push</code> lại vào Stack.
                </li>
              </ol>
            </li>
            <li><strong>Mẹo vẽ nhanh Expression Tree từ biểu thức Infix trên giấy thi:</strong>
              Tìm toán tử <strong>nằm ngoài mọi dấu ngoặc</strong> có <strong>độ ưu tiên thấp nhất</strong>. Nếu có nhiều toán tử ngang cấp kết hợp trái (<code>+, -, *, /</code>), chọn toán tử <strong>ngoài cùng bên PHẢI</strong> làm gốc; nếu kết hợp phải (<code>^</code>), chọn toán tử <strong>ngoài cùng bên TRÁI</strong> làm gốc!
            </li>
          </ul>
        `
      }
    ]
  },

  t5: {
    title: "Chuyên đề 5: Máy Turing (Turing Machines) & Giới hạn Tính toán",
    source: "TM.pdf (662 trang animation – Stanford CS103)",
    solverId: "s5",
    sections: [
      {
        heading: "5.1. Mô hình Băng vô hạn & Tập 6 Lệnh Lập trình TM (Slide 25–95)",
        html: `
          <ul>
            <li><strong>Cấu tạo:</strong> Băng vô hạn 2 chiều chia thành các ô. Ban đầu chứa chuỗi input (<strong>input không được chứa <code>Blank</code></strong>), xung quanh là vô hạn ô <code>Blank</code>. Đầu đọc/ghi bắt đầu ở ký tự đầu tiên của input.</li>
            <li><strong>6 câu lệnh chuẩn trong Slide CS103 (Slide 95):</strong>
              <table class="data-table">
                <thead><tr><th>Câu lệnh</th><th>Hành vi thực thi</th></tr></thead>
                <tbody>
                  <tr><td><code>Move Left</code> / <code>Move Right</code></td><td>Dịch đầu đọc sang trái hoặc phải đúng 1 ô.</td></tr>
                  <tr><td><code>Write &lt;symbol&gt;</code></td><td>Ghi đè ô hiện tại bằng <code>Blank</code> hoặc ký tự <code>'a'</code>, <code>'x'</code>...</td></tr>
                  <tr><td><code>Goto &lt;label&gt;</code></td><td>Nhảy không điều kiện tới nhãn <code>label:</code>.</td></tr>
                  <tr><td><code>Return True</code> / <code>Return False</code></td><td>Dừng máy và Chấp nhận (<code>True</code>) hoặc Từ chối (<code>False</code>). Rơi khỏi dòng cuối cùng = <code>Return False</code>.</td></tr>
                  <tr><td><code>If &lt;symbol&gt; &lt;cmd&gt;</code></td><td>Nếu ô hiện tại là <code>&lt;symbol&gt;</code> thì chạy <code>&lt;cmd&gt;</code>.</td></tr>
                  <tr><td><code>If Not &lt;symbol&gt; &lt;cmd&gt;</code></td><td>Nếu ô hiện tại khác <code>&lt;symbol&gt;</code> thì chạy <code>&lt;cmd&gt;</code>.</td></tr>
                </tbody>
              </table>
            </li>
          </ul>
        `
      },
      {
        heading: "5.2. Ba Chương trình Mẫu Cốt lõi trong Slide & Bẫy Lỗ trống (Blank Hole)",
        html: `
          <h4>1. Ngôn ngữ <code>L = {aⁿbⁿ | n ∈ ℕ}</code> (Xóa ở 2 đầu bằng <code>Blank</code> – Slide 272)</h4>
          <pre class="code-block">Start:
    If Blank Return True
    If 'b' Return False
    Write Blank
ZipRight:
    Move Right
    If Not Blank Goto ZipRight
    Move Left
    If Not 'b' Return False
    Write Blank
ZipLeft:
    Move Left
    If Not Blank Goto ZipLeft
    Move Right
    Goto Start</pre>

          <h4>2. Ngôn ngữ <code>L = {w ∈ {a,b}* | #a(w) = #b(w)}</code> (Gạch chéo bằng <code>'x'</code> – Slide 645)</h4>
          <div class="callout callout-danger">
            <strong>⚠️ Bẫy Lỗ trống giữa chuỗi ("A Caveat" – Slide 281–307):</strong> Nếu ta xóa một ký tự ở <strong>giữa chuỗi</strong> bằng <code>Write Blank</code>, băng sẽ bị thủng một ô <code>Blank</code> ở giữa làm máy tưởng nhầm đã chạm ranh giới cuối chuỗi! Do đó khi gạch ở giữa chuỗi, <strong>BẮT BUỘC dùng ký tự đánh dấu phụ như <code>'x'</code></strong> và luôn kiểm tra <code>If Blank Return False</code> trong vòng lặp tìm kiếm!
          </div>
          <pre class="code-block">Start:
    If 'a' Goto FoundA
    If 'b' Goto FoundB
    If Blank Return True
    Move Right
    Goto Start
FoundA:
    Write 'x'
LoopA:
    Move Right
    If 'a' Goto LoopA
    If 'x' Goto LoopA
    If Blank Return False
    Write 'x'
    Goto GoHome
GoHome:
    Move Left
    If Not Blank Goto GoHome
    Move Right
    Goto Start
FoundB:
    Write 'x'
LoopB:
    Move Right
    If 'b' Goto LoopB
    If 'x' Goto LoopB
    If Blank Return False
    Write 'x'
    Goto GoHome</pre>

          <h4>3. Kỹ thuật Hợp thành (Composition / Subroutines – Slide 646–660)</h4>
          <ul>
            <li><strong>Sắp xếp + <code>aⁿbⁿ</code>:</strong> TM 1 đổi chỗ mọi cặp <code>ba → ab</code> cho tới khi hết nghịch thế, rồi chuyển sang TM 2 kiểm tra <code>aⁿbⁿ</code>.</li>
            <li><strong>Fibonacci thập phân:</strong> TM 1 đổi số hệ 10 (vd <code>13</code>) sang hệ nhất phân (<code>a¹³</code>), rồi TM 2 dùng 2 ký tự đánh dấu luân phiên <code>x, y</code> mở rộng dãy Fibonacci (<code>xy → yyx → xxxyy → yyyyyxxx → xxxxxxxxyyyyy</code>).</li>
          </ul>
        `
      },
      {
        heading: "5.3. Đối chiếu Định nghĩa 7-Tuple Cổ điển, Khả quyết & Luận đề Church–Turing",
        html: `
          <ul>
            <li><strong>Định nghĩa 7-tuple (Sipser):</strong> <code>M = (Q, Σ, Γ, δ, q₀, q_accept, q_reject)</code> với <code>Σ ⊂ Γ</code>, <code>Blank ∈ Γ \\ Σ</code>, và hàm chuyển <code>δ: Q × Γ → Q × Γ × {L, R}</code> (ký hiệu trên cung: <code>a → b, R</code>).</li>
            <li><strong>Cấu hình (Configuration):</strong> Viết <code>u q v</code> nghĩa là băng đang chứa <code>uv</code>, máy ở trạng thái <code>q</code> và đầu đọc đang đặt tại <strong>ký tự đầu tiên của <code>v</code></strong>.</li>
            <li><strong>Turing-Recognizable vs. Turing-Decidable:</strong>
              <ul>
                <li><strong>Recognizer:</strong> Chấp nhận nếu <code>w ∈ L</code>; nếu <code>w ∉ L</code> có thể từ chối hoặc <strong>lặp vô hạn</strong>.</li>
                <li><strong>Decider:</strong> <strong>Luôn dừng</strong> trên mọi input (<code>w ∈ L → True</code>, <code>w ∉ L → False</code>).</li>
              </ul>
            </li>
            <li><strong>Luận đề Church–Turing:</strong> Mọi thuật toán tính toán thực hiện được trên bất kỳ máy tính nào đều tương đương với Máy Turing.</li>
          </ul>
        `
      }
    ]
  }
};
