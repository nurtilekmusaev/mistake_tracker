const STORAGE_KEY = "mistake_tracker_items_v1";
const THEME_KEY = "mistake_tracker_theme_v1";
const LANG_KEY = "mistake_tracker_lang_v1";
const INTERVALS = [1, 3, 7, 30];

const I18N = {
  ru: {
    subtitle: "Учимся на ошибках с интервальным повторением",
    tabReview: "Повторить сегодня",
    tabAdd: "Добавить ошибку",
    tabStats: "Статистика",
    reviewHeading: "Повторить сегодня",
    addHeading: "Добавить ошибку",
    statsHeading: "Статистика по темам",
    seedBtn: "Загрузить пример",
    subjectLabel: "Предмет",
    subjectPh: "Например: Физика, Математика, Английский...",
    topicLabel: "Тема",
    topicPh: "Например: Молекулярная физика",
    taskLabel: "Что за задача",
    taskPh: "Найти давление идеального газа при...",
    solutionLabel: "Правильный ответ или решение",
    solutionPh: "p = nkT, а я использовал другую формулу",
    reasonLabel: "Почему ошибся",
    reasonPh: "Напиши своими словами, в чём была ошибка",
    submitBtn: "Сохранить ошибку",
    savedAlert: "Ошибка сохранена! Первый повтор запланирован через 1 день.",
    emptyReview: "На сегодня ошибок для повторения нет. Отличная работа!",
    showSolution: "Показать решение",
    reasonPrefix: "Причина:",
    rememberBtn: "Помню",
    forgotBtn: "Забыл",
    statTotal: "Всего ошибок в базе",
    statDue: "К повторению сегодня",
    statTopics: "Тем с ошибками",
    emptyStats: "Пока нет данных для статистики.",
    langToggle: "EN",
    themeDark: "🌙 Тёмная",
    themeLight: "☀️ Светлая"
  },
  en: {
    subtitle: "Learn from mistakes with spaced repetition",
    tabReview: "Review today",
    tabAdd: "Add mistake",
    tabStats: "Statistics",
    reviewHeading: "Review today",
    addHeading: "Add a mistake",
    statsHeading: "Mistakes by topic",
    seedBtn: "Load sample",
    subjectLabel: "Subject",
    subjectPh: "e.g., Physics, Math, English...",
    topicLabel: "Topic",
    topicPh: "e.g., Molecular physics",
    taskLabel: "Problem / question",
    taskPh: "Find ideal gas pressure given...",
    solutionLabel: "Correct answer or solution",
    solutionPh: "p = nkT, whereas I used the wrong formula",
    reasonLabel: "Why did you make the mistake?",
    reasonPh: "Write in your own words what went wrong",
    submitBtn: "Save mistake",
    savedAlert: "Mistake saved! First review scheduled in 1 day.",
    emptyReview: "No mistakes due today. Great job!",
    showSolution: "Show solution",
    reasonPrefix: "Reason:",
    rememberBtn: "Remember",
    forgotBtn: "Forgot",
    statTotal: "Total mistakes",
    statDue: "Due today",
    statTopics: "Topics with mistakes",
    emptyStats: "No statistics data yet.",
    langToggle: "RU",
    themeDark: "🌙 Dark",
    themeLight: "☀️ Light"
  }
};

let mistakes = loadMistakes();
let currentLang = localStorage.getItem(LANG_KEY) === "en" ? "en" : "ru";
let isDark = localStorage.getItem(THEME_KEY) === "dark";

const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");
const form = document.getElementById("mistake-form");
const reviewList = document.getElementById("review-list");
const reviewBadge = document.getElementById("review-badge");
const statsSummary = document.getElementById("stats-summary");
const statsList = document.getElementById("stats-list");
const seedDemoBtn = document.getElementById("seed-demo-btn");
const langBtn = document.getElementById("lang-btn");
const themeBtn = document.getElementById("theme-btn");

function t(key) {
  return I18N[currentLang][key];
}

function createUniqueId(prefix = "item") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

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

function applyTheme() {
  document.body.classList.toggle("dark", isDark);
  themeBtn.textContent = isDark ? t("themeLight") : t("themeDark");
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
}

