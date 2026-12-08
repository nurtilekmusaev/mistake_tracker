const STORAGE_KEY = "mistake_tracker_items_v1";
// Шаги интервального повторения в днях при нажатии «Помню»
const INTERVALS = [1, 3, 7, 30];

let mistakes = loadMistakes();

// Элементы интерфейса
const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");
const form = document.getElementById("mistake-form");
const reviewList = document.getElementById("review-list");
const reviewBadge = document.getElementById("review-badge");
const statsSummary = document.getElementById("stats-summary");
const statsList = document.getElementById("stats-list");
const seedDemoBtn = document.getElementById("seed-demo-btn");

function getTodayStr() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function addDaysStr(days) {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  const target = new Date(now.getTime() - offset + days * 86400000);
  return target.toISOString().slice(0, 10);
}

function loadMistakes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveMistakes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(mistakes));
}

// Переключение вкладок
tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.tab;
    tabButtons.forEach((b) => b.classList.remove("active"));
    tabContents.forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${target}`).classList.add("active");

    if (target === "review") renderReview();
    if (target === "stats") renderStats();
  });
});

// Добавление новой ошибки: первый повтор через 1 день, step = 0
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const newMistake = {
    id: Date.now().toString(),
    subject: document.getElementById("subject").value.trim(),
    topic: document.getElementById("topic").value.trim(),
    task: document.getElementById("task").value.trim(),
    solution: document.getElementById("solution").value.trim(),
    reason: document.getElementById("reason").value.trim(),
    nextReview: addDaysStr(1),
    step: 0
  };

  mistakes.unshift(newMistake);
  saveMistakes();
  form.reset();
  updateBadge();

  alert("Ошибка сохранена! Первый повтор запланирован через 1 день.");
});

// Логика «Помню» / «Забыл»
function handleReviewAction(id, remembered) {
  const item = mistakes.find((m) => m.id === id);
  if (!item) return;

  if (remembered) {
    const nextStep = Math.min(item.step + 1, INTERVALS.length - 1);
    const days = INTERVALS[nextStep];
    item.step = nextStep;
    item.nextReview = addDaysStr(days);
  } else {
    item.step = 0;
    item.nextReview = addDaysStr(1);
  }

  saveMistakes();
  renderReview();
  updateBadge();
}

function getDueMistakes() {
  const today = getTodayStr();
  return mistakes.filter((m) => m.nextReview <= today);
}

function updateBadge() {
  reviewBadge.textContent = getDueMistakes().length;
}

function renderReview() {
  updateBadge();
  const due = getDueMistakes();

  if (due.length === 0) {
    reviewList.innerHTML = `
      <div class="empty-state">
        На сегодня ошибок для повторения нет. Отличная работа!
      </div>
    `;
    return;
  }

  reviewList.innerHTML = due
    .map(
      (item) => `
      <article class="mistake-card">
        <div class="mistake-meta">
          <span class="tag">${escapeHtml(item.subject)}</span>
          <span class="tag">${escapeHtml(item.topic)}</span>
          <span class="tag tag-reason">Причина: ${escapeHtml(item.reason)}</span>
        </div>
        <p class="mistake-task">${escapeHtml(item.task)}</p>
        <details>
          <summary class="btn btn-secondary btn-sm" style="display:inline-block;">
            Показать решение
          </summary>
          <div class="solution-box">${escapeHtml(item.solution)}</div>
        </details>
        <div class="card-actions" style="margin-top: 14px;">
          <button
            class="btn btn-success"
            onclick="handleReviewAction('${item.id}', true)"
          >
            Помню
          </button>
          <button
            class="btn btn-danger"
            onclick="handleReviewAction('${item.id}', false)"
          >
            Забыл
          </button>
        </div>
      </article>
    `
    )
    .join("");
}

function renderStats() {
  const total = mistakes.length;
  const dueCount = getDueMistakes().length;

  const topicCounts = {};
  for (const item of mistakes) {
    const key = `${item.subject} — ${item.topic}`;
    topicCounts[key] = (topicCounts[key] || 0) + 1;
  }

  const sortedTopics = Object.entries(topicCounts).sort((a, b) => b[1] - a[1]);

  statsSummary.innerHTML = `
    <div class="stat-box">
      <div class="stat-num">${total}</div>
      <div class="stat-label">Всего ошибок в базе</div>
    </div>
    <div class="stat-box">
      <div class="stat-num">${dueCount}</div>
      <div class="stat-label">К повторению сегодня</div>
    </div>
    <div class="stat-box">
      <div class="stat-num">${sortedTopics.length}</div>
      <div class="stat-label">Тем с ошибками</div>
    </div>
  `;

  if (sortedTopics.length === 0) {
    statsList.innerHTML = `
      <div class="empty-state">Пока нет данных для статистики.</div>
    `;
    return;
  }

  statsList.innerHTML = sortedTopics
    .map(
      ([topicName, count]) => `
      <div class="topic-row">
        <strong>${escapeHtml(topicName)}</strong>
        <span class="tag">${count} ${pluralizeError(count)}</span>
      </div>
    `
    )
    .join("");
}

function pluralizeError(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "ошибка";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "ошибки";
  return "ошибок";
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Кнопка для быстрого теста без ручного ввода
seedDemoBtn.addEventListener("click", () => {
  const today = getTodayStr();
  const demoItems = [
    {
      id: "demo-1",
      subject: "Физика",
      topic: "Молекулярная физика",
      task: "Найти давление газа при известной концентрации молекул и температуре.",
      solution: "p = nkT (перевел температуру не в Кельвины).",
      reason: "не перевел градусы в Кельвины и подставил не ту формулу",
      nextReview: today,
      step: 0
    },
    {
      id: "demo-2",
      subject: "Физика",
      topic: "Молекулярная физика",
      task: "Как изменится средняя кинетическая энергия при увеличении T в 2 раза?",
      solution: "E = 3/2 kT, значит вырастет в 2 раза.",
      reason: "поторопился и не посмотрел, что T — абсолютная температура",
      nextReview: today,
      step: 1
    },
    {
      id: "demo-3",
      subject: "Математика",
      topic: "Тригонометрия",
      task: "Найти значение sin(75°).",
      solution: "sin(45° + 30°) = (√6 + √2) / 4.",
      reason: "забыл формулу синуса суммы",
      nextReview: today,
      step: 0
    }
  ];

  mistakes = [...demoItems, ...mistakes];
  saveMistakes();
  renderReview();
});

// Первый запуск
renderReview();