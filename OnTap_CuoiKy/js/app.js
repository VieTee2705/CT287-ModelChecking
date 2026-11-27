// ============================================================================
// ĐIỀU HƯỚNG, TÌM KIẾM, LUYỆN ĐỀ TỰ LUẬN & TRẮC NGHIỆM (CT287 APP CONTROLLER)
// ============================================================================

const STORAGE_KEY_MASTERED = "ct287_mastered_exercises_v1";
const STORAGE_KEY_DRAFTS = "ct287_exercise_drafts_v1";
const STORAGE_KEY_THEME = "ct287_theme_v1";

let masteredSet = new Set();
let exerciseDrafts = {};
let currentTheoryTopic = "t1";
let currentSolverId = "s1";
let quizAnswered = {}; // idx -> chosenOption

function loadStorage() {
  try {
    const rawM = localStorage.getItem(STORAGE_KEY_MASTERED);
    if (rawM) masteredSet = new Set(JSON.parse(rawM));
    const rawD = localStorage.getItem(STORAGE_KEY_DRAFTS);
    if (rawD) exerciseDrafts = JSON.parse(rawD);
    const theme = localStorage.getItem(STORAGE_KEY_THEME);
    if (theme === "dark") document.body.classList.add("dark-mode");
  } catch (e) {
    // Ignore storage errors on restricted file:// environments
  }
}

function saveMastered() {
  try {
    localStorage.setItem(STORAGE_KEY_MASTERED, JSON.stringify(Array.from(masteredSet)));
  } catch (e) {}
  updateProgressUI();
}

function saveDraft(exId, text) {
  exerciseDrafts[exId] = text;
  try {
    localStorage.setItem(STORAGE_KEY_DRAFTS, JSON.stringify(exerciseDrafts));
  } catch (e) {}
}

function updateProgressUI() {
  const total = (window.CT287_EXERCISES || []).length;
  const done = masteredSet.size;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  document.getElementById("progress-percent").textContent = `${pct}%`;
  document.getElementById("progress-bar-fill").style.width = `${pct}%`;
  document.getElementById("progress-meta").textContent = `${done} / ${total} bài tập đã nắm vững`;
}

// View Navigation
window.switchView = function (viewName) {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });
  document.querySelectorAll(".view-section").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `view-${viewName}`);
  });
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.jumpToTopic = function (topicId, targetView = "theory") {
  if (targetView === "theory") {
    switchView("theory");
    selectTheoryTopic(topicId);
  } else if (targetView === "solvers") {
    const domain = window.CT287_OVERVIEW_DOMAINS.find((d) => d.id === topicId);
    switchView("solvers");
    if (domain) selectSolverTab(domain.solverId);
  } else if (targetView === "exercises") {
    switchView("exercises");
    document.getElementById("exercise-topic-filter").value = topicId;
    renderExercises();
  }
};

window.selectTheoryTopic = function (topicId) {
  currentTheoryTopic = topicId;
  document.querySelectorAll("#theory-subtabs .subtab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.topic === topicId);
  });
  renderTheoryTopic(topicId);
};

window.selectSolverTab = function (solverId) {
  currentSolverId = solverId;
  document.querySelectorAll("#solver-subtabs .subtab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.solver === solverId);
  });
  document.querySelectorAll(".solver-pane").forEach((pane) => {
    pane.classList.toggle("active", pane.id === `solver-${solverId}`);
  });
};

// Render Overview & Cheat Sheet
function renderOverview() {
  const grid = document.getElementById("overview-domain-cards");
  grid.innerHTML = (window.CT287_OVERVIEW_DOMAINS || [])
    .map(
      (d) => `
      <div class="domain-card">
        <div class="domain-card-top">
          <div class="domain-num">${d.num} • ${d.slides}</div>
          <h4>${d.title}</h4>
          <p>${d.desc}</p>
        </div>
        <div class="domain-card-actions">
          <button class="btn-secondary btn-sm" onclick="jumpToTopic('${d.id}', 'theory')">📚 Lý thuyết</button>
          <button class="btn-secondary btn-sm" onclick="jumpToTopic('${d.id}', 'solvers')">⚡ Máy giải</button>
          <button class="btn-secondary btn-sm" onclick="jumpToTopic('${d.id}', 'exercises')">✍️ Bài tập</button>
        </div>
      </div>
    `
    )
    .join("");

  const cheatGrid = document.getElementById("cheatsheet-grid");
  cheatGrid.innerHTML = (window.CT287_CHEATSHEET || [])
    .map(
      (c) => `
      <div class="cheat-box">
        <h4>${c.title}</h4>
        <ul>
          ${c.items.map((it) => `<li>${it}</li>`).join("")}
        </ul>
      </div>
    `
    )
    .join("");
}

// Render Theory Content
function renderTheoryTopic(topicId) {
  const data = window.CT287_THEORY[topicId];
  const container = document.getElementById("theory-content-container");
  if (!data) return;

  let html = `
    <div class="theory-topic-header">
      <div>
        <h3>${data.title}</h3>
        <span class="sub-badge">Nguồn slide: ${data.source}</span>
      </div>
      <div class="btn-group-row">
        <button class="btn-primary btn-sm" onclick="jumpToTopic('${topicId}', 'solvers')">⚡ Mở Máy Giải Chuyên đề này</button>
        <button class="btn-secondary btn-sm" onclick="jumpToTopic('${topicId}', 'exercises')">✍️ Luyện Bài tập Tự luận</button>
      </div>
    </div>
  `;

  for (const sec of data.sections) {
    html += `
      <div class="theory-section-card">
        <h3>${sec.heading}</h3>
        <div>${sec.html}</div>
      </div>
    `;
  }

  container.innerHTML = html;
}

// Render Essay Exercises
window.renderExercises = function () {
  const topicFilter = document.getElementById("exercise-topic-filter").value;
  const statusFilter = document.getElementById("exercise-status-filter").value;
  const listEl = document.getElementById("exercises-list");

  const filtered = (window.CT287_EXERCISES || []).filter((ex) => {
    if (topicFilter !== "all" && ex.topic !== topicFilter) return false;
    const isM = masteredSet.has(ex.id);
    if (statusFilter === "mastered" && !isM) return false;
    if (statusFilter === "unmastered" && isM) return false;
    return true;
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="card"><p>Không có bài tập nào khớp bộ lọc hiện tại.</p></div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((ex, idx) => {
      const isM = masteredSet.has(ex.id);
      const draft = exerciseDrafts[ex.id] || "";
      return `
        <div class="exercise-card ${isM ? "mastered" : ""}" id="card-${ex.id}">
          <div class="exercise-top">
            <div>
              <div class="exercise-meta">
                <span class="step-badge">${ex.topicLabel}</span>
                <span class="sub-badge">${ex.source}</span>
                ${isM ? '<span class="status-pill status-ok">✓ Đã nắm vững</span>' : ""}
              </div>
              <h3 style="margin-top:6px; font-size:1.05rem;">Bài ${idx + 1}: ${ex.title}</h3>
            </div>
            <button class="btn-secondary btn-sm" onclick="toggleMastered('${ex.id}')">
              ${isM ? "Bỏ đánh dấu" : "✓ Đánh dấu đã nắm vững"}
            </button>
          </div>

          <div class="exercise-question">${ex.question}</div>

          <div class="exercise-workspace">
            <textarea rows="3" placeholder="Tự gõ dàn ý hoặc nháp lời giải tự luận của bạn tại đây (tự động lưu)..." oninput="onDraftInput('${ex.id}', this.value)">${escapeHtml(draft)}</textarea>
          </div>

          <div class="exercise-actions">
            <button class="btn-secondary btn-sm" onclick="toggleReveal('hint-${ex.id}')">💡 Xem Gợi ý hướng giải</button>
            <button class="btn-primary btn-sm" onclick="toggleReveal('sol-${ex.id}')">📖 Xem Lời giải Tự luận Chuẩn</button>
            <button class="btn-secondary btn-sm" onclick="jumpToTopic('${ex.topic}', 'solvers')">⚡ Kiểm tra bằng Máy Giải</button>
          </div>

          <div class="exercise-reveal-box" id="hint-${ex.id}">
            <strong>💡 Gợi ý hướng giải:</strong> ${ex.hint}
          </div>

          <div class="exercise-reveal-box" id="sol-${ex.id}">
            ${ex.solution}
          </div>
        </div>
      `;
    })
    .join("");
};

window.onDraftInput = function (exId, val) {
  saveDraft(exId, val);
};

window.toggleReveal = function (boxId) {
  const el = document.getElementById(boxId);
  if (el) el.classList.toggle("show");
};

window.toggleMastered = function (exId) {
  if (masteredSet.has(exId)) masteredSet.delete(exId);
  else masteredSet.add(exId);
  saveMastered();
  renderExercises();
};

// Render Interactive Quiz
window.renderQuiz = function () {
  const container = document.getElementById("quiz-container");
  const questions = window.CT287_QUIZ || [];

  let correctCount = 0;
  Object.keys(quizAnswered).forEach((k) => {
    const qIdx = Number(k);
    if (quizAnswered[qIdx] === questions[qIdx].answer) correctCount++;
  });
  document.getElementById("quiz-score-badge").textContent = `Điểm: ${correctCount} / ${questions.length}`;

  container.innerHTML = questions
    .map((item, qIdx) => {
      const answered = quizAnswered[qIdx] !== undefined;
      const chosen = quizAnswered[qIdx];
      return `
        <div class="quiz-card">
          <h4>${item.q}</h4>
          <div class="quiz-options">
            ${item.options
              .map((opt, oIdx) => {
                let cls = "quiz-opt-btn";
                if (answered) {
                  if (oIdx === item.answer) cls += " correct";
                  else if (oIdx === chosen) cls += " wrong";
                }
                return `
                  <button class="${cls}" ${answered ? "disabled" : ""} onclick="answerQuiz(${qIdx}, ${oIdx})">
                    <strong>${String.fromCharCode(65 + oIdx)}.</strong> ${escapeHtml(opt)}
                  </button>
                `;
              })
              .join("")}
          </div>
          <div class="quiz-explanation ${answered ? "show" : ""}">
            <strong>Giải thích:</strong> ${escapeHtml(item.explain)}
          </div>
        </div>
      `;
    })
    .join("");
};

window.answerQuiz = function (qIdx, oIdx) {
  quizAnswered[qIdx] = oIdx;
  renderQuiz();
};

window.resetQuiz = function () {
  quizAnswered = {};
  renderQuiz();
};

// Global Search
function setupGlobalSearch() {
  const input = document.getElementById("global-search");
  const clearBtn = document.getElementById("search-clear");
  const panel = document.getElementById("search-results-panel");
  const list = document.getElementById("search-results-list");
  const title = document.getElementById("search-results-title");

  const closeSearch = () => {
    panel.style.display = "none";
    clearBtn.style.display = "none";
  };

  document.getElementById("close-search-btn").addEventListener("click", closeSearch);
  clearBtn.addEventListener("click", () => {
    input.value = "";
    closeSearch();
  });

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    if (!q) {
      closeSearch();
      return;
    }
    clearBtn.style.display = "block";
    panel.style.display = "block";

    const matches = [];

    // Search theory sections
    Object.keys(window.CT287_THEORY || {}).forEach((tKey) => {
      const topic = window.CT287_THEORY[tKey];
      topic.sections.forEach((sec) => {
        const plain = sec.html.replace(/<[^>]+>/g, " ");
        if (sec.heading.toLowerCase().includes(q) || plain.toLowerCase().includes(q)) {
          matches.push({
            type: "Lý thuyết",
            title: `${sec.heading} (${topic.title})`,
            snippet: plain.trim().slice(0, 160) + "...",
            action: () => {
              closeSearch();
              jumpToTopic(tKey, "theory");
            }
          });
        }
      });
    });

    // Search exercises
    (window.CT287_EXERCISES || []).forEach((ex) => {
      const plainQ = ex.question.replace(/<[^>]+>/g, " ");
      const plainS = ex.solution.replace(/<[^>]+>/g, " ");
      if (
        ex.title.toLowerCase().includes(q) ||
        plainQ.toLowerCase().includes(q) ||
        plainS.toLowerCase().includes(q)
      ) {
        matches.push({
          type: "Bài tập tự luận",
          title: `${ex.title} [${ex.topicLabel}]`,
          snippet: plainQ.trim().slice(0, 160) + "...",
          action: () => {
            closeSearch();
            jumpToTopic(ex.topic, "exercises");
          }
        });
      }
    });

    title.textContent = `Kết quả tìm kiếm cho "${input.value.trim()}" (${matches.length} kết quả)`;
    if (matches.length === 0) {
      list.innerHTML = `<p>Không tìm thấy mục nào khớp từ khóa.</p>`;
      return;
    }

    list.innerHTML = matches
      .map(
        (m, idx) => `
        <div class="search-result-item" data-match-idx="${idx}">
          <div><span class="step-badge">${m.type}</span> <strong>${escapeHtml(m.title)}</strong></div>
          <div style="font-size:0.82rem; color:var(--text-muted); margin-top:4px;">${escapeHtml(m.snippet)}</div>
        </div>
      `
      )
      .join("");

    list.querySelectorAll(".search-result-item").forEach((el) => {
      el.addEventListener("click", () => {
        const idx = Number(el.dataset.matchIdx);
        if (matches[idx]) matches[idx].action();
      });
    });
  });
}