function applyLanguage() {
  document.documentElement.lang = currentLang;
  document.getElementById("app-subtitle").textContent = t("subtitle");
  document.getElementById("tab-review-label").textContent = t("tabReview");
  document.getElementById("tab-add-label").textContent = t("tabAdd");
  document.getElementById("tab-stats-label").textContent = t("tabStats");
  document.getElementById("review-heading").textContent = t("reviewHeading");
  document.getElementById("add-heading").textContent = t("addHeading");
  document.getElementById("stats-heading").textContent = t("statsHeading");
  seedDemoBtn.textContent = t("seedBtn");

  document.getElementById("label-subject").textContent = t("subjectLabel");
  document.getElementById("subject").placeholder = t("subjectPh");
  document.getElementById("label-topic").textContent = t("topicLabel");
  document.getElementById("topic").placeholder = t("topicPh");
  document.getElementById("label-task").textContent = t("taskLabel");
  document.getElementById("task").placeholder = t("taskPh");
  document.getElementById("label-solution").textContent = t("solutionLabel");
  document.getElementById("solution").placeholder = t("solutionPh");
  document.getElementById("label-reason").textContent = t("reasonLabel");
  document.getElementById("reason").placeholder = t("reasonPh");
  document.getElementById("submit-btn").textContent = t("submitBtn");

  langBtn.textContent = t("langToggle");
  themeBtn.textContent = isDark ? t("themeLight") : t("themeDark");
  localStorage.setItem(LANG_KEY, currentLang);

  renderReview();
  if (document.getElementById("tab-stats").classList.contains("active")) {
    renderStats();
  }
}

langBtn.addEventListener("click", () => {
  currentLang = currentLang === "ru" ? "en" : "ru";
  applyLanguage();
});

themeBtn.addEventListener("click", () => {
  isDark = !isDark;
  applyTheme();
});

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

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const newMistake = {
    id: createUniqueId("m"),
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

  alert(t("savedAlert"));
});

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
      <div class="empty-state">${escapeHtml(t("emptyReview"))}</div>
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
          <span class="tag tag-reason">${escapeHtml(t("reasonPrefix"))} ${escapeHtml(item.reason)}</span>
        </div>
        <p class="mistake-task">${escapeHtml(item.task)}</p>
        <details>
          <summary class="btn btn-secondary btn-sm" style="display:inline-block;">
            ${escapeHtml(t("showSolution"))}
          </summary>
          <div class="solution-box">${escapeHtml(item.solution)}</div>
        </details>
        <div class="card-actions" style="margin-top: 14px;">
          <button
            class="btn btn-success"
            onclick="handleReviewAction('${item.id}', true)"
          >
            ${escapeHtml(t("rememberBtn"))}
          </button>
          <button
            class="btn btn-danger"
            onclick="handleReviewAction('${item.id}', false)"
          >
            ${escapeHtml(t("forgotBtn"))}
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
      <div class="stat-label">${escapeHtml(t("statTotal"))}</div>
    </div>
    <div class="stat-box">
      <div class="stat-num">${dueCount}</div>
      <div class="stat-label">${escapeHtml(t("statDue"))}</div>
    </div>
    <div class="stat-box">
      <div class="stat-num">${sortedTopics.length}</div>
      <div class="stat-label">${escapeHtml(t("statTopics"))}</div>
    </div>
  `;

  if (sortedTopics.length === 0) {
    statsList.innerHTML = `
      <div class="empty-state">${escapeHtml(t("emptyStats"))}</div>
    `;
    return;
  }

  statsList.innerHTML = sortedTopics
    .map(
      ([topicName, count]) => `
      <div class="topic-row">
        <strong>${escapeHtml(topicName)}</strong>
        <span class="tag">${count}</span>
      </div>
    `
    )
    .join("");
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

seedDemoBtn.addEventListener("click", () => {
  const today = getTodayStr();
  const demoItems = [
    {
      id: createUniqueId("demo"),
      subject: "Physics",
      topic: "Molecular physics",
      task: "Find gas pressure given molecule concentration and temperature.",
      solution: "p = nkT (temperature must be converted to Kelvin).",
      reason: "forgot to convert Celsius to Kelvin",
      nextReview: today,
      step: 0
    },
    {
      id: createUniqueId("demo"),
      subject: "Physics",
      topic: "Molecular physics",
      task: "How does average kinetic energy change if T doubles?",
      solution: "E = 3/2 kT, so it doubles.",
      reason: "rushed through the condition",
      nextReview: today,
      step: 1
    },
    {
      id: createUniqueId("demo"),
      subject: "Math",
      topic: "Trigonometry",
      task: "Find sin(75°).",
      solution: "sin(45° + 30°) = (√6 + √2) / 4.",
      reason: "did not recall the sum formula",
      nextReview: today,
      step: 0
    }
  ];

  mistakes = [...demoItems, ...mistakes];
  saveMistakes();
  renderReview();
});

applyTheme();
applyLanguage();