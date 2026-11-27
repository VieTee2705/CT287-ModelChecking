// Ngân hàng Bài tập Tự luận Mẫu & Trắc nghiệm Bẫy Lý thuyết Cuối kỳ CT287
window.CT287_EXERCISES = [
  // CHUYÊN ĐỀ 1: SETS & PROOFS
  {
    id: "ex_t1_1",
    topic: "t1",
    topicLabel: "1. Set & Proofs",
    source: "Slide 17–19 (1 - Set and Proofs.pdf)",
    title: "Chứng minh phần bù của tập con hữu hạn trong tập vô hạn là vô hạn",
    question: "Cho <code>S</code> là một tập con hữu hạn của tập vô hạn <code>U</code>. Gọi <code>T</code> là phần bù của <code>S</code> trong <code>U</code> (tức <code>T = U - S</code>). Hãy dùng kỹ thuật <strong>Quy về định nghĩa (Reduction to definitions)</strong> kết hợp <strong>Chứng minh phản chứng (Proof by contradiction)</strong> để chứng minh <code>T</code> là tập vô hạn.",
    hint: "Bước 1: Đổi 'S hữu hạn', 'U vô hạn', 'T là phần bù của S trong U' sang định nghĩa toán học (||S|| = n, S ∪ T = U, S ∩ T = ∅). Bước 2: Giả sử ngược lại T hữu hạn (||T|| = m) rồi tính ||U||.",
    solution: `
      <strong>Lời giải tự luận chuẩn (4 bước):</strong>
      <ol>
        <li><strong>Quy giả thiết về định nghĩa:</strong>
          <ul>
            <li><code>S</code> hữu hạn ⟹ tồn tại số nguyên không âm <code>n</code> sao cho <code>||S|| = n</code>.</li>
            <li><code>U</code> vô hạn ⟹ không tồn tại số nguyên <code>p</code> nào sao cho <code>||U|| = p</code>.</li>
            <li><code>T</code> là phần bù của <code>S</code> trong <code>U</code> ⟹ <code>S ∪ T = U</code> và <code>S ∩ T = ∅</code>.</li>
          </ul>
        </li>
        <li><strong>Giả sử phản chứng (H ∧ ¬C):</strong> Giả sử ngược lại kết luận là sai, tức là <strong><code>T</code> là tập hữu hạn</strong>. Khi đó tồn tại số nguyên không âm <code>m</code> sao cho <code>||T|| = m</code>.</li>
        <li><strong>Suy ra mâu thuẫn:</strong> Vì <code>S ∪ T = U</code> và <code>S ∩ T = ∅</code> nên số phần tử của <code>U</code> là:
          <br/><code>||U|| = ||S|| + ||T|| = n + m</code>.
          <br/>Vì <code>n + m</code> là một số nguyên nên <code>U</code> là tập hữu hạn — <strong>mâu thuẫn</strong> với giả thiết <code>U</code> vô hạn!
        </li>
        <li><strong>Kết luận:</strong> Giả sử phản chứng sai. Vậy <code>T</code> là tập vô hạn. ∎</li>
      </ol>
    `
  },
  {
    id: "ex_t1_2",
    topic: "t1",
    topicLabel: "1. Set & Proofs",
    source: "Slide 24 (1 - Set and Proofs.pdf)",
    title: "Chứng minh quy nạp tổng bình phương từ 0 đến n",
    question: "Chứng minh bằng <strong>quy nạp toán học</strong> rằng với mọi số nguyên <code>n ≥ 0</code>:<br/><code>∑_{i=0..n} i² = n(n + 1)(2n + 1) / 6</code>.",
    hint: "Trình bày rõ 3 phần: (1) Bước cơ sở n = 0; (2) Giả thiết quy nạp với n = k ≥ 0; (3) Bước quy nạp xét n = k + 1, đặt nhân tử chung (k + 1)/6 và phân tích 2k² + 7k + 6 = (k + 2)(2k + 3).",
    solution: `
      <strong>Lời giải tự luận chuẩn:</strong>
      <ul>
        <li><strong>Bước cơ sở (n = 0):</strong>
          <br/><code>VT = 0² = 0</code>; <code>VP = 0(0+1)(2·0+1)/6 = 0</code>. Vì <code>VT = VP</code> nên mệnh đề đúng với <code>n = 0</code>.
        </li>
        <li><strong>Giả thiết quy nạp:</strong> Giả sử mệnh đề đúng với <code>n = k ≥ 0</code>, tức là:
          <br/><code>∑_{i=0..k} i² = k(k + 1)(2k + 1) / 6</code>.
        </li>
        <li><strong>Bước quy nạp:</strong> Ta chứng minh mệnh đề đúng với <code>n = k + 1</code>, tức cần chứng minh:
          <br/><code>∑_{i=0..k+1} i² = (k + 1)(k + 2)(2k + 3) / 6</code>.
          <br/>Thật vậy:
          <br/><code>VT = (∑_{i=0..k} i²) + (k + 1)²</code>
          <br/><code>   = k(k + 1)(2k + 1)/6 + (k + 1)²</code> <em>(theo giả thiết quy nạp)</em>
          <br/><code>   = [(k + 1) / 6] · [k(2k + 1) + 6(k + 1)]</code>
          <br/><code>   = [(k + 1) / 6] · (2k² + 7k + 6)</code>
          <br/><code>   = (k + 1)(k + 2)(2k + 3) / 6 = VP</code>.
        </li>
        <li><strong>Kết luận:</strong> Theo nguyên lý quy nạp toán học, đẳng thức đúng với mọi <code>n ≥ 0</code>. ∎</li>
      </ul>
    `
  },
  {
    id: "ex_t1_3",
    topic: "t1",
    topicLabel: "1. Set & Proofs",
    source: "Slide 16 (1 - Set and Proofs.pdf)",
    title: "Chứng minh bất đẳng thức 2ˣ ≥ x² và suy diễn Định lý 2",
    question: "a) Chứng minh Định lý 1: Với mọi số nguyên <code>x ≥ 4</code> thì <code>2ˣ ≥ x²</code>.<br/>b) Dùng suy diễn trực tiếp từ Định lý 1 để chứng minh Định lý 2: <em>Nếu x là tổng bình phương của 4 số nguyên dương thì <code>2ˣ ≥ x²</code>.</em>",
    hint: "Câu a: Quy nạp từ x = 4, lưu ý 2^(k+1) = 2·2^k ≥ 2k² = k² + k² ≥ k² + 2k + 1 (vì với k ≥ 4 thì (k-1)² = k² - 2k + 1 ≥ 9 > 2). Câu b: Tổng bình phương của 4 số nguyên dương ≥ 1² + 1² + 1² + 1² = 4.",
    solution: `
      <strong>Lời giải tự luận chuẩn:</strong>
      <p><strong>a) Chứng minh Định lý 1 bằng quy nạp theo x ≥ 4:</strong></p>
      <ul>
        <li><strong>Cơ sở (x = 4):</strong> <code>2⁴ = 16 ≥ 4² = 16</code> (Đúng).</li>
        <li><strong>Giả thiết quy nạp:</strong> Giả sử <code>2ᵏ ≥ k²</code> với <code>k ≥ 4</code>.</li>
        <li><strong>Bước quy nạp:</strong> Xét <code>x = k + 1</code>:
          <br/><code>2ᵏ⁺¹ = 2 · 2ᵏ ≥ 2k² = k² + k²</code> (theo GTQN).
          <br/>Vì <code>k ≥ 4 ⇒ k - 1 ≥ 3 ⇒ (k - 1)² ≥ 9 > 2 ⇒ k² - 2k - 1 > 0 ⇒ k² > 2k + 1</code>.
          <br/>Do đó <code>2ᵏ⁺¹ ≥ k² + k² > k² + 2k + 1 = (k + 1)²</code>. Vậy mệnh đề đúng với mọi <code>x ≥ 4</code>.
        </li>
      </ul>
      <p><strong>b) Chứng minh suy diễn Định lý 2:</strong></p>
      <ul>
        <li>Giả sử <code>x = a² + b² + c² + d²</code> với <code>a, b, c, d ∈ ℤ⁺</code>.</li>
        <li>Vì <code>a, b, c, d ≥ 1</code> nên <code>a² ≥ 1, b² ≥ 1, c² ≥ 1, d² ≥ 1</code>.</li>
        <li>Cộng vế: <code>x = a² + b² + c² + d² ≥ 1 + 1 + 1 + 1 = 4</code>.</li>
        <li>Áp dụng trực tiếp <strong>Định lý 1</strong> cho số nguyên <code>x ≥ 4</code>, suy ra <code>2ˣ ≥ x²</code>. ∎</li>
      </ul>
    `
  },
  {
    id: "ex_t1_4",
    topic: "t1",
    topicLabel: "1. Set & Proofs",
    source: "Slide 13–14 (1 - Set and Proofs.pdf)",
    title: "Kiểm tra Quan hệ tương đương đồng dư modulo m",
    question: "Trên tập số nguyên <code>ℤ</code>, định nghĩa quan hệ <code>R</code> như sau: <code>(a, b) ∈ R ⇔ (a - b) chia hết cho 3</code>. Chứng minh <code>R</code> là một <strong>quan hệ tương đương</strong> trên <code>ℤ</code> và chỉ ra các lớp tương đương.",
    hint: "Kiểm tra lần lượt 3 tính chất: Phản xạ (a - a = 0 = 3·0), Đối xứng (a - b = 3k ⇒ b - a = 3(-k)), Bắc cầu (a - b = 3k và b - c = 3m ⇒ a - c = 3(k+m)).",
    solution: `
      <strong>Lời giải tự luận chuẩn:</strong>
      <ol>
        <li><strong>Tính phản xạ (Reflexive):</strong> Với mọi <code>a ∈ ℤ</code>, ta có <code>a - a = 0 = 3 · 0</code> chia hết cho 3 ⟹ <code>(a, a) ∈ R</code>.</li>
        <li><strong>Tính đối xứng (Symmetric):</strong> Với mọi <code>a, b ∈ ℤ</code>, giả sử <code>(a, b) ∈ R</code> ⟹ tồn tại <code>k ∈ ℤ</code> sao cho <code>a - b = 3k</code>. Khi đó <code>b - a = -(a - b) = 3(-k)</code> với <code>-k ∈ ℤ</code> ⟹ <code>(b, a) ∈ R</code>.</li>
        <li><strong>Tính bắc cầu (Transitive):</strong> Với mọi <code>a, b, c ∈ ℤ</code>, giả sử <code>(a, b) ∈ R</code> và <code>(b, c) ∈ R</code> ⟹ tồn tại <code>k, m ∈ ℤ</code> sao cho <code>a - b = 3k</code> và <code>b - c = 3m</code>. Cộng hai vế:
          <br/><code>a - c = (a - b) + (b - c) = 3(k + m)</code> chia hết cho 3 ⟹ <code>(a, c) ∈ R</code>.
        </li>
      </ol>
      <p>Vậy <code>R</code> thỏa cả 3 tính chất nên là <strong>quan hệ tương đương</strong>. Có 3 lớp tương đương theo số dư chia 3 là: <code>[0] = {3k}</code>, <code>[1] = {3k + 1}</code>, <code>[2] = {3k + 2}</code>. ∎</p>
    `
  },

  // CHUYÊN ĐỀ 2: DFA, NFA, NFA-e & REGEX
  {
    id: "ex_t2_1",
    topic: "t2",
    topicLabel: "2. DFA, NFA & Regex",
    source: "Slide 6–7 (3 - Finite Automata 2.pdf)",
    title: "Thiết kế DFA bằng kỹ thuật Phép bù (Không chứa chuỗi con 'aa')",
    question: "Trên bảng chữ cái <code>Σ = {a, b}</code>, hãy thiết kế <strong>DFA</strong> nhận dạng ngôn ngữ:<br/><code>L = {w ∈ {a, b}* | w KHÔNG chứa 'aa' làm chuỗi con}</code>.",
    hint: "Bước 1: Thiết kế DFA cho ngôn ngữ đối lập L₁ = {w | w chứa 'aa'} gồm 3 trạng thái: q₀ (vừa đọc b hoặc đầu chuỗi), q₁ (vừa đọc một chữ a), q₂ (đã gặp aa – tự lặp trên a, b). Bước 2: Đảo trạng thái chấp nhận F' = Q - F!",
    solution: `
      <strong>Lời giải tự luận chuẩn:</strong>
      <ol>
        <li><strong>Bước 1 — Thiết kế DFA <code>D₁</code> nhận dạng <code>L₁ = {w | w chứa 'aa'}</code>:</strong>
          <ul>
            <li><code>q₀</code> (start): chưa có <code>a</code> liên tiếp ở cuối (<code>a → q₁, b → q₀</code>).</li>
            <li><code>q₁</code>: vừa đọc đúng 1 ký tự <code>a</code> ở cuối (<code>a → q₂, b → q₀</code>).</li>
            <li><code>q₂</code> (accept của <code>D₁</code>): đã xuất hiện <code>aa</code> (<code>a → q₂, b → q₂</code>).</li>
          </ul>
        </li>
        <li><strong>Bước 2 — Lấy phần bù <code>L = L̄₁</code> bằng cách đảo trạng thái chấp nhận:</strong>
          <br/>Giữ nguyên toàn bộ hàm chuyển <code>δ</code>, đổi tập chấp nhận từ <code>{q₂}</code> thành <code>F = Q - {q₂} = {q₀, q₁}</code>:
          <table class="data-table">
            <thead><tr><th>Trạng thái</th><th>Đọc a</th><th>Đọc b</th><th>Ý nghĩa</th></tr></thead>
            <tbody>
              <tr><td><code>-> * q₀</code></td><td><code>q₁</code></td><td><code>q₀</code></td><td>Hợp lệ, kết thúc khác a (hoặc ε)</td></tr>
              <tr><td><code>* q₁</code></td><td><code>q₂</code></td><td><code>q₀</code></td><td>Hợp lệ, vừa kết thúc bằng một chữ a</td></tr>
              <tr><td><code>q₂</code></td><td><code>q₂</code></td><td><code>q₂</code></td><td>Trạng thái bẫy (đã vi phạm chứa aa)</td></tr>
            </tbody>
          </table>
        </li>
      </ol>
    `
  },
  {
    id: "ex_t2_2",
    topic: "t2",
    topicLabel: "2. DFA, NFA & Regex",
    source: "Slide 13–23 (4 - Finite Automata 3.pdf)",
    title: "Biến đổi NFA-ε 5 trạng thái sang DFA (Bài mẫu lớn trong Slide FA3)",
    question: "Cho NFA-ε trên <code>Σ = {a, b}</code> gồm <code>Q = {q₀, q₁, q₂, q₃, q₄}</code>, bắt đầu tại <code>q₀</code>, chấp nhận <code>F = {q₃}</code>, và các cung chuyển:<br/><code>q₀ --a--> q₁</code>, <code>q₀ --ε--> q₃</code>; <code>q₁ --b--> q₂</code>; <code>q₂ --a,b--> q₀</code>; <code>q₃ --a,b--> q₄</code>; <code>q₄ --b--> q₃</code>.<br/>Hãy tính <code>ε-closure</code> của từng trạng thái và lập bảng chuyển trạng thái của <strong>DFA</strong> tương đương.",
    hint: "Tính ε-closure(q₀) = {q₀, q₃}, các trạng thái khác chỉ chứa chính nó. Trạng thái đầu DFA là A = {q₀, q₃}. Cẩn thận nhất ở dòng D = {q₂, q₃}: khi đọc a hoặc b sẽ đi tới {q₀, q₄}, lấy ε-closure({q₀, q₄}) phải ra {q₀, q₃, q₄}!",
    solution: `
      <strong>Lời giải tự luận chuẩn:</strong>
      <p><strong>1. Tính ε-closure cho từng trạng thái:</strong></p>
      <ul>
        <li><code>ε-closure(q₀) = {q₀, q₃}</code>; <code>ε-closure(q₁) = {q₁}</code>; <code>ε-closure(q₂) = {q₂}</code>; <code>ε-closure(q₃) = {q₃}</code>; <code>ε-closure(q₄) = {q₄}</code>.</li>
      </ul>
      <p><strong>2. Bảng chuyển trạng thái DFA (Subset Construction với ε-closure):</strong></p>
      <table class="data-table">
        <thead><tr><th>Trạng thái DFA</th><th>Tên</th><th>Đọc a</th><th>Đọc b</th></tr></thead>
        <tbody>
          <tr><td><code>-> * {q₀, q₃}</code></td><td><strong>A</strong></td><td><code>{q₁, q₄}</code> (B)</td><td><code>{q₄}</code> (C)</td></tr>
          <tr><td><code>{q₁, q₄}</code></td><td><strong>B</strong></td><td><code>Φ</code> (H)</td><td><code>{q₂, q₃}</code> (D)</td></tr>
          <tr><td><code>{q₄}</code></td><td><strong>C</strong></td><td><code>Φ</code> (H)</td><td><code>{q₃}</code> (E)</td></tr>
          <tr><td><code>* {q₂, q₃}</code></td><td><strong>D</strong></td><td><code>{q₀, q₃, q₄}</code> (F)</td><td><code>{q₀, q₃, q₄}</code> (F)</td></tr>
          <tr><td><code>* {q₃}</code></td><td><strong>E</strong></td><td><code>{q₄}</code> (C)</td><td><code>{q₄}</code> (C)</td></tr>
          <tr><td><code>* {q₀, q₃, q₄}</code></td><td><strong>F</strong></td><td><code>{q₁, q₄}</code> (B)</td><td><code>{q₃, q₄}</code> (G)</td></tr>
          <tr><td><code>* {q₃, q₄}</code></td><td><strong>G</strong></td><td><code>{q₄}</code> (C)</td><td><code>{q₃, q₄}</code> (G)</td></tr>
          <tr><td><code>Φ</code></td><td><strong>H</strong></td><td><code>Φ</code> (H)</td><td><code>Φ</code> (H)</td></tr>
        </tbody>
      </table>
      <p>Các trạng thái chấp nhận của DFA là <code>F' = {A, D, E, F, G}</code> (chứa <code>q₃</code>). <em>(Bạn có thể bấm nút nạp sẵn bài này trong tab <strong>Máy Giải Bài tập → NFA-ε → DFA</strong> để xem đồ thị!)</em></p>
    `
  },
  {
    id: "ex_t2_3",
    topic: "t2",
    topicLabel: "2. DFA, NFA & Regex",
    source: "Slide 105–138 (5 - Regular expression.pdf)",
    title: "Chuyển DFA / NFA sang Biểu thức Chính quy bằng Khử trạng thái (GNFA)",
    question: "Cho DFA 2 trạng thái trên <code>Σ = {0, 1}</code> nhận dạng chuỗi có số lượng chữ số <code>1</code> là số lẻ: <code>q₀</code> (start), <code>q₁</code> (accept); <code>q₀ --0--> q₀</code>, <code>q₀ --1--> q₁</code>, <code>q₁ --0--> q₁</code>, <code>q₁ --1--> q₀</code>.<br/>Hãy trình bày từng bước thuật toán <strong>Khử trạng thái (State Elimination)</strong> để tìm Regular Expression tương đương.",
    hint: "Bước 1: Thêm q_s --ε--> q₀ và q₁ --ε--> q_f. Bước 2: Khử q₀ (chú ý có 2 đường đi qua q₀ là q_s → q₀ → q₁ và vòng lặp q₁ → q₀ → q₁!). Bước 3: Khử q₁ để lấy cung q_s → q_f.",
    solution: `
      <strong>Lời giải tự luận chuẩn:</strong>
      <ol>
        <li><strong>Bước 1 (Tạo GNFA chuẩn):</strong> Thêm trạng thái đầu mới <code>q_s --ε--> q₀</code> và trạng thái cuối mới <code>q₁ --ε--> q_f</code> (bỏ dấu chấp nhận ở <code>q₁</code>).</li>
        <li><strong>Bước 2 (Khử trạng thái <code>q₀</code>):</strong>
          <ul>
            <li>Các đỉnh đi vào <code>q₀</code>: <code>{q_s, q₁}</code>. Đỉnh đi ra từ <code>q₀</code>: <code>{q₁}</code>. Vòng khuyên tại <code>q₀</code>: <code>R_stay = 0</code>.</li>
            <li>Cặp <code>(q_s, q₁)</code>: Tạo cung <code>q_s → q₁</code> nhãn <code>(ε)(0)*(1) = 0*1</code>.</li>
            <li>Cặp <code>(q₁, q₁)</code>: Tạo vòng khuyên mới trên <code>q₁</code> nhãn <code>(1)(0)*(1) = 10*1</code>. Gộp với vòng khuyên cũ <code>0</code> tại <code>q₁</code> thành: <code>0 ∪ 10*1</code>.</li>
          </ul>
        </li>
        <li><strong>Bước 3 (Khử trạng thái <code>q₁</code>):</strong>
          <ul>
            <li>Chỉ còn cặp <code>(q_s, q_f)</code> đi qua <code>q₁</code> với <code>R_in = 0*1</code>, <code>R_stay = (0 ∪ 10*1)</code>, <code>R_out = ε</code>.</li>
            <li>Cung duy nhất <code>q_s → q_f</code> có nhãn: <strong><code>0*1(0 ∪ 10*1)*</code></strong>. ∎</li>
          </ul>
        </li>
      </ol>
    `
  },
  {
    id: "ex_t2_4",
    topic: "t2",
    topicLabel: "2. DFA, NFA & Regex",
    source: "Slide 21–64 (5 - Regular expression.pdf)",
    title: "Thiết kế Biểu thức Chính quy cho 4 mẫu ngôn ngữ kinh điển",
    question: "Trên bảng chữ cái <code>Σ = {a, b}</code>, hãy viết Regular Expression cho các ngôn ngữ sau:<br/>a) <code>L₁ = {w | w có nhiều nhất một ký tự a}</code>.<br/>b) <code>L₂ = {w | |w| chia hết cho 3}</code>.<br/>c) <code>L₃ = {w | w không chứa hai ký tự a liên tiếp}</code>.<br/>d) <code>L₄ = {w | w có số lượng ký tự a là số chẵn}</code>.",
    hint: "a) Chú ý Slide 36: b*(a ∪ ε)b* hoặc b*ab* ∪ b*. b) Gom từng cụm 3 ký tự (ΣΣΣ)*. c) Mỗi chữ a (trừ cuối chuỗi) phải có ít nhất một chữ b đi ngay sau. d) Ghép từng cặp 2 chữ a.",
    solution: `
      <strong>Lời giải chuẩn:</strong>
      <ul>
        <li><strong>a) Nhiều nhất 1 chữ a:</strong> <code>b*(a ∪ ε)b*</code> (hoặc viết tắt <code>b*a?b*</code> hay <code>b*ab* ∪ b*</code>). <em>Lưu ý: <code>b*a*b*</code> là SAI!</em></li>
        <li><strong>b) Độ dài chia hết cho 3:</strong> <code>((a ∪ b)(a ∪ b)(a ∪ b))*</code> (hoặc viết tắt <code>(Σ³)*</code>).</li>
        <li><strong>c) Không chứa 'aa':</strong> <code>b*(ab⁺)*(a ∪ ε)</code> hoặc <code>(b ∪ ab)*(a ∪ ε)</code>.</li>
        <li><strong>d) Số chữ a chẵn:</strong> <code>b*(ab*ab*)*</code>.</li>
      </ul>
    `
  },

  // CHUYÊN ĐỀ 3: CFG & LL(1) PARSER
  {
    id: "ex_t3_1",
    topic: "t3",
    topicLabel: "3. CFG & LL(1) Parser",
    source: "Slide 14–16 (6a.pdf)",
    title: "Thiết kế CFG cho ngôn ngữ số 0 bằng số 1 và chứng minh Consistency & Completeness",
    question: "Cho ngôn ngữ <code>L = {w ∈ {0, 1}* | số lượng chữ số 0 bằng số lượng chữ số 1}</code>.<br/>a) Viết văn phạm phi ngữ cảnh <code>G</code> cho <code>L</code> và viết dẫn xuất cho chuỗi <code>011100</code>.<br/>b) Trình bày chứng minh <strong>Tính nhất quán (Consistency)</strong> và <strong>Tính đầy đủ (Completeness)</strong> của văn phạm đó.",
    hint: "Văn phạm Slide 15: S → 0S1S | 1S0S | ε. Chứng minh Completeness bằng cách xét đồ thị chênh lệch số 0 và số 1: nếu chuỗi bắt đầu bằng 0 thì phải có vị trí đầu tiên đạt cân bằng tại một chữ số 1, tách chuỗi thành 0w1x.",
    solution: `
      <strong>Lời giải tự luận chuẩn:</strong>
      <p><strong>a) Văn phạm CFG và dẫn xuất:</strong></p>
      <ul>
        <li>Luật sinh: <code>S → 0S1S | 1S0S | ε</code>.</li>
        <li>Dẫn xuất chuỗi <code>011100</code> (Slide 15):
          <br/><code>S ⇒ 0S1S ⇒ 01S ⇒ 011S0S ⇒ 0111S0S0S ⇒ 01110S0S ⇒ 011100S ⇒ 011100</code>.
        </li>
      </ul>
      <p><strong>b) Chứng minh Consistency & Completeness:</strong></p>
      <ul>
        <li><strong>Tính nhất quán (Consistency – <code>L(G) ⊆ L</code>):</strong> Quy nạp theo số bước dẫn xuất: luật cơ sở <code>S → ε</code> có 0 số <code>0</code> và 0 số <code>1</code>; mỗi bước áp dụng <code>S → 0S1S</code> hoặc <code>S → 1S0S</code> luôn thêm đúng một chữ <code>0</code> và một chữ <code>1</code>. Do đó mọi chuỗi sinh ra đều có số <code>0</code> bằng số <code>1</code>.</li>
        <li><strong>Tính đầy đủ (Completeness – <code>L ⊆ L(G)</code>):</strong> Quy nạp mạnh theo độ dài chuỗi <code>|u|</code> với <code>u ∈ L</code>:
          <ul>
            <li>Cơ sở <code>|u| = 0</code>: <code>u = ε</code> sinh bởi <code>S ⇒ ε</code>.</li>
            <li>Với <code>|u| > 0</code>: Giả sử <code>u</code> bắt đầu bằng <code>0</code> (trường hợp bắt đầu bằng <code>1</code> tương tự). Khi đi từ đầu đến cuối chuỗi, độ lệch <code>(#0 - #1)</code> bắt đầu từ <code>+1</code> (sau ký tự đầu) và kết thúc ở <code>0</code> (cuối chuỗi). Do đó phải tồn tại vị trí đầu tiên mà độ lệch trở về <code>0</code>, và ký tự tại vị trí đó bắt buộc là <code>1</code>.</li>
            <li>Ta tách được <code>u = 0 w 1 x</code>, trong đó cả <code>w</code> và <code>x</code> đều ngắn hơn <code>u</code> và đều có số <code>0</code> bằng số <code>1</code>. Theo giả thiết quy nạp, <code>S ⇒* w</code> và <code>S ⇒* x</code>, suy ra <code>S ⇒ 0S1S ⇒* 0w1x = u</code>. ∎</li>
          </ul>
        </li>
      </ul>
    `
  },
  {
    id: "ex_t3_2",
    topic: "t3",
    topicLabel: "3. CFG & LL(1) Parser",
    source: "Slide 13 & 18–19 (6a.pdf)",
    title: "Thiết kế CFG cho phần bù của 00*11* và cho 0ᵃ1ᵇ0ᶜ (a + c = b)",
    question: "Hãy viết văn phạm phi ngữ cảnh (CFG) cho 2 ngôn ngữ sau:<br/>a) Phần bù của ngôn ngữ biểu thức chính quy <code>00*11*</code> trên <code>{0, 1}</code>.<br/>b) <code>L = {0ᵃ 1ᵇ 0ᶜ | a, b, c ≥ 0 và a + c = b}</code>.",
    hint: "Câu a (Slide 13): Chuỗi KHÔNG có dạng 0ⁱ1ʲ (i,j ≥ 1) khi và chỉ khi nó thuộc 1 trong 3 trường hợp (OR): chứa chuỗi con '10', HOẶC chỉ toàn số 0, HOẶC chỉ toàn số 1 (cộng thêm ε). Câu b (Slide 19): Tách 1ᵇ = 1ᵃ 1ᶜ ⇒ 0ᵃ1ᵃ nối với 1ᶜ0ᶜ.",
    solution: `
      <strong>Lời giải tự luận chuẩn:</strong>
      <p><strong>a) CFG cho phần bù của <code>00*11*</code> (Slide 13):</strong></p>
      <pre class="code-block">S → A | B | C | ε
A → D 1 0 D          (chứa chuỗi con 10)
D → 0 D | 1 D | ε    (chuỗi bất kỳ thuộc {0,1}*)
B → 0 B | 0          (chỉ toàn chữ số 0)
C → 1 C | 1          (chỉ toàn chữ số 1)</pre>
      <p><strong>b) CFG cho <code>{0ᵃ 1ᵇ 0ᶜ | a + c = b}</code> (Slide 19):</strong></p>
      <p>Vì <code>b = a + c</code> nên <code>0ᵃ 1ᵇ 0ᶜ = (0ᵃ 1ᵃ)(1ᶜ 0ᶜ)</code> — là phép nối của 2 ngôn ngữ độc lập <code>T</code> và <code>U</code>:</p>
      <pre class="code-block">S → T U
T → 0 T 1 | ε
U → 1 U 0 | ε</pre>
    `
  },
  {
    id: "ex_t3_3",
    topic: "t3",
    topicLabel: "3. CFG & LL(1) Parser",
    source: "Top down parsing.pdf & Đề thi cuối kỳ",
    title: "Trọn quy trình LL(1): Khử đệ quy trái, tính FIRST/FOLLOW, Bảng LL(1) & Stack Trace",
    question: "Cho văn phạm <code>G</code>: <code>E → E + T | T</code>, <code>T → T * F | F</code>, <code>F → ( E ) | id</code>.<br/>a) Khử đệ quy trái của <code>G</code>.<br/>b) Tính tập <code>FIRST</code> và <code>FOLLOW</code> cho mọi biến.<br/>c) Lập bảng phân tích <code>LL(1)</code> và mô phỏng Stack Trace trên chuỗi <code>id + id * id</code>.",
    hint: "Sau khi khử đệ quy trái: E → T E', E' → + T E' | ε, T → F T', T' → * F T' | ε, F → ( E ) | id. Bấm vào tab 'Máy Giải Bài tập → CFG → FIRST, FOLLOW & LL(1)' để kiểm tra từng dòng Stack Trace!",
    solution: `
      <strong>Lời giải tự luận chuẩn:</strong>
      <p><strong>a) Văn phạm sau khi khử đệ quy trái:</strong></p>
      <pre class="code-block">E  → T E'
E' → + T E' | ε
T  → F T'
T' → * F T' | ε
F  → ( E ) | id</pre>
      <p><strong>b) Tập FIRST và FOLLOW:</strong></p>
      <table class="data-table">
        <thead><tr><th>Biến</th><th>FIRST</th><th>FOLLOW</th></tr></thead>
        <tbody>
          <tr><td><code>E</code></td><td><code>{ (, id }</code></td><td><code>{ ), $ }</code></td></tr>
          <tr><td><code>E'</code></td><td><code>{ +, ε }</code></td><td><code>{ ), $ }</code></td></tr>
          <tr><td><code>T</code></td><td><code>{ (, id }</code></td><td><code>{ +, ), $ }</code></td></tr>
          <tr><td><code>T'</code></td><td><code>{ *, ε }</code></td><td><code>{ +, ), $ }</code></td></tr>
          <tr><td><code>F</code></td><td><code>{ (, id }</code></td><td><code>{ *, +, ), $ }</code></td></tr>
        </tbody>
      </table>
      <p><strong>c) Bảng LL(1):</strong></p>
      <ul>
        <li><code>T[E, id] = T[E, (] = (E → T E')</code></li>
        <li><code>T[E', +] = (E' → + T E')</code>; <code>T[E', )] = T[E', $] = (E' → ε)</code></li>
        <li><code>T[T, id] = T[T, (] = (T → F T')</code></li>
        <li><code>T[T', *] = (T' → * F T')</code>; <code>T[T', +] = T[T', )] = T[T', $] = (T' → ε)</code></li>
        <li><code>T[F, id] = (F → id)</code>; <code>T[F, (] = (F → ( E ))</code></li>
      </ul>
      <p>Mỗi ô có tối đa 1 luật ⟹ Văn phạm là <strong>LL(1)</strong>. Chuỗi <code>id + id * id$</code> được chấp nhận sau 17 bước (xem chi tiết từng bước trong Máy Giải LL(1)).</p>
    `
  },

  // CHUYÊN ĐỀ 4: EXPRESSION TREES
  {
    id: "ex_t4_1",
    topic: "t4",
    topicLabel: "4. Expression Trees",
    source: "Chuyên đề 4 – Expression Trees",
    title: "Dựng Expression Tree, viết Prefix/Postfix và định giá biểu thức có lũy thừa & chia liên tiếp",
    question: "Cho biểu thức trung tố (Infix): <code>18 / 3 / 2 + 2 ^ 3 ^ 2 - 4 * 5</code>.<br/>a) Phân nhóm đầy đủ ngoặc theo đúng độ ưu tiên và tính kết hợp trái/phải, từ đó vẽ Cây biểu thức (Expression Tree).<br/>b) Viết kết quả duyệt cây theo thứ tự <strong>Pre-order (Prefix)</strong> và <strong>Post-order (Postfix)</strong>.<br/>c) Tính giá trị biểu thức theo thứ tự <strong>Post-order</strong>.",
    hint: "Chú ý 2 chỗ gài bẫy: (1) Phép chia '/' kết hợp TRÁI nên 18 / 3 / 2 = (18 / 3) / 2 = 3; (2) Lũy thừa '^' kết hợp PHẢI nên 2 ^ 3 ^ 2 = 2 ^ (3 ^ 2) = 2^9 = 512. Phép '-' cuối cùng là gốc của cả cây!",
    solution: `
      <strong>Lời giải tự luận chuẩn:</strong>
      <ol>
        <li><strong>Phân nhóm đầy đủ ngoặc:</strong>
          <br/><code>( ( (18 / 3) / 2 ) + ( 2 ^ (3 ^ 2) ) ) - (4 * 5)</code>
          <ul>
            <li>Nút gốc (thực hiện sau cùng): <code>-</code></li>
            <li>Con trái của gốc: nút <code>+</code> (giữa nhánh <code>(18/3)/2</code> và nhánh <code>2^(3^2)</code>).</li>
            <li>Con phải của gốc: nút <code>*</code> (giữa <code>4</code> và <code>5</code>).</li>
          </ul>
        </li>
        <li><strong>Các phép duyệt:</strong>
          <ul>
            <li><strong>Pre-order (Prefix):</strong> <code>- + / / 18 3 2 ^ 2 ^ 3 2 * 4 5</code></li>
            <li><strong>Post-order (Postfix / RPN):</strong> <code>18 3 / 2 / 2 3 2 ^ ^ + 4 5 * -</code></li>
          </ul>
        </li>
        <li><strong>Định giá Post-order (từ lá lên gốc):</strong>
          <br/><code>18 / 3 = 6</code> ➔ <code>6 / 2 = 3</code>;
          <br/><code>3 ^ 2 = 9</code> ➔ <code>2 ^ 9 = 512</code>;
          <br/><code>3 + 512 = 515</code>;
          <br/><code>4 * 5 = 20</code>;
          <br/><code>515 - 20 = <strong>495</strong></code>. ∎
        </li>
      </ol>
    `
  },
  {
    id: "ex_t4_2",
    topic: "t4",
    topicLabel: "4. Expression Trees",
    source: "Chuyên đề 4 – Expression Trees",
    title: "Mô phỏng Stack dựng Expression Tree từ biểu thức Hậu tố (Postfix)",
    question: "Cho biểu thức hậu tố (Postfix): <code>a b - c d ^ / e +</code>.<br/>Hãy trình bày bảng trạng thái ngăn xếp (Stack Trace) từng bước để dựng Cây biểu thức và viết lại biểu thức trung tố đầy đủ ngoặc.",
    hint: "Mỗi khi gặp toán tử 2 ngôi (-, ^, /, +): Pop đỉnh thứ nhất làm CON PHẢI (right), Pop đỉnh thứ hai làm CON TRÁI (left)!",
    solution: `
      <strong>Lời giải tự luận chuẩn:</strong>
      <table class="data-table">
        <thead><tr><th>Bước</th><th>Token</th><th>Hành động</th><th>Stack (đáy → đỉnh)</th></tr></thead>
        <tbody>
          <tr><td>1</td><td><code>a</code></td><td>Push lá <code>a</code></td><td><code>[ a ]</code></td></tr>
          <tr><td>2</td><td><code>b</code></td><td>Push lá <code>b</code></td><td><code>[ a, b ]</code></td></tr>
          <tr><td>3</td><td><code>-</code></td><td>Pop <code>right=b</code>, <code>left=a</code>; Push <code>(a - b)</code></td><td><code>[ (a - b) ]</code></td></tr>
          <tr><td>4</td><td><code>c</code></td><td>Push lá <code>c</code></td><td><code>[ (a - b), c ]</code></td></tr>
          <tr><td>5</td><td><code>d</code></td><td>Push lá <code>d</code></td><td><code>[ (a - b), c, d ]</code></td></tr>
          <tr><td>6</td><td><code>^</code></td><td>Pop <code>right=d</code>, <code>left=c</code>; Push <code>(c ^ d)</code></td><td><code>[ (a - b), (c ^ d) ]</code></td></tr>
          <tr><td>7</td><td><code>/</code></td><td>Pop <code>right=(c ^ d)</code>, <code>left=(a - b)</code>; Push <code>((a - b) / (c ^ d))</code></td><td><code>[ ((a - b) / (c ^ d)) ]</code></td></tr>
          <tr><td>8</td><td><code>e</code></td><td>Push lá <code>e</code></td><td><code>[ ((a - b) / (c ^ d)), e ]</code></td></tr>
          <tr><td>9</td><td><code>+</code></td><td>Pop <code>right=e</code>, <code>left=((a - b) / (c ^ d))</code>; Push gốc</td><td><code>[ (((a - b) / (c ^ d)) + e) ]</code></td></tr>
        </tbody>
      </table>
      <p>Biểu thức Infix đầy đủ ngoặc: <strong><code>(((a - b) / (c ^ d)) + e)</code></strong> (rút gọn ngoặc thừa: <code>(a - b) / c ^ d + e</code>).</p>
    `
  },

  // CHUYÊN ĐỀ 5: TURING MACHINE
  {
    id: "ex_t5_1",
    topic: "t5",
    topicLabel: "5. Turing Machine",
    source: "Slide 96–272 (TM.pdf) & Biến thể đề thi",
    title: "Viết chương trình Máy Turing cho L = {aⁿbⁿ | n ≥ 1} (Từ chối chuỗi rỗng ε)",
    question: "Trong Slide 272 (<code>TM.pdf</code>), chương trình mẫu nhận dạng <code>{aⁿbⁿ | n ≥ 0}</code> (chấp nhận cả <code>ε</code>). Hãy chỉnh sửa chương trình theo đúng bộ 6 lệnh CS103 để nhận dạng ngôn ngữ <code>L = {aⁿbⁿ | n ≥ 1}</code> (tức <strong>từ chối</strong> chuỗi rỗng <code>ε</code>).",
    hint: "Chỉ cần thêm một nhãn kiểm tra khởi đầu ở đầu chương trình: nếu ngay lúc mới bắt đầu mà ô đầu tiên đã là Blank (tức input = ε) thì Return False ngay; ngược lại mới nhảy vào vòng lặp xóa cặp a-b!",
    solution: `
      <strong>Lời giải tự luận chuẩn:</strong>
      <pre class="code-block">Start:
    If Blank Return False       // Nếu input ban đầu là ε -> Từ chối ngay!

Loop:
    If Blank Return True        // Đã xóa hết các cặp (a, b) sau ít nhất 1 vòng -> Chấp nhận
    If 'b' Return False         // Bắt đầu bằng 'b' hoặc dư 'b' -> Từ chối
    Write Blank                 // Xóa 'a' ở đầu trái

ZipRight:
    Move Right
    If Not Blank Goto ZipRight
    Move Left
    If Not 'b' Return False     // Cuối chuỗi không phải 'b' -> Từ chối
    Write Blank                 // Xóa 'b' ở cuối phải

ZipLeft:
    Move Left
    If Not Blank Goto ZipLeft
    Move Right
    Goto Loop</pre>
    `
  },
  {
    id: "ex_t5_2",
    topic: "t5",
    topicLabel: "5. Turing Machine",
    source: "Slide 280–645 (TM.pdf)",
    title: "Giải thích 'Bẫy lỗ trống Blank' và thiết kế TM cho ngôn ngữ {aⁿb²ⁿ | n ≥ 0}",
    question: "a) Giải thích tại sao khi thiết kế Máy Turing cho ngôn ngữ <code>#a(w) = #b(w)</code>, ta không được xóa các ký tự ở giữa chuỗi bằng lệnh <code>Write Blank</code>?<br/>b) Hãy viết chương trình Máy Turing (theo 6 lệnh CS103) nhận dạng ngôn ngữ <code>L = {aⁿ b²ⁿ | n ≥ 0}</code> (mỗi chữ <code>a</code> ở đầu ứng với đúng hai chữ <code>b</code> ở cuối).",
    hint: "Câu a: Xóa bằng Blank ở giữa chuỗi tạo ra ô Blank ngăn cách làm đầu đọc không phân biệt được với vùng Blank vô tận bên ngoài chuỗi. Câu b: Mở rộng bài aⁿbⁿ: mỗi lần xóa 1 chữ 'a' ở đầu trái, chạy sang cuối phải xóa liên tiếp 2 chữ 'b'!",
    solution: `
      <strong>Lời giải tự luận chuẩn:</strong>
      <p><strong>a) Lý do không dùng <code>Write Blank</code> ở giữa chuỗi:</strong></p>
      <p>Trên băng Máy Turing, chuỗi đầu vào được bao quanh bởi vô hạn ô <code>Blank</code> ở hai đầu để đánh dấu điểm bắt đầu và điểm kết thúc chuỗi. Nếu ghi <code>Blank</code> đè lên một ký tự ở giữa chuỗi, băng sẽ bị chia cắt bởi một ô <code>Blank</code> nội bộ; khi đầu đọc quét tìm ranh giới chuỗi (<code>If Not Blank Goto ...</code>), nó sẽ dừng nhầm tại ô <code>Blank</code> ở giữa thay vì đi tới cuối chuỗi thật sự. Do đó phải dùng ký tự đánh dấu phụ (như <code>'x'</code>).</p>
      <p><strong>b) Chương trình TM cho <code>L = {aⁿ b²ⁿ | n ≥ 0}</code> (xóa ở 2 đầu mút):</strong></p>
      <pre class="code-block">Start:
    If Blank Return True        // Chuỗi rỗng hoặc đã xóa hết -> Chấp nhận
    If 'b' Return False         // Dư 'b' hoặc gặp 'b' trước 'a' -> Từ chối
    Write Blank                 // Xóa 1 chữ 'a' ở đầu trái

ZipRight:
    Move Right
    If Not Blank Goto ZipRight
    Move Left                   // Lùi về ký tự cuối cùng thứ nhất
    If Not 'b' Return False     // Phải là chữ 'b' thứ nhất
    Write Blank                 // Xóa chữ 'b' thứ nhất
    Move Left                   // Lùi tiếp sang trái 1 ô
    If Not 'b' Return False     // Phải là chữ 'b' thứ hai
    Write Blank                 // Xóa chữ 'b' thứ hai

ZipLeft:
    Move Left
    If Not Blank Goto ZipLeft
    Move Right
    Goto Start</pre>
    `
  }
];

