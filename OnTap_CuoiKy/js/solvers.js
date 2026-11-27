// ============================================================================
// BỘ 5 MÁY GIẢI BÀI TẬP TỰ LUẬN TƯƠNG TÁC TỪNG BƯỚC (CT287 SOLVERS)
// ============================================================================

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ============================================================================
// SOLVER 1: SETS, RELATIONS & EQUIVALENCE RELATION CHECKER
// ============================================================================

window.loadRelationPreset = function (type) {
  const setInput = document.getElementById("rel-set-a");
  const pairsInput = document.getElementById("rel-pairs");
  if (type === "mod2") {
    setInput.value = "0, 1, 2, 3";
    pairsInput.value = "(0,0), (1,1), (2,2), (3,3), (0,2), (2,0), (1,3), (3,1)";
  } else if (type === "equiv") {
    setInput.value = "a, b, c, d";
    pairsInput.value = "(a,a), (b,b), (c,c), (d,d), (a,b), (b,a), (c,d), (d,c)";
  } else if (type === "not_trans") {
    setInput.value = "1, 2, 3";
    pairsInput.value = "(1,1), (2,2), (3,3), (1,2), (2,1), (2,3), (3,2)";
  } else if (type === "divides") {
    setInput.value = "1, 2, 3, 6";
    pairsInput.value = "(1,1), (1,2), (1,3), (1,6), (2,2), (2,6), (3,3), (3,6), (6,6)";
  }
  runRelationSolver();
};

window.applyRelationRule = function () {
  const rule = document.getElementById("rel-rule-select").value;
  if (rule === "custom") return;
  const setA = document
    .getElementById("rel-set-a")
    .value.split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const pairs = [];
  for (const a of setA) {
    for (const b of setA) {
      const na = Number(a);
      const nb = Number(b);
      if (Number.isNaN(na) || Number.isNaN(nb)) continue;
      let ok = false;
      if (rule === "mod2") ok = Math.abs(na - nb) % 2 === 0;
      else if (rule === "mod3") ok = Math.abs(na - nb) % 3 === 0;
      else if (rule === "sum_even") ok = Math.abs(na + nb) % 2 === 0;
      else if (rule === "leq") ok = na <= nb;
      else if (rule === "diff_leq1") ok = Math.abs(na - nb) <= 1;
      if (ok) pairs.push(`(${a},${b})`);
    }
  }
  document.getElementById("rel-pairs").value = pairs.join(", ");
  runRelationSolver();
};

window.runRelationSolver = function () {
  const rawA = document.getElementById("rel-set-a").value;
  const rawR = document.getElementById("rel-pairs").value;
  const out = document.getElementById("rel-output");

  const A = Array.from(
    new Set(
      rawA
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );

  // Parse pairs (a, b)
  const pairRegex = /\(\s*([^,\s()]+)\s*,\s*([^,\s()]+)\s*\)/g;
  const R = [];
  const pairSet = new Set();
  let match;
  while ((match = pairRegex.exec(rawR)) !== null) {
    const u = match[1].trim();
    const v = match[2].trim();
    const key = `${u}|||${v}`;
    if (!pairSet.has(key)) {
      pairSet.add(key);
      R.push([u, v]);
    }
  }

  // Fallback line-by-line if no parentheses
  if (R.length === 0) {
    const lines = rawR.split(/[\n;]+/);
    for (const line of lines) {
      const parts = line.split(",").map((s) => s.trim()).filter(Boolean);
      if (parts.length === 2) {
        const key = `${parts[0]}|||${parts[1]}`;
        if (!pairSet.has(key)) {
          pairSet.add(key);
          R.push([parts[0], parts[1]]);
        }
      }
    }
  }

  const hasPair = (u, v) => pairSet.has(`${u}|||${v}`);

  // 1. Reflexive check
  const missingReflexive = [];
  for (const a of A) {
    if (!hasPair(a, a)) missingReflexive.push(a);
  }
  const isReflexive = missingReflexive.length === 0;

  // 2. Symmetric check
  const missingSymmetric = [];
  for (const [u, v] of R) {
    if (!hasPair(v, u)) missingSymmetric.push([u, v]);
  }
  const isSymmetric = missingSymmetric.length === 0;

  // 3. Transitive check
  const missingTransitive = [];
  for (const [u, v] of R) {
    for (const [v2, w] of R) {
      if (v === v2 && !hasPair(u, w)) {
        missingTransitive.push([u, v, w]);
      }
    }
  }
  const isTransitive = missingTransitive.length === 0;
  const isEquivalence = isReflexive && isSymmetric && isTransitive;

  let html = `
    <div class="callout callout-info">
      <strong>Tập nền A (${A.length} phần tử):</strong> <code>{ ${escapeHtml(A.join(", "))} }</code><br/>
      <strong>Quan hệ R (${R.length} cặp):</strong> <code>{ ${R.map(([u, v]) => `(${escapeHtml(u)}, ${escapeHtml(v)})`).join(", ")} }</code><br/>
      <strong>Kích thước tích Descartes |A × A|:</strong> <code>${A.length} × ${A.length} = ${A.length * A.length}</code> cặp.
    </div>

    <h4><span class="step-badge">Bước 1</span> Kiểm tra Tính Phản xạ (Reflexive: ∀a ∈ A, (a, a) ∈ R)</h4>
  `;

  if (isReflexive) {
    html += `<p><span class="status-pill status-ok">✓ THỎA MÃN</span> Với mọi <code>a ∈ A</code>, các cặp đường chéo <code>${A.map((a) => `(${escapeHtml(a)}, ${escapeHtml(a)})`).join(", ")}</code> đều thuộc <code>R</code>. Vậy <code>R</code> có tính <strong>phản xạ</strong>.</p>`;
  } else {
    html += `<p><span class="status-pill status-err">✗ VI PHẠM (Phản ví dụ)</span> Chọn phần tử <code>a = ${escapeHtml(missingReflexive[0])} ∈ A</code>, ta thấy cặp <code>(${escapeHtml(missingReflexive[0])}, ${escapeHtml(missingReflexive[0])}) ∉ R</code> (Các phần tử thiếu: <code>${missingReflexive.map(escapeHtml).join(", ")}</code>). Vậy <code>R</code> <strong>không có tính phản xạ</strong>.</p>`;
  }

  html += `<h4 style="margin-top:14px;"><span class="step-badge">Bước 2</span> Kiểm tra Tính Đối xứng (Symmetric: ∀a, b ∈ A, aRb ⇒ bRa)</h4>`;
  if (isSymmetric) {
    html += `<p><span class="status-pill status-ok">✓ THỎA MÃN</span> Mọi cặp <code>(a, b) ∈ R</code> đều có cặp đảo ngược <code>(b, a) ∈ R</code>. Vậy <code>R</code> có tính <strong>đối xứng</strong>.</p>`;
  } else {
    const [u, v] = missingSymmetric[0];
    html += `<p><span class="status-pill status-err">✗ VI PHẠM (Phản ví dụ)</span> Tồn tại cặp <code>(${escapeHtml(u)}, ${escapeHtml(v)}) ∈ R</code> nhưng <code>(${escapeHtml(v)}, ${escapeHtml(u)}) ∉ R</code>. Vậy <code>R</code> <strong>không có tính đối xứng</strong>.</p>`;
  }

  html += `<h4 style="margin-top:14px;"><span class="step-badge">Bước 3</span> Kiểm tra Tính Bắc cầu (Transitive: ∀a, b, c ∈ A, aRb ∧ bRc ⇒ aRc)</h4>`;
  if (isTransitive) {
    html += `<p><span class="status-pill status-ok">✓ THỎA MÃN</span> Mọi bộ ba <code>(a, b) ∈ R</code> và <code>(b, c) ∈ R</code> đều dẫn tới <code>(a, c) ∈ R</code>. Vậy <code>R</code> có tính <strong>bắc cầu</strong>.</p>`;
  } else {
    const [u, v, w] = missingTransitive[0];
    html += `<p><span class="status-pill status-err">✗ VI PHẠM (Phản ví dụ)</span> Chọn <code>a = ${escapeHtml(u)}, b = ${escapeHtml(v)}, c = ${escapeHtml(w)}</code>: ta có <code>(${escapeHtml(u)}, ${escapeHtml(v)}) ∈ R</code> và <code>(${escapeHtml(v)}, ${escapeHtml(w)}) ∈ R</code>, nhưng <code>(${escapeHtml(u)}, ${escapeHtml(w)}) ∉ R</code>. Vậy <code>R</code> <strong>không có tính bắc cầu</strong>.</p>`;
  }

  html += `<h4 style="margin-top:14px;"><span class="step-badge">Bước 4</span> Kết luận Quan hệ tương đương</h4>`;
  if (isEquivalence) {
    // Compute equivalence classes
    const visited = new Set();
    const classes = [];
    for (const a of A) {
      if (!visited.has(a)) {
        const cls = A.filter((b) => hasPair(a, b));
        cls.forEach((x) => visited.add(x));
        classes.push({ rep: a, members: cls });
      }
    }
    html += `
      <div class="callout callout-tip">
        <strong>🎉 KẾT LUẬN:</strong> Vì <code>R</code> thỏa mãn đồng thời cả 3 tính chất <strong>Phản xạ, Đối xứng và Bắc cầu</strong> nên <code>R</code> là một <strong>Quan hệ tương đương (Equivalence Relation)</strong> trên tập <code>A</code>.<br/>
        <strong>Phân hoạch các lớp tương đương:</strong>
        <ul>
          ${classes.map((c) => `<li><code>[${escapeHtml(c.rep)}] = { ${c.members.map(escapeHtml).join(", ")} }</code></li>`).join("")}
        </ul>
      </div>
    `;
  } else {
    html += `
      <div class="callout callout-danger">
        <strong>KẾT LUẬN:</strong> Vì <code>R</code> không thỏa mãn đầy đủ cả 3 tính chất nên <code>R</code> <strong>KHÔNG PHẢI</strong> là quan hệ tương đương trên <code>A</code>.
      </div>
    `;
  }

  out.innerHTML = html;
};

// ============================================================================
// SOLVER 2: NFA / NFA-e -> DFA (SUBSET CONSTRUCTION) & STATE ELIMINATION (GNFA)
// ============================================================================

window.loadAutomataPreset = function (name) {
  const alpha = document.getElementById("fa-alphabet");
  const start = document.getElementById("fa-start");
  const accept = document.getElementById("fa-accept");
  const trans = document.getElementById("fa-transitions");
  const testStr = document.getElementById("fa-test-string");

  if (name === "fa2_slide26") {
    alpha.value = "a, b";
    start.value = "q0";
    accept.value = "q2";
    trans.value = "q0, a, q0 q1\nq0, b, q0\nq1, a, q2";
    testStr.value = "abaa";
  } else if (name === "fa3_slide13") {
    alpha.value = "a, b";
    start.value = "q0";
    accept.value = "q3";
    trans.value = [
      "q0, a, q1",
      "q0, eps, q3",
      "q1, b, q2",
      "q2, a, q0",
      "q2, b, q0",
      "q3, a, q4",
      "q3, b, q4",
      "q4, b, q3"
    ].join("\n");
    testStr.value = "aba";
  } else if (name === "fa3_slide4") {
    alpha.value = "a, b, c";
    start.value = "q0";
    accept.value = "q1, q2, q3";
    trans.value = [
      "q0, eps, q1 q2 q3",
      "q1, a, q1",
      "q1, b, q1",
      "q2, a, q2",
      "q2, c, q2",
      "q3, b, q3",
      "q3, c, q3"
    ].join("\n");
    testStr.value = "abaa";
  } else if (name === "mock_exam") {
    alpha.value = "a, b";
    start.value = "q0";
    accept.value = "q2";
    trans.value = [
      "q0, a, q0",
      "q0, eps, q1",
      "q1, b, q1",
      "q1, a, q2",
      "q2, b, q2"
    ].join("\n");
    testStr.value = "aababb";
  }
  runAutomataSolver();
};

function parseAutomatonFromInputs() {
  const sigma = document
    .getElementById("fa-alphabet")
    .value.split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const startState = document.getElementById("fa-start").value.trim();
  const acceptStates = new Set(
    document
      .getElementById("fa-accept")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  );
  const lines = document.getElementById("fa-transitions").value.split(/\n+/);

  const statesSet = new Set([startState, ...acceptStates]);
  const delta = {}; // state -> symbol -> Set(targets)
  let hasEpsilon = false;

  const ensureState = (q) => {
    statesSet.add(q);
    if (!delta[q]) delta[q] = {};
  };
  ensureState(startState);
  acceptStates.forEach(ensureState);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("//")) continue;
    const parts = line.split(",").map((s) => s.trim());
    if (parts.length < 3) continue;
    const from = parts[0];
    let sym = parts[1];
    if (sym === "eps" || sym === "epsilon" || sym === "ε") {
      sym = "ε";
      hasEpsilon = true;
    }
    const targets = parts
      .slice(2)
      .join(" ")
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    ensureState(from);
    if (!delta[from][sym]) delta[from][sym] = new Set();
    for (const t of targets) {
      ensureState(t);
      delta[from][sym].add(t);
    }
  }

  const states = Array.from(statesSet).sort();
  return { sigma, startState, acceptStates, states, delta, hasEpsilon };
}

function computeEpsClosureMap(states, delta) {
  const closure = {};
  for (const q of states) {
    const visited = new Set([q]);
    const queue = [q];
    while (queue.length > 0) {
      const curr = queue.shift();
      const nexts = (delta[curr] && delta[curr]["ε"]) ? Array.from(delta[curr]["ε"]) : [];
      for (const nxt of nexts) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    closure[q] = Array.from(visited).sort();
  }
  return closure;
}

function getSetEpsClosure(stateArray, closureMap) {
  const res = new Set();
  for (const q of stateArray) {
    for (const c of (closureMap[q] || [q])) {
      res.add(c);
    }
  }
  return Array.from(res).sort();
}

function subsetKey(arr) {
  return arr.length === 0 ? "Φ" : `{${arr.join(", ")}}`;
}

window.runAutomataSolver = function () {
  const { sigma, startState, acceptStates, states, delta, hasEpsilon } = parseAutomatonFromInputs();
  const closureMap = computeEpsClosureMap(states, delta);
  const testStr = document.getElementById("fa-test-string").value.trim();

  // Subset construction
  const startSubset = closureMap[startState] || [startState];
  const dfaStates = []; // array of { key, subset, name, isAccept, transitions: { sym: targetKey }, calcLog: { sym: str } }
  const keyToIndex = new Map();
  const queue = [startSubset];

  const getLetterName = (idx) => {
    return idx < 26 ? String.fromCharCode(65 + idx) : `S${idx}`;
  };

  const registerSubset = (subset) => {
    const key = subsetKey(subset);
    if (!keyToIndex.has(key)) {
      const idx = dfaStates.length;
      keyToIndex.set(key, idx);
      const isAccept = subset.some((q) => acceptStates.has(q));
      dfaStates.push({
        key,
        subset,
        name: getLetterName(idx),
        isAccept,
        transitions: {},
        calcLog: {}
      });
      queue.push(subset);
    }
    return key;
  };

  registerSubset(startSubset);

  while (queue.length > 0) {
    const currSubset = queue.shift();
    const currKey = subsetKey(currSubset);
    const dfaNode = dfaStates[keyToIndex.get(currKey)];

    for (const a of sigma) {
      if (currSubset.length === 0) {
        dfaNode.transitions[a] = "Φ";
        dfaNode.calcLog[a] = "Φ";
        continue;
      }
      // Step 1: direct move on a
      const directSet = new Set();
      for (const q of currSubset) {
        const targets = (delta[q] && delta[q][a]) ? Array.from(delta[q][a]) : [];
        targets.forEach((t) => directSet.add(t));
      }
      const directArr = Array.from(directSet).sort();
      // Step 2: epsilon closure
      const closedArr = getSetEpsClosure(directArr, closureMap);
      const targetKey = registerSubset(closedArr);
      dfaNode.transitions[a] = targetKey;
      if (hasEpsilon) {
        dfaNode.calcLog[a] = `δ(${currKey}, ${a}) = ${subsetKey(directArr)} ➔ ε-closure = ${targetKey}`;
      } else {
        dfaNode.calcLog[a] = `⋃ δ(q, ${a}) = ${targetKey}`;
      }
    }
  }

  let html = "";

  // Step 1: Epsilon closure table
  html += `<h4><span class="step-badge">Bước 1</span> Tính Bao đóng Epsilon <code>ε-closure(q)</code> cho từng trạng thái</h4>`;
  html += `<div class="table-responsive"><table class="data-table"><thead><tr><th>Trạng thái q</th><th>ε-closure(q)</th></tr></thead><tbody>`;
  for (const q of states) {
    html += `<tr><td><code>${escapeHtml(q)}</code></td><td><code>{${closureMap[q].map(escapeHtml).join(", ")}}</code></td></tr>`;
  }
  html += `</tbody></table></div>`;

  // Step 2: Detailed Subset Construction Table
  html += `<h4 style="margin-top:16px;"><span class="step-badge">Bước 2</span> Bảng Biến đổi Tập con (Subset Construction: ${hasEpsilon ? "NFA-ε → DFA" : "NFA → DFA"})</h4>`;
  html += `<p>Trạng thái bắt đầu của DFA: <code>${ escapeHtml(dfaStates[0].name) } = ε-closure(${escapeHtml(startState)}) = ${escapeHtml(dfaStates[0].key)}</code>.</p>`;
  html += `<div class="table-responsive"><table class="data-table"><thead><tr><th>Trạng thái Tập con</th><th>Tên DFA</th>`;
  for (const a of sigma) html += `<th>Đọc <code>${escapeHtml(a)}</code></th>`;
  html += `<th>Chi tiết tính toán</th></tr></thead><tbody>`;

  for (let i = 0; i < dfaStates.length; i++) {
    const st = dfaStates[i];
    const prefix = `${i === 0 ? "-> " : ""}${st.isAccept ? "* " : ""}`;
    html += `<tr>
      <td><code>${prefix}${escapeHtml(st.key)}</code></td>
      <td><strong>${escapeHtml(st.prefixName = prefix + st.name)}</strong></td>`;
    for (const a of sigma) {
      const tKey = st.transitions[a];
      const tNode = dfaStates[keyToIndex.get(tKey)];
      html += `<td><code>${escapeHtml(tKey)}</code> (<strong>${escapeHtml(tNode.name)}</strong>)</td>`;
    }
    html += `<td style="font-size:0.78rem;">${sigma.map((a) => `<div><code>${escapeHtml(st.calcLog[a])}</code></div>`).join("")}</td></tr>`;
  }
  html += `</tbody></table></div>`;

  // Step 3: Simulate test string w on DFA
  html += `<h4 style="margin-top:16px;"><span class="step-badge">Bước 3</span> Mô phỏng Duyệt Chuỗi <code>w = "${escapeHtml(testStr || "ε")}"</code> trên DFA</h4>`;
  let currIdx = 0;
  const traceSteps = [`${dfaStates[0].name} ${dfaStates[0].key}`];
  let validSymbols = true;
  const chars = testStr.includes(",")
    ? testStr.split(",").map((s) => s.trim()).filter(Boolean)
    : testStr.split("");

  for (const ch of chars) {
    if (!sigma.includes(ch)) {
      validSymbols = false;
      traceSteps.push(`❌ Ký tự '${ch}' ∉ Σ`);
      break;
    }
    const nextKey = dfaStates[currIdx].transitions[ch];
    currIdx = keyToIndex.get(nextKey);
    traceSteps.push(`--${ch}--> ${dfaStates[currIdx].name} ${dfaStates[currIdx].key}`);
  }

  const finalState = dfaStates[currIdx];
  const accepted = validSymbols && finalState.isAccept;
  html += `
    <div class="callout ${accepted ? "callout-tip" : "callout-danger"}">
      <strong>Đường đi trạng thái:</strong> <code>${escapeHtml(traceSteps.join(" "))}</code><br/>
      <strong>Trạng thái dừng cuối cùng:</strong> <code>${escapeHtml(finalState.name)} = ${escapeHtml(finalState.key)}</code>
      (${finalState.isAccept ? "Chứa trạng thái chấp nhận ∈ F" : "Không chứa trạng thái chấp nhận nào thuộc F"})<br/>
      <strong>Kết luận:</strong> <span class="status-pill ${accepted ? "status-ok" : "status-err"}">${accepted ? "✓ CHẤP NHẬN (ACCEPT / YES)" : "✗ TỪ CHỐI (REJECT / NO)"}</span>
    </div>
  `;

  document.getElementById("fa-output").innerHTML = html;
};

// State Elimination (GNFA -> Regular Expression)
window.runStateEliminationSolver = function () {
  const { sigma, startState, acceptStates, states, delta } = parseAutomatonFromInputs();
  const out = document.getElementById("fa-output");

  // Build GNFA adjacency matrix R[u][v]
  const QS = "q_s";
  const QF = "q_f";
  const allNodes = [QS, ...states, QF];
  const R = {};
  for (const u of allNodes) {
    R[u] = {};
    for (const v of allNodes) R[u][v] = null;
  }

  const unionRegex = (r1, r2) => {
    if (!r1) return r2;
    if (!r2) return r1;
    if (r1 === r2) return r1;
    return `${r1} ∪ ${r2}`;
  };

  const wrapIfUnion = (r) => {
    if (!r) return "";
    if (r.includes(" ∪ ")) return `(${r})`;
    return r;
  };

  const starRegex = (r) => {
    if (!r || r === "ε") return "";
    const wrapped = r.length === 1 ? r : `(${r})`;
    return `${wrapped}*`;
  };

  const concatRegex = (parts) => {
    const filtered = [];
    for (const p of parts) {
      if (p === null || p === undefined) return null;
      if (p === "" || p === "ε") continue;
      filtered.push(wrapIfUnion(p));
    }
    return filtered.length === 0 ? "ε" : filtered.join("");
  };

  // Fill initial transitions
  R[QS][startState] = "ε";
  for (const f of acceptStates) {
    R[f][QF] = "ε";
  }
  for (const u of states) {
    if (!delta[u]) continue;
    for (const sym of Object.keys(delta[u])) {
      for (const v of delta[u][sym]) {
        R[u][v] = unionRegex(R[u][v], sym);
      }
    }
  }

  let html = `<h4><span class="step-badge">Thuật toán GNFA</span> Khử Trạng thái (State Elimination: NFA/DFA → Regular Expression)</h4>`;
  html += `<p><strong>Bước 1 (Tiền xử lý GNFA):</strong> Thêm trạng thái bắt đầu mới <code>q_s --ε--> ${escapeHtml(startState)}</code> và trạng thái chấp nhận duy nhất <code>q_f</code> với các cung <code>${Array.from(acceptStates).map((f) => `${escapeHtml(f)} --ε--> q_f`).join(", ")}</code>.</p>`;

  const remaining = [...states];
  let stepNum = 2;

  for (const qElim of states) {
    const idx = remaining.indexOf(qElim);
    if (idx !== -1) remaining.splice(idx, 1);
    const activeNodes = [QS, ...remaining, QF];

    const rStay = R[qElim][qElim];
    const stayPart = starRegex(rStay);
    const updates = [];

    for (const qIn of activeNodes) {
      if (qIn === QF) continue;
      const rIn = R[qIn][qElim];
      if (!rIn) continue;

      for (const qOut of activeNodes) {
        if (qOut === QS) continue;
        const rOut = R[qElim][qOut];
        if (!rOut) continue;

        const bypass = concatRegex([rIn, stayPart, rOut]);
        const oldVal = R[qIn][qOut];
        const newVal = unionRegex(oldVal, bypass);
        R[qIn][qOut] = newVal;
        updates.push(`<li>Cung <code>${escapeHtml(qIn)} → ${escapeHtml(qOut)}</code>: ${oldVal ? `gộp <code>${escapeHtml(oldVal)}</code> với ` : ""}<code>${escapeHtml(bypass)}</code> ➔ <strong><code>${escapeHtml(newVal)}</code></strong></li>`);
      }
    }

    html += `
      <div class="theory-section-card" style="padding:12px 16px; margin-bottom:10px;">
        <strong>Bước ${stepNum++} — Khử trạng thái <code>${escapeHtml(qElim)}</code></strong> ${rStay ? `(có vòng khuyên <code>R_stay = ${escapeHtml(rStay)}</code>)` : "(không có vòng khuyên)"}:
        ${updates.length > 0 ? `<ul>${updates.join("")}</ul>` : `<p>Không có cặp <code>(q_in, q_out)</code> nào đi xuyên qua <code>${escapeHtml(qElim)}</code>.</p>`}
      </div>
    `;
  }

  const finalRegex = R[QS][QF] || "∅";
  html += `
    <div class="callout callout-tip">
      <strong>🎯 BIỂU THỨC CHÍNH QUY KẾT QUẢ (Nhãn trên cung <code>q_s → q_f</code>):</strong><br/>
      <code style="font-size:1.1rem; font-weight:700;">${escapeHtml(finalRegex)}</code>
    </div>
  `;

  out.innerHTML = html;
};

// ============================================================================
// SOLVER 3: CFG -> FIRST, FOLLOW, LL(1) PARSING TABLE & STACK TRACE
// ============================================================================

window.loadCfgPreset = function (name) {
  const rulesBox = document.getElementById("cfg-rules");
  const tokensBox = document.getElementById("cfg-input-tokens");

  if (name === "expr_ll1") {
    rulesBox.value = [
      "E -> T E'",
      "E' -> + T E' | eps",
      "T -> F T'",
      "T' -> * F T' | eps",
      "F -> ( E ) | id"
    ].join("\n");
    tokensBox.value = "id + id * id";
  } else if (name === "slide162_paren") {
    rulesBox.value = [
      "E -> int | ( E Op E )",
      "Op -> + | *"
    ].join("\n");
    tokensBox.value = "( int + ( int * int ) )";
  } else if (name === "slide284_num") {
    rulesBox.value = [
      "Num -> Sign Digits",
      "Sign -> + | - | eps",
      "Digits -> Digit More",
      "More -> Digits | eps",
      "Digit -> #"
    ].join("\n");
    tokensBox.value = "+ # #";
  } else if (name === "left_rec") {
    rulesBox.value = [
      "E -> E + T | E - T | T",
      "T -> T * F | F",
      "F -> ( E ) | id"
    ].join("\n");
    tokensBox.value = "id + id * id";
  } else if (name === "mock_q3") {
    rulesBox.value = [
      "S -> A S'",
      "S' -> + A S' | eps",
      "A -> a A | b"
    ].join("\n");
    tokensBox.value = "a b + b";
  }
  runLL1Solver();
};

function parseCfgText(rawText) {
  const lines = rawText.split(/\n+/);
  const nonterminals = [];
  const ntSet = new Set();
  const productions = []; // { lhs, rhs: [sym, ...] }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("//")) continue;
    const arrowIdx = line.indexOf("->");
    if (arrowIdx === -1) continue;
    const lhs = line.slice(0, arrowIdx).trim();
    if (!lhs) continue;
    if (!ntSet.has(lhs)) {
      ntSet.add(lhs);
      nonterminals.push(lhs);
    }
    const rhsAlts = line.slice(arrowIdx + 2).split("|");
    for (const alt of rhsAlts) {
      const tokens = alt
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((t) => (t === "eps" || t === "epsilon" || t === "ε" ? "ε" : t));
      if (tokens.length === 0 || (tokens.length === 1 && tokens[0] === "ε")) {
        productions.push({ lhs, rhs: ["ε"] });
      } else {
        productions.push({ lhs, rhs: tokens });
      }
    }
  }

  const terminals = [];
  const termSet = new Set();
  for (const p of productions) {
    for (const sym of p.rhs) {
      if (sym !== "ε" && !ntSet.has(sym) && !termSet.has(sym)) {
        termSet.add(sym);
        terminals.push(sym);
      }
    }
  }

  const startSymbol = nonterminals[0] || "S";
  return { nonterminals, ntSet, terminals, productions, startSymbol };
}

window.eliminateLeftRecursionUI = function () {
  const raw = document.getElementById("cfg-rules").value;
  const { nonterminals, productions } = parseCfgText(raw);
  const newLines = [];

  for (const A of nonterminals) {
    const rulesA = productions.filter((p) => p.lhs === A);
    const alphas = [];
    const betas = [];
    for (const r of rulesA) {
      if (r.rhs[0] === A) {
        alphas.push(r.rhs.slice(1));
      } else {
        betas.push(r.rhs);
      }
    }

    if (alphas.length === 0) {
      newLines.push(`${A} -> ${rulesA.map((r) => r.rhs.join(" ")).join(" | ")}`);
    } else {
      const APrime = `${A}'`;
      const betaRhs = betas.map((b) => (b[0] === "ε" ? APrime : `${b.join(" ")} ${APrime}`));
      const alphaRhs = alphas.map((a) => `${a.join(" ")} ${APrime}`);
      alphaRhs.push("eps");
      newLines.push(`${A} -> ${betaRhs.join(" | ")}`);
      newLines.push(`${APrime} -> ${alphaRhs.join(" | ")}`);
    }
  }

  document.getElementById("cfg-rules").value = newLines.join("\n");
  runLL1Solver();
};

window.runLL1Solver = function () {
  const raw = document.getElementById("cfg-rules").value;
  const { nonterminals, ntSet, terminals, productions, startSymbol } = parseCfgText(raw);
  const out = document.getElementById("cfg-output");

  if (nonterminals.length === 0) {
    out.innerHTML = `<div class="callout callout-danger">Vui lòng nhập ít nhất 1 luật sinh hợp lệ dạng <code>A -> B c</code>.</div>`;
    return;
  }

  // 1. Compute FIRST sets via Fixed-Point Iteration
  const FIRST = {};
  for (const A of nonterminals) FIRST[A] = new Set();

  const computeFirstOfSeq = (seq) => {
    const res = new Set();
    if (seq.length === 0 || (seq.length === 1 && seq[0] === "ε")) {
      res.add("ε");
      return res;
    }
    let allNullable = true;
    for (const sym of seq) {
      if (sym === "ε") continue;
      if (!ntSet.has(sym)) {
        res.add(sym);
        allNullable = false;
        break;
      } else {
        for (const t of FIRST[sym]) {
          if (t !== "ε") res.add(t);
        }
        if (!FIRST[sym].has("ε")) {
          allNullable = false;
          break;
        }
      }
    }
    if (allNullable) res.add("ε");
    return res;
  };

  let changed = true;
  while (changed) {
    changed = false;
    for (const p of productions) {
      const fSeq = computeFirstOfSeq(p.rhs);
      for (const t of fSeq) {
        if (!FIRST[p.lhs].has(t)) {
          FIRST[p.lhs].add(t);
          changed = true;
        }
      }
    }
  }

  // 2. Compute FOLLOW sets via Fixed-Point Iteration
  const FOLLOW = {};
  for (const A of nonterminals) FOLLOW[A] = new Set();
  FOLLOW[startSymbol].add("$");

  changed = true;
  while (changed) {
    changed = false;
    for (const p of productions) {
      const rhs = p.rhs;
      for (let i = 0; i < rhs.length; i++) {
        const B = rhs[i];
        if (!ntSet.has(B)) continue;
        const beta = rhs.slice(i + 1);
        const firstBeta = computeFirstOfSeq(beta);
        for (const t of firstBeta) {
          if (t !== "ε" && !FOLLOW[B].has(t)) {
            FOLLOW[B].add(t);
            changed = true;
          }
        }
        if (beta.length === 0 || firstBeta.has("ε")) {
          for (const b of FOLLOW[p.lhs]) {
            if (!FOLLOW[B].has(b)) {
              FOLLOW[B].add(b);
              changed = true;
            }
          }
        }
      }
    }
  }

  // 3. Build LL(1) Parsing Table
  const tableCols = [...terminals, "$"];
  const table = {};
  let hasConflict = false;
  const conflicts = [];

  for (const A of nonterminals) {
    table[A] = {};
    for (const col of tableCols) table[A][col] = [];
  }

  for (const p of productions) {
    const ruleStr = `${p.lhs} -> ${p.rhs.join(" ")}`;
    const firstAlpha = computeFirstOfSeq(p.rhs);
    for (const t of firstAlpha) {
      if (t !== "ε") {
        if (!table[p.lhs][t].includes(ruleStr)) table[p.lhs][t].push(ruleStr);
      }
    }
    if (firstAlpha.has("ε")) {
      for (const b of FOLLOW[p.lhs]) {
        if (!table[p.lhs][b].includes(ruleStr)) table[p.lhs][b].push(ruleStr);
      }
    }
  }

  for (const A of nonterminals) {
    for (const col of tableCols) {
      if (table[A][col].length > 1) {
        hasConflict = true;
        conflicts.push(`Ô <code>T[${escapeHtml(A)}, ${escapeHtml(col)}]</code> có ${table[A][col].length} luật: <code>${table[A][col].map(escapeHtml).join("  ||  ")}</code>`);
      }
    }
  }

  let html = `<h4><span class="step-badge">Bước 1</span> Bảng Tập <code>FIRST</code> và <code>FOLLOW</code> (Fixed-Point Iteration)</h4>`;
  html += `<div class="table-responsive"><table class="data-table"><thead><tr><th>Biến (Nonterminal)</th><th>Nullable (⇒* ε?)</th><th>FIRST(A)</th><th>FOLLOW(A)</th></tr></thead><tbody>`;
  for (const A of nonterminals) {
    const isNull = FIRST[A].has("ε");
    html += `<tr>
      <td><strong><code>${escapeHtml(A)}</code></strong></td>
      <td>${isNull ? '<span class="status-pill status-ok">Có (ε)</span>' : "Không"}</td>
      <td><code>{ ${Array.from(FIRST[A]).map(escapeHtml).join(", ")} }</code></td>
      <td><code>{ ${Array.from(FOLLOW[A]).map(escapeHtml).join(", ")} }</code></td>
    </tr>`;
  }
  html += `</tbody></table></div>`;

  // Render LL(1) Table
  html += `<h4 style="margin-top:16px;"><span class="step-badge">Bước 2</span> Bảng Phân tích Dự đoán <code>LL(1)</code> T[A, t]</h4>`;
  html += `
    <div class="callout ${hasConflict ? "callout-danger" : "callout-tip"}">
      <strong>Kiểm tra tiêu chuẩn LL(1):</strong>
      ${
        hasConflict
          ? `<span class="status-pill status-err">✗ KHÔNG PHẢI LL(1) (Có xung đột!)</span><ul>${conflicts.map((c) => `<li>${c}</li>`).join("")}</ul><em>Gợi ý: Bấm nút <strong>"Tự động Khử Đệ quy trái"</strong> hoặc thực hiện Rút nhân tử trái (Left Factoring).</em>`
          : `<span class="status-pill status-ok">✓ ĐẠT CHUẨN LL(1)</span> Mọi ô trong bảng chứa nhiều nhất 1 luật sinh.`
      }
    </div>
  `;

  html += `<div class="table-responsive"><table class="data-table"><thead><tr><th>Biến \\ Token</th>`;
  for (const col of tableCols) html += `<th><code>${escapeHtml(col)}</code></th>`;
  html += `</tr></thead><tbody>`;
  for (const A of nonterminals) {
    html += `<tr><td><strong><code>${escapeHtml(A)}</code></strong></td>`;
    for (const col of tableCols) {
      const cell = table[A][col];
      const conflictStyle = cell.length > 1 ? 'style="background:var(--danger-bg); font-weight:700;"' : "";
      html += `<td ${conflictStyle}>${cell.length === 0 ? "—" : cell.map((r) => `<div><code>${escapeHtml(r)}</code></div>`).join("")}</td>`;
    }
    html += `</tr>`;
  }
  html += `</tbody></table></div>`;

  // Step 3: Stack Trace
  const rawTokens = document.getElementById("cfg-input-tokens").value.trim();
  const inputTokens = rawTokens ? rawTokens.split(/\s+/).filter(Boolean) : [];
  inputTokens.push("$");

  html += `<h4 style="margin-top:16px;"><span class="step-badge">Bước 3</span> Mô phỏng Vết Ngăn xếp (LL(1) Stack Trace) cho <code>${escapeHtml(inputTokens.join(" "))}</code></h4>`;
  html += `<p><em>Quy ước chuẩn theo Slide 168–196: Đỉnh Stack nằm ở <strong>bên trái</strong>, đáy Stack là <code>$</code> ở bên phải.</em></p>`;

  const stack = [startSymbol, "$"]; // index 0 is top of stack
  let ptr = 0;
  let step = 1;
  const maxSteps = 80;
  let traceStatus = "running";
  const rows = [];

  while (step <= maxSteps) {
    const top = stack[0];
    const lookahead = inputTokens[ptr] || "$";
    const stackStr = stack.join(" ");
    const remInputStr = inputTokens.slice(ptr).join(" ");

    if (top === "$" && lookahead === "$") {
      rows.push({ step, stackStr, remInputStr, action: "✓ Match $ ➔ CHẤP NHẬN (ACCEPT)" });
      traceStatus = "accepted";
      break;
    }

    if (!ntSet.has(top)) {
      // Terminal on top of stack
      if (top === lookahead) {
        rows.push({ step, stackStr, remInputStr, action: `Match terminal '${top}'` });
        stack.shift();
        ptr++;
      } else {
        rows.push({
          step,
          stackStr,
          remInputStr,
          action: `❌ LỖI CÚ PHÁP (Terminal Mismatch): Đỉnh stack '${top}' ≠ token '${lookahead}'`
        });
        traceStatus = "error";
        break;
      }
    } else {
      // Nonterminal on top of stack
      const cell = table[top] && table[top][lookahead] ? table[top][lookahead] : [];
      if (!cell || cell.length === 0) {
        rows.push({
          step,
          stackStr,
          remInputStr,
          action: `❌ LỖI CÚ PHÁP (Blank Entry): Ô T[${top}, ${lookahead}] trống!`
        });
        traceStatus = "error";
        break;
      }
      const chosenRule = cell[0];
      const rhsPart = chosenRule.split("->")[1].trim().split(/\s+/);
      rows.push({
        step,
        stackStr,
        remInputStr,
        action: `Predict T[${top}, ${lookahead}]: ${chosenRule}`
      });
      stack.shift();
      if (!(rhsPart.length === 1 && rhsPart[0] === "ε")) {
        stack.unshift(...rhsPart);
      }
    }
    step++;
  }

  if (step > maxSteps) {
    rows.push({ step, stackStr: stack.join(" "), remInputStr: inputTokens.slice(ptr).join(" "), action: "⚠️ Dừng do vượt quá 80 bước (kiểm tra đệ quy trái!)." });
  }

  html += `<div class="table-responsive"><table class="data-table"><thead><tr><th>Bước</th><th>Stack (Đỉnh ở bên trái)</th><th>Input còn lại</th><th>Hành động (Action)</th></tr></thead><tbody>`;
  for (const r of rows) {
    html += `<tr>
      <td>${r.step}</td>
      <td><code>${escapeHtml(r.stackStr)}</code></td>
      <td><code>${escapeHtml(r.remInputStr)}</code></td>
      <td><code>${escapeHtml(r.action)}</code></td>
    </tr>`;
  }
  html += `</tbody></table></div>`;

  out.innerHTML = html;
};

// ============================================================================
// SOLVER 4: EXPRESSION TREE BUILDER, SVG VISUALIZER & POST-ORDER EVALUATOR
// ============================================================================

window.loadExprPreset = function (name) {
  const mode = document.getElementById("expr-mode");
  const inp = document.getElementById("expr-input");
  mode.value = "infix";
  if (name === "slide_complex") inp.value = "10 - 3 - 2 * 2 ^ 3 ^ 2 / 4";
  else if (name === "algebra") inp.value = "(a + b) * c * (d + e)";
  else if (name === "mock_q4") inp.value = "18 / 3 / 2 + 2 ^ 3 ^ 2 - 4 * 5";
  else if (name === "unary") inp.value = "-2 ^ 2 + (10 - 4 - 2)";
  runExpressionTreeSolver();
};

function tokenizeInfix(expr) {
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if ("()+-*/^".includes(ch)) {
      tokens.push(ch);
      i++;
    } else {
      let buf = "";
      while (i < expr.length && !/\s/.test(expr[i]) && !"()+-*/^".includes(expr[i])) {
        buf += expr[i++];
      }
      tokens.push(buf);
    }
  }
  return tokens;
}

function infixToPostfix(tokens) {
  const output = [];
  const opStack = [];

  const precedence = {
    "+": 1,
    "-": 1,
    "*": 2,
    "/": 2,
    "u-": 3,
    "^": 4
  };
  const rightAssoc = new Set(["^", "u-"]);
  const isOp = (t) => ["+", "-", "*", "/", "^", "u-"].includes(t);

  for (let i = 0; i < tokens.length; i++) {
    let t = tokens[i];
    const prev = i > 0 ? tokens[i - 1] : null;
    if (t === "-" && (prev === null || prev === "(" || isOp(prev))) {
      t = "u-";
      tokens[i] = "u-";
    }

    if (t === "(") {
      opStack.push(t);
    } else if (t === ")") {
      while (opStack.length > 0 && opStack[opStack.length - 1] !== "(") {
        output.push(opStack.pop());
      }
      if (opStack.length === 0) throw new Error("Thiếu dấu mở ngoặc '('");
      opStack.pop();
    } else if (isOp(t)) {
      while (opStack.length > 0) {
        const top = opStack[opStack.length - 1];
        if (!isOp(top)) break;
        const pTop = precedence[top];
        const pCurr = precedence[t];
        if (pTop > pCurr || (pTop === pCurr && !rightAssoc.has(t))) {
          output.push(opStack.pop());
        } else {
          break;
        }
      }
      opStack.push(t);
    } else {
      output.push(t);
    }
  }

  while (opStack.length > 0) {
    const top = opStack.pop();
    if (top === "(" || top === ")") throw new Error("Dấu ngoặc '(' ')' không cân bằng!");
    output.push(top);
  }
  return output;
}