// Initialization
document.addEventListener("DOMContentLoaded", () => {
  loadStorage();
  updateProgressUI();
  renderOverview();
  renderTheoryTopic("t1");
  renderExercises();
  renderQuiz();
  setupGlobalSearch();

  // Main sidebar navigation buttons
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  // Quick topic pills in sidebar
  document.querySelectorAll(".topic-pill").forEach((pill) => {
    pill.addEventListener("click", () => jumpToTopic(pill.dataset.topicJump, "theory"));
  });

  // Theory subtabs
  document.querySelectorAll("#theory-subtabs .subtab-btn").forEach((btn) => {
    btn.addEventListener("click", () => selectTheoryTopic(btn.dataset.topic));
  });

  // Solver subtabs
  document.querySelectorAll("#solver-subtabs .subtab-btn").forEach((btn) => {
    btn.addEventListener("click", () => selectSolverTab(btn.dataset.solver));
  });

  // Mobile sidebar menu button
  document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
  });

  // Theme toggle
  document.getElementById("btn-toggle-theme").addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    try {
      localStorage.setItem(
        STORAGE_KEY_THEME,
        document.body.classList.contains("dark-mode") ? "dark" : "light"
      );
    } catch (e) {}
  });

  // Reset progress
  document.getElementById("btn-reset-progress").addEventListener("click", () => {
    masteredSet.clear();
    saveMastered();
    renderExercises();
  });

  // Initialize all 5 solvers with default examples so output is immediately ready
  runRelationSolver();
  runAutomataSolver();
  runLL1Solver();
  runExpressionTreeSolver();
  runTmFullTrace();
});