window.CT287_QUIZ = [
  {
    q: "Câu 1 (Set & Proofs – Slide 20): Để chứng minh mệnh đề kéo theo 'Nếu H thì C' (H ⇒ C) bằng phương pháp phản chứng (Proof by Contradiction), ta bắt đầu từ giả sử nào?",
    options: [
      "Giả sử H đúng và C sai (H ∧ ¬C), sau đó suy ra điều mâu thuẫn.",
      "Giả sử C đúng và H sai (C ∧ ¬H), sau đó suy ra điều mâu thuẫn.",
      "Giả sử cả H và C đều sai (¬H ∧ ¬C).",
      "Chỉ cần tìm 1 ví dụ thỏa mãn cả H và C."
    ],
    answer: 0,
    explain: "Mệnh đề H ⇒ C chỉ sai khi H đúng và C sai (H ∧ ¬C). Do đó chứng minh phản chứng bắt buộc giả sử H ∧ ¬C rồi dẫn tới mâu thuẫn (Slide 20 có lỗi đánh máy ghi C ∧ ¬H, nhưng lời giải ở Slide 19 làm đúng H ∧ ¬C)."
  },
  {
    q: "Câu 2 (Ngôn ngữ hình thức – Slide 6–7 Regex): Cho ngôn ngữ rỗng ∅ = {}. Khẳng định nào sau đây là ĐÚNG về phép lũy thừa và bao đóng Kleene của ngôn ngữ rỗng?",
    options: [
      "∅⁰ = ∅ và ∅* = ∅",
      "∅⁰ = {ε} và ∅* = {ε}",
      "∅⁰ = {ε} và ∅* = ∅",
      "∅⁰ không xác định"
    ],
    answer: 1,
    explain: "Theo định nghĩa đệ quy trong Slide 6–7 (5 - Regular expression.pdf): Với MỌI ngôn ngữ L (kể cả L = ∅), ghép 0 chuỗi lại luôn cho chuỗi rỗng ε nên L⁰ = {ε} ⇒ ∅⁰ = {ε}, và ∅* = ∅⁰ ∪ ∅¹ ∪ ... = {ε} ≠ ∅!"
  },
  {
    q: "Câu 3 (DFA vs NFA – Slide 6–7 FA2): Cho một NFA N nhận dạng ngôn ngữ L. Nếu ta giữ nguyên các cung chuyển của N và đảo ngược tập trạng thái chấp nhận (F' = Q - F) để tạo ra N', thì N' có luôn nhận dạng ngôn ngữ phần bù L̄ = Σ* - L không?",
    options: [
      "Có, phép đảo F' = Q - F luôn đúng cho cả DFA lẫn NFA.",
      "Không! Phép đảo F' = Q - F chỉ đúng trên DFA đầy đủ; trên NFA một chuỗi w có thể vừa có nhánh kết thúc ở F vừa có nhánh kết thúc ở Q - F (hoặc bị kẹt).",
      "Chỉ đúng khi NFA không có cung ε.",
      "Chỉ đúng khi NFA có đúng 1 trạng thái chấp nhận."
    ],
    answer: 1,
    explain: "Bẫy kinh điển! Trên NFA, một chuỗi w có thể có 2 đường đi: đường 1 rơi vào trạng thái chấp nhận, đường 2 rơi vào trạng thái không chấp nhận. Nếu đảo F' = Q - F thì cả N lẫn N' đều chấp nhận w! Phải chuyển NFA → DFA trước rồi mới đảo."
  },
  {
    q: "Câu 4 (Regular Expressions – Slide 36 Regex): Trên bảng chữ cái Σ = {a, b}, biểu thức chính quy nào sau đây nhận dạng ĐÚNG ngôn ngữ 'chuỗi có nhiều nhất một ký tự a'?",
    options: [
      "Σ* a Σ*",
      "b* a* b*",
      "b* (a ∪ ε) b*",
      "b* (a* ∪ ε) b*"
    ],
    answer: 2,
    explain: "Theo Slide 36: b*(a ∪ ε)b* (hoặc b*ab* ∪ b*) cho phép đúng 0 hoặc 1 chữ a ở giữa các chữ b. Các phương án có a* đều sai vì a* cho phép lặp 2, 3, ... chữ a!"
  },
  {
    q: "Câu 5 (Khử trạng thái GNFA – Slide 121–125 Regex): Khi khử trạng thái q₁ trong GNFA, nếu có cung từ q₂ đi vào q₁ (nhãn R₂₁), vòng khuyên tại q₁ (nhãn R₁₁), và cung từ q₁ đi ra lại chính q₂ (nhãn R₁₂), ta phải làm gì trên trạng thái q₂?",
    options: [
      "Không cần làm gì vì q₂ đi về chính nó.",
      "Thêm vòng khuyên mới trên q₂ mang nhãn R₂₁ R₁₁* R₁₂ (gộp bằng phép hợp ∪ với vòng khuyên sẵn có của q₂).",
      "Xóa vòng khuyên cũ của q₂.",
      "Chỉ nối q_s trực tiếp sang q_f."
    ],
    answer: 1,
    explain: "Quy tắc Slide 140 nhấn mạnh: khi xét mọi cặp (q_in, q_out) đi qua trạng thái bị khử, q_in và q_out CÓ THỂ TRÙNG NHAU (q₂ → q₁ → q₂), tạo thành vòng khuyên R₂₁ R₁₁* R₁₂ trên q₂!"
  },
  {
    q: "Câu 6 (Top-Down Parsing – Slide 122–124): Tại sao thuật toán Leftmost DFS (Recursive Descent) lại thất bại trên văn phạm có luật A → A a | c?",
    options: [
      "Vì Leftmost DFS tốn bộ nhớ hàm mũ.",
      "Vì luật A → A a bị đệ quy trái (Left Recursion), làm Leftmost DFS mở rộng A ⇒ Aa ⇒ Aaa ⇒ ... rơi vào vòng lặp vô hạn.",
      "Vì văn phạm này không sinh được chuỗi nào.",
      "Vì tiền tố terminal quá dài."
    ],
    answer: 1,
    explain: "Leftmost DFS chỉ tốn bộ nhớ tuyến tính nhưng khi gặp đệ quy trái A ⇒⁺ Aω, nó mở rộng biến A bên trái mãi không bao giờ chạm tới terminal để cắt tỉa!"
  },
  {
    q: "Câu 7 (FIRST & FOLLOW – Slide 300–359): Khẳng định nào sau đây về hai tập FIRST(A) và FOLLOW(A) là LUÔN ĐÚNG?",
    options: [
      "Cả FIRST(A) và FOLLOW(A) đều có thể chứa ε.",
      "FIRST(A) có thể chứa ε (nếu A ⇒* ε), nhưng FOLLOW(A) KHÔNG BAO GIỜ chứa ε (FOLLOW chỉ chứa các terminal và có thể chứa ký hiệu kết thúc $).",
      "FOLLOW(A) không bao giờ chứa ký hiệu $.",
      "Luật A → ε luôn được điền vào cột $ trong bảng LL(1) của mọi biến A."
    ],
    answer: 1,
    explain: "FOLLOW(A) là tập các terminal (và $) xuất hiện NGAY SAU A, nên ε không bao giờ thuộc FOLLOW(A). Ngoài ra (Slide 358: Sign → ε điền ở cột chữ số '#', không phải cột '$'), luật A → ε được điền vào các cột thuộc FOLLOW(A) chứ không phải lúc nào cũng là cột $!"
  },
  {
    q: "Câu 8 (Expression Trees): Khi dựng Cây biểu thức (Expression Tree) từ biểu thức trung tố '10 - 3 - 2' và '2 ^ 3 ^ 2', nút GỐC của hai cây lần lượt là:",
    options: [
      "Dấu '-' thứ nhất và dấu '^' thứ nhất.",
      "Dấu '-' thứ hai (vì '-' kết hợp trái nên phép trừ bên phải tính sau cùng) và dấu '^' thứ nhất (vì '^' kết hợp phải nên phép lũy thừa bên trái tính sau cùng).",
      "Dấu '-' thứ hai và dấu '^' thứ hai.",
      "Dấu '-' thứ nhất và dấu '^' thứ hai."
    ],
    answer: 1,
    explain: "Gốc của Expression Tree luôn là phép toán thực hiện CUỐI CÙNG: 10 - 3 - 2 = (10 - 3) - 2 (dấu '-' thứ hai tính sau cùng); 2 ^ 3 ^ 2 = 2 ^ (3 ^ 2) (dấu '^' thứ nhất tính sau cùng)."
  },
  {
    q: "Câu 9 (Expression Trees – Stack Postfix): Khi dùng Stack để dựng Expression Tree từ biểu thức hậu tố 'a b /', khi gặp toán tử '/', thứ tự lấy toán hạng từ Stack là:",
    options: [
      "Pop lần 1 làm con TRÁI (a), Pop lần 2 làm con PHẢI (b).",
      "Pop lần 1 làm con PHẢI (right = b), Pop lần 2 làm con TRÁI (left = a).",
      "Thứ tự nào cũng được vì phép chia có tính giao hoán.",
      "Chỉ Pop 1 phần tử."
    ],
    answer: 1,
    explain: "Khi đọc 'a' rồi 'b', 'b' đang nằm ở ĐỈNH Stack. Do đó lệnh Pop đầu tiên lấy ra 'b' (phải gán vào con PHẢI right), lệnh Pop thứ hai lấy ra 'a' (gán vào con TRÁI left) để tạo đúng cây a / b!"
  },
  {
    q: "Câu 10 (Turing Machine – Slide 281–307 & 625–645): Khi lập trình Máy Turing cho ngôn ngữ #a(w) = #b(w), tại sao phải dùng Write 'x' thay vì Write Blank, và tại sao trong LoopA phải có lệnh 'If Blank Return False'?",
    options: [
      "Chỉ để chương trình ngắn hơn.",
      "Write 'x' giữ không cho băng bị thủng lỗ Blank ở giữa chuỗi; còn 'If Blank Return False' ngăn máy ghi đè 'x' lên vùng Blank ngoài chuỗi khi thiếu chữ 'b' ghép cặp (như input 'aa').",
      "Vì Máy Turing không có lệnh Write Blank.",
      "Vì 'x' là ký tự duy nhất Máy Turing ghi được."
    ],
    answer: 1,
    explain: "Đúng theo Slide 294 và Slide 625–645 (TM.pdf): ghi Blank ở giữa làm mất dấu ranh giới chuỗi, còn thiếu 'If Blank Return False' trong LoopA sẽ làm input 'aa' bị ghi nhầm 'x' vào ô Blank phía sau và chấp nhận sai!"
  }
];