function buildAstFromPostfix(postfixTokens) {
  const stack = [];
  const trace = [];
  const binaryOps = new Set(["+", "-", "*", "/", "^"]);

  for (let i = 0; i < postfixTokens.length; i++) {
    const t = postfixTokens[i];
    if (t === "u-") {
      if (stack.length < 1) throw new Error("Biểu thức thiếu toán hạng cho toán tử âm '-'!");
      const child = stack.pop();
      const node = {
        type: "unary",
        op: "-",
        left: child,
        right: null,
        exprStr: `(-${child.exprStr})`
      };
      stack.push(node);
      trace.push({
        step: i + 1,
        token: "- (1 ngôi)",
        action: `Pop ${child.exprStr}; Push ${node.exprStr}`,
        stackState: stack.map((n) => n.exprStr).join(", ")
      });
    } else if (binaryOps.has(t)) {
      if (stack.length < 2) throw new Error(`Biểu thức thiếu toán hạng cho toán tử '${t}'!`);
      const right = stack.pop();
      const left = stack.pop();
      const node = {
        type: "binary",
        op: t,
        left,
        right,
        exprStr: `(${left.exprStr} ${t} ${right.exprStr})`
      };
      stack.push(node);
      trace.push({
        step: i + 1,
        token: t,
        action: `Pop right = ${right.exprStr}, Pop left = ${left.exprStr}; Push ${node.exprStr}`,
        stackState: stack.map((n) => n.exprStr).join(", ")
      });
    } else {
      const node = {
        type: "leaf",
        op: t,
        left: null,
        right: null,
        exprStr: t
      };
      stack.push(node);
      trace.push({
        step: i + 1,
        token: t,
        action: `Push toán hạng lá '${t}'`,
        stackState: stack.map((n) => n.exprStr).join(", ")
      });
    }
  }

  if (stack.length !== 1) {
    throw new Error("Biểu thức không hợp lệ (dư toán hạng trên Stack)!");
  }
  return { root: stack[0], trace };
}

function traverseAst(node) {
  const pre = [];
  const post = [];

  const walk = (n) => {
    if (!n) return "";
    const label = n.type === "unary" ? "-" : n.op;
    pre.push(label);
    if (n.type === "leaf") {
      post.push(label);
      return label;
    }
    if (n.type === "unary") {
      const c = walk(n.left);
      post.push("u-");
      return `(-${c})`;
    }
    const l = walk(n.left);
    const r = walk(n.right);
    post.push(label);
    return `(${l} ${label} ${r})`;
  };

  const infixFull = walk(node);
  return { pre, post, infixFull };
}

function evaluateAstPostOrder(node, evalSteps) {
  if (node.type === "leaf") {
    const val = Number(node.op);
    if (Number.isNaN(val)) return null;
    node.numVal = val;
    return val;
  }
  if (node.type === "unary") {
    const v = evaluateAstPostOrder(node.left, evalSteps);
    if (v === null) return null;
    const res = -v;
    node.numVal = res;
    evalSteps.push(`-(${v}) = ${res}`);
    return res;
  }
  const l = evaluateAstPostOrder(node.left, evalSteps);
  const r = evaluateAstPostOrder(node.right, evalSteps);
  if (l === null || r === null) return null;
  let res = 0;
  if (node.op === "+") res = l + r;
  else if (node.op === "-") res = l - r;
  else if (node.op === "*") res = l * r;
  else if (node.op === "/") {
    if (r === 0) throw new Error("Lỗi chia cho 0 (Division by zero)!");
    res = l / r;
  } else if (node.op === "^") res = Math.pow(l, r);
  node.numVal = res;
  evalSteps.push(`${l} ${node.op} ${r} = ${res}`);
  return res;
}

function renderAstSvg(root) {
  // Assign x by in-order leaf/node index and y by depth
  let xCounter = 0;
  let maxDepth = 0;
  const assignCoords = (n, depth) => {
    if (!n) return;
    maxDepth = Math.max(maxDepth, depth);
    if (n.type === "unary") {
      assignCoords(n.left, depth + 1);
      n.x = n.left.x;
      n.y = depth;
      return;
    }
    assignCoords(n.left, depth + 1);
    n.x = xCounter++;
    n.y = depth;
    assignCoords(n.right, depth + 1);
  };
  assignCoords(root, 0);

  const hGap = 54;
  const vGap = 68;
  const padX = 45;
  const padY = 38;
  const width = Math.max(360, xCounter * hGap + padX * 2);
  const height = (maxDepth + 1) * vGap + padY * 2;

  const getPx = (n) => padX + n.x * hGap;
  const getPy = (n) => padY + n.y * vGap;

  const edges = [];
  const nodes = [];

  const collect = (n) => {
    if (!n) return;
    const x1 = getPx(n);
    const y1 = getPy(n);
    if (n.left) {
      edges.push(`<line x1="${x1}" y1="${y1}" x2="${getPx(n.left)}" y2="${getPy(n.left)}" stroke="#64748b" stroke-width="2" />`);
      collect(n.left);
    }
    if (n.right) {
      edges.push(`<line x1="${x1}" y1="${y1}" x2="${getPx(n.right)}" y2="${getPy(n.right)}" stroke="#64748b" stroke-width="2" />`);
      collect(n.right);
    }
    const isLeaf = n.type === "leaf";
    const fill = isLeaf ? "#dcfce7" : "#dbeafe";
    const stroke = isLeaf ? "#16a34a" : "#2563eb";
    const textCol = "#0f172a";
    const label = n.type === "unary" ? "u-" : n.op;
    nodes.push(`
      <g>
        <circle cx="${x1}" cy="${y1}" r="20" fill="${fill}" stroke="${stroke}" stroke-width="2.5" />
        <text x="${x1}" y="${y1 + 5}" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="14" fill="${textCol}">${escapeHtml(label)}</text>
      </g>
    `);
  };
  collect(root);

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">${edges.join("")}${nodes.join("")}</svg>`;
}

window.runExpressionTreeSolver = function () {
  const mode = document.getElementById("expr-mode").value;
  const raw = document.getElementById("expr-input").value.trim();
  const out = document.getElementById("expr-output");

  try {
    let postfix = [];
    if (mode === "infix") {
      const tokens = tokenizeInfix(raw);
      postfix = infixToPostfix(tokens);
    } else {
      postfix = raw.split(/\s+/).filter(Boolean);
    }

    const { root, trace } = buildAstFromPostfix(postfix);
    const { pre, post, infixFull } = traverseAst(root);
    const evalSteps = [];
    const finalVal = evaluateAstPostOrder(root, evalSteps);
    const svgHtml = renderAstSvg(root);

    let html = `
      <h4><span class="step-badge">Bước 1</span> Sơ đồ Cây Biểu thức (Expression Tree / AST)</h4>
      <p><em>Nút xanh dương: Toán tử (nút trong) — Nút xanh lá: Toán hạng (nút lá) — Gốc: Toán tử thực hiện cuối cùng (<code>${escapeHtml(root.op)}</code>).</em></p>
      <div class="svg-canvas-box">${svgHtml}</div>

      <h4><span class="step-badge">Bước 2</span> Kết quả 3 Phép Duyệt Cây Chuẩn</h4>
      <table class="data-table">
        <tbody>
          <tr><td><strong>1. Pre-order (Gốc → Trái → Phải / Prefix)</strong></td><td><code>${escapeHtml(pre.join(" "))}</code></td></tr>
          <tr><td><strong>2. In-order (Trái → Gốc → Phải / Infix đủ ngoặc)</strong></td><td><code>${escapeHtml(infixFull)}</code></td></tr>
          <tr><td><strong>3. Post-order (Trái → Phải → Gốc / Postfix RPN)</strong></td><td><code>${escapeHtml(post.join(" "))}</code></td></tr>
        </tbody>
      </table>
    `;

    if (finalVal !== null) {
      html += `
        <h4 style="margin-top:16px;"><span class="step-badge">Bước 3</span> Định giá Hậu thứ tự (Post-order Evaluation từ lá lên gốc)</h4>
        <div class="callout callout-tip">
          <ol style="margin-left:18px;">
            ${evalSteps.map((s) => `<li><code>${escapeHtml(s)}</code></li>`).join("")}
          </ol>
          <strong>Giá trị cuối cùng tại nút gốc:</strong> <code style="font-size:1.1rem; font-weight:700;">${finalVal}</code>
        </div>
      `;
    }

    html += `
      <h4 style="margin-top:16px;"><span class="step-badge">Bước 4</span> Bảng Vết Ngăn xếp (Stack Trace) Dựng Cây từ Postfix</h4>
      <div class="table-responsive">
        <table class="data-table">
          <thead><tr><th>Bước</th><th>Token</th><th>Hành động (Chú ý: Pop lần 1 = Right, Pop lần 2 = Left)</th><th>Stack (đáy → đỉnh)</th></tr></thead>
          <tbody>
            ${trace.map((r) => `<tr><td>${r.step}</td><td><code>${escapeHtml(r.token)}</code></td><td><code>${escapeHtml(r.action)}</code></td><td><code>[ ${escapeHtml(r.stackState)} ]</code></td></tr>`).join("")}
          </tbody>
        </table>
      </div>
    `;

    out.innerHTML = html;
  } catch (err) {
    out.innerHTML = `<div class="callout callout-danger"><strong>⚠️ Lỗi phân tích biểu thức:</strong> ${escapeHtml(err.message)}</div>`;
  }
};

// ============================================================================
// SOLVER 5: TURING MACHINE SIMULATOR (STANFORD CS103 6-COMMAND MODEL)
// ============================================================================

window.loadTmPreset = function (name) {
  const codeBox = document.getElementById("tm-code");
  const inpBox = document.getElementById("tm-input");

  if (name === "ab_star") {
    codeBox.value = [
      "Start:",
      "    If Blank Return True",
      "    If 'b' Return False",
      "    Write 'x'",
      "    Move Right",
      "    If Not 'b' Return False",
      "    Write 'x'",
      "    Move Right",
      "    Goto Start"
    ].join("\n");
    inpBox.value = "abab";
  } else if (name === "an_bn") {
    codeBox.value = [
      "Start:",
      "    If Blank Return True",
      "    If 'b' Return False",
      "    Write Blank",
      "",
      "ZipRight:",
      "    Move Right",
      "    If Not Blank Goto ZipRight",
      "    Move Left",
      "    If Not 'b' Return False",
      "    Write Blank",
      "",
      "ZipLeft:",
      "    Move Left",
      "    If Not Blank Goto ZipLeft",
      "    Move Right",
      "    Goto Start"
    ].join("\n");
    inpBox.value = "aabb";
  } else if (name === "eq_ab") {
    codeBox.value = [
      "Start:",
      "    If 'a' Goto FoundA",
      "    If 'b' Goto FoundB",
      "    If Blank Return True",
      "    Move Right",
      "    Goto Start",
      "",
      "FoundA:",
      "    Write 'x'",
      "LoopA:",
      "    Move Right",
      "    If 'a' Goto LoopA",
      "    If 'x' Goto LoopA",
      "    If Blank Return False",
      "    Write 'x'",
      "    Goto GoHome",
      "",
      "GoHome:",
      "    Move Left",
      "    If Not Blank Goto GoHome",
      "    Move Right",
      "    Goto Start",
      "",
      "FoundB:",
      "    Write 'x'",
      "LoopB:",
      "    Move Right",
      "    If 'b' Goto LoopB",
      "    If 'x' Goto LoopB",
      "    If Blank Return False",
      "    Write 'x'",
      "    Goto GoHome"
    ].join("\n");
    inpBox.value = "abba";
  } else if (name === "an_bn_cn") {
    codeBox.value = [
      "Start:",
      "    If Blank Return True",
      "    If 'x' Goto SkipX",
      "    If 'y' Goto VerifyEnd",
      "    If 'a' Goto MarkA",
      "    Return False",
      "SkipX:",
      "    Move Right",
      "    Goto Start",
      "MarkA:",
      "    Write 'x'",
      "FindB:",
      "    Move Right",
      "    If 'a' Goto FindB",
      "    If 'y' Goto FindB",
      "    If 'b' Goto MarkB",
      "    Return False",
      "MarkB:",
      "    Write 'y'",
      "FindC:",
      "    Move Right",
      "    If 'b' Goto FindC",
      "    If 'z' Goto FindC",
      "    If 'c' Goto MarkC",
      "    Return False",
      "MarkC:",
      "    Write 'z'",
      "GoHome:",
      "    Move Left",
      "    If Not Blank Goto GoHome",
      "    Move Right",
      "    Goto Start",
      "VerifyEnd:",
      "    If 'y' Goto NextVerify",
      "    If 'z' Goto VerifyZ",
      "    If Blank Return True",
      "    Return False",
      "NextVerify:",
      "    Move Right",
      "    Goto VerifyEnd",
      "VerifyZ:",
      "    Move Right",
      "    If 'z' Goto VerifyZ",
      "    If Blank Return True",
      "    Return False"
    ].join("\n");
    inpBox.value = "aabbcc";
  } else if (name === "palindrome") {
    codeBox.value = [
      "Start:",
      "    If Blank Return True",
      "    If 'a' Goto MatchA",
      "    If 'b' Goto MatchB",
      "MatchA:",
      "    Write Blank",
      "RightA:",
      "    Move Right",
      "    If Not Blank Goto RightA",
      "    Move Left",
      "    If Blank Return True",
      "    If Not 'a' Return False",
      "    Write Blank",
      "    Goto GoLeft",
      "MatchB:",
      "    Write Blank",
      "RightB:",
      "    Move Right",
      "    If Not Blank Goto RightB",
      "    Move Left",
      "    If Blank Return True",
      "    If Not 'b' Return False",
      "    Write Blank",
      "    Goto GoLeft",
      "GoLeft:",
      "    Move Left",
      "    If Not Blank Goto GoLeft",
      "    Move Right",
      "    Goto Start"
    ].join("\n");
    inpBox.value = "abba";
  }
  runTmFullTrace();
};

function parseTmProgram(rawCode) {
  const rawLines = rawCode.split(/\n/);
  const instructions = [];
  const labels = {};
  let currentLabel = "Start";

  const parseSymbol = (tok) => {
    if (!tok) return "Blank";
    if (tok.toLowerCase() === "blank") return "Blank";
    return tok.replace(/^['"]|['"]$/g, "");
  };

  const parseAtomicCmd = (tokens, lineNum) => {
    const op = tokens[0].toLowerCase();
    if (op === "move") {
      const dir = (tokens[1] || "").toLowerCase();
      return { type: "move", dir: dir === "left" ? -1 : 1, raw: tokens.join(" ") };
    }
    if (op === "write") {
      return { type: "write", sym: parseSymbol(tokens[1]), raw: tokens.join(" ") };
    }
    if (op === "goto") {
      return { type: "goto", target: tokens[1], raw: tokens.join(" ") };
    }
    if (op === "return") {
      const res = (tokens[1] || "").toLowerCase() === "true";
      return { type: "return", result: res, raw: tokens.join(" ") };
    }
    throw new Error(`Dòng ${lineNum}: Lệnh không hợp lệ '${tokens.join(" ")}'`);
  };

  for (let i = 0; i < rawLines.length; i++) {
    const clean = rawLines[i].split("//")[0].trim();
    if (!clean) continue;
    if (clean.endsWith(":")) {
      const lbl = clean.slice(0, -1).trim();
      labels[lbl] = instructions.length;
      currentLabel = lbl;
      continue;
    }
    const tokens = clean.split(/\s+/);
    const first = tokens[0].toLowerCase();
    if (first === "if") {
      if (tokens[1].toLowerCase() === "not") {
        const sym = parseSymbol(tokens[2]);
        const subCmd = parseAtomicCmd(tokens.slice(3), i + 1);
        instructions.push({ type: "if_not", sym, subCmd, raw: clean, labelContext: currentLabel });
      } else {
        const sym = parseSymbol(tokens[1]);
        const subCmd = parseAtomicCmd(tokens.slice(2), i + 1);
        instructions.push({ type: "if", sym, subCmd, raw: clean, labelContext: currentLabel });
      }
    } else {
      const cmd = parseAtomicCmd(tokens, i + 1);
      cmd.labelContext = currentLabel;
      instructions.push(cmd);
    }
  }

  return { instructions, labels };
}

let tmSession = null;

function createTmSession() {
  const code = document.getElementById("tm-code").value;
  const inputStr = document.getElementById("tm-input").value.trim();
  const { instructions, labels } = parseTmProgram(code);

  const tape = {}; // index -> symbol ('Blank' if absent)
  for (let i = 0; i < inputStr.length; i++) {
    tape[i] = inputStr[i];
  }
  const pc = labels["Start"] !== undefined ? labels["Start"] : 0;
  return {
    instructions,
    labels,
    tape,
    head: 0,
    pc,
    stepCount: 0,
    halted: false,
    result: null,
    inputStr,
    history: []
  };
}

function formatTapeSnapshot(tape, head) {
  const keys = Object.keys(tape).map(Number);
  const minIdx = Math.min(-1, head - 1, ...(keys.length ? keys : [0]));
  const maxIdx = Math.max(2, head + 1, ...(keys.length ? keys : [0]));
  const cells = [];
  for (let i = minIdx; i <= maxIdx; i++) {
    const s = tape[i] || "␣";
    cells.push(i === head ? `[${s}]` : ` ${s} `);
  }
  return cells.join("");
}

function renderTapeVisualizer(tape, head) {
  const keys = Object.keys(tape).map(Number);
  const minIdx = Math.min(-2, head - 2, ...(keys.length ? keys : [0]));
  const maxIdx = Math.max(4, head + 2, ...(keys.length ? keys : [0]));
  let html = `<div class="tm-tape-wrapper">`;
  for (let i = minIdx; i <= maxIdx; i++) {
    const sym = tape[i] || "␣";
    const isHead = i === head;
    html += `
      <div class="tm-cell ${isHead ? "active-head" : ""}">
        <span>${escapeHtml(sym)}</span>
        <span class="tm-cell-idx">${i}${isHead ? " ▲" : ""}</span>
      </div>
    `;
  }
  html += `</div>`;
  return html;
}

function executeOneTmStep(sess) {
  if (sess.halted) return;
  if (sess.pc < 0 || sess.pc >= sess.instructions.length) {
    // Fall-off semantics (Slide 65) = Return False
    sess.halted = true;
    sess.result = false;
    sess.history.push({
      step: ++sess.stepCount,
      cmd: "(Rơi khỏi cuối chương trình)",
      tapeSnap: formatTapeSnapshot(sess.tape, sess.head),
      action: "Tự động Return False (Fall-off)"
    });
    return;
  }

  const instr = sess.instructions[sess.pc];
  const currSym = sess.tape[sess.head] || "Blank";
  const snapBefore = formatTapeSnapshot(sess.tape, sess.head);

  const applyAtomic = (cmd) => {
    if (cmd.type === "move") {
      sess.head += cmd.dir;
      sess.pc++;
      return `Di chuyển đầu đọc sang ${cmd.dir === -1 ? "Left" : "Right"} (ô ${sess.head})`;
    }
    if (cmd.type === "write") {
      if (cmd.sym === "Blank") delete sess.tape[sess.head];
      else sess.tape[sess.head] = cmd.sym;
      sess.pc++;
      return `Ghi '${cmd.sym === "Blank" ? "Blank (␣)" : cmd.sym}' tại ô ${sess.head}`;
    }
    if (cmd.type === "goto") {
      if (sess.labels[cmd.target] === undefined) {
        throw new Error(`Không tìm thấy nhãn '${cmd.target}:'`);
      }
      sess.pc = sess.labels[cmd.target];
      return `Nhảy tới nhãn ${cmd.target}`;
    }
    if (cmd.type === "return") {
      sess.halted = true;
      sess.result = cmd.result;
      return `Dừng máy ➔ Return ${cmd.result ? "True (CHẤP NHẬN)" : "False (TỪ CHỐI)"}`;
    }
    return "";
  };

  let actionDesc = "";
  if (instr.type === "if") {
    if (currSym === instr.sym) {
      actionDesc = `Đúng ('${currSym === "Blank" ? "Blank" : currSym}') ➔ ${applyAtomic(instr.subCmd)}`;
    } else {
      sess.pc++;
      actionDesc = `Sai (ô hiện tại là '${currSym === "Blank" ? "Blank" : currSym}' ≠ '${instr.sym}') ➔ Bỏ qua`;
    }
  } else if (instr.type === "if_not") {
    if (currSym !== instr.sym) {
      actionDesc = `Đúng ('${currSym === "Blank" ? "Blank" : currSym}' ≠ '${instr.sym}') ➔ ${applyAtomic(instr.subCmd)}`;
    } else {
      sess.pc++;
      actionDesc = `Sai (ô hiện tại là '${instr.sym}') ➔ Bỏ qua`;
    }
  } else {
    actionDesc = applyAtomic(instr);
  }

  sess.history.push({
    step: ++sess.stepCount,
    cmd: `[${instr.labelContext}] ${instr.raw}`,
    tapeSnap: snapBefore,
    action: actionDesc
  });
}

function renderTmSessionOutput(sess) {
  const out = document.getElementById("tm-output");
  let statusBanner = "";
  if (sess.halted) {
    statusBanner = `
      <div class="callout ${sess.result ? "callout-tip" : "callout-danger"}">
        <strong>Kết quả thực thi trên input <code>"${escapeHtml(sess.inputStr || "ε")}"</code> sau ${sess.stepCount} bước:</strong>
        <span class="status-pill ${sess.result ? "status-ok" : "status-err"}">${sess.result ? "✓ RETURN TRUE (CHẤP NHẬN)" : "✗ RETURN FALSE (TỪ CHỐI)"}</span>
      </div>
    `;
  } else {
    const nextInstr = sess.instructions[sess.pc];
    statusBanner = `
      <div class="callout callout-info">
        <strong>Đang chạy từng bước (Bước ${sess.stepCount}):</strong> Lệnh sắp thực thi: <code>${nextInstr ? escapeHtml(`[${nextInstr.labelContext}] ${nextInstr.raw}`) : "Hết chương trình"}</code>
      </div>
    `;
  }

  let html = `
    ${statusBanner}
    <h4>Băng Vô hạn Hiện tại (Ô có khung xanh ▲ là vị trí Đầu đọc/ghi)</h4>
    ${renderTapeVisualizer(sess.tape, sess.head)}
    <h4>Bảng Vết Thực thi Từng bước (Execution Trace)</h4>
    <div class="table-responsive" style="max-height:380px; overflow-y:auto;">
      <table class="data-table">
        <thead><tr><th>Bước</th><th>Băng trước lệnh (<code>[x]</code> = đầu đọc)</th><th>Lệnh thực thi</th><th>Diễn giải hành động</th></tr></thead>
        <tbody>
          ${sess.history.map((h) => `<tr><td>${h.step}</td><td><code>${escapeHtml(h.tapeSnap)}</code></td><td><code>${escapeHtml(h.cmd)}</code></td><td>${escapeHtml(h.action)}</td></tr>`).join("")}
        </tbody>
      </table>
    </div>
  `;
  out.innerHTML = html;
}

window.runTmFullTrace = function () {
  try {
    tmSession = createTmSession();
    const maxSteps = 400;
    while (!tmSession.halted && tmSession.stepCount < maxSteps) {
      executeOneTmStep(tmSession);
    }
    if (!tmSession.halted) {
      tmSession.history.push({
        step: tmSession.stepCount + 1,
        cmd: "TIMEOUT",
        tapeSnap: formatTapeSnapshot(tmSession.tape, tmSession.head),
        action: "⚠️ Dừng mô phỏng sau 400 bước (có thể máy đang lặp vô hạn!)."
      });
    }
    document.getElementById("btn-tm-step").disabled = true;
    renderTmSessionOutput(tmSession);
  } catch (err) {
    document.getElementById("tm-output").innerHTML = `<div class="callout callout-danger"><strong>⚠️ Lỗi chương trình Máy Turing:</strong> ${escapeHtml(err.message)}</div>`;
  }
};

window.initTmStepMode = function () {
  try {
    tmSession = createTmSession();
    document.getElementById("btn-tm-step").disabled = false;
    renderTmSessionOutput(tmSession);
  } catch (err) {
    document.getElementById("tm-output").innerHTML = `<div class="callout callout-danger"><strong>⚠️ Lỗi:</strong> ${escapeHtml(err.message)}</div>`;
  }
};

window.stepTmOnce = function () {
  if (!tmSession || tmSession.halted) return;
  try {
    executeOneTmStep(tmSession);
    if (tmSession.halted) {
      document.getElementById("btn-tm-step").disabled = true;
    }
    renderTmSessionOutput(tmSession);
  } catch (err) {
    document.getElementById("tm-output").innerHTML = `<div class="callout callout-danger"><strong>⚠️ Lỗi:</strong> ${escapeHtml(err.message)}</div>`;
  }
};
