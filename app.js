const YEAR = 2027;

const MONTHS = [
  { name: "Enero", file: "./fondo-01-enero.jpg", fallback: "#1b2c44" },
  { name: "Febrero", file: "./fondo-02-febrero.jpg", fallback: "#4a353b" },
  { name: "Marzo", file: "./fondo-03-marzo.jpg", fallback: "#254436" },
  { name: "Abril", file: "./fondo-04-abril.jpg", fallback: "#4a3a48" },
  { name: "Mayo", file: "./fondo-05-mayo.jpg", fallback: "#2e4b2b" },
  { name: "Junio", file: "./fondo-06-junio.jpg", fallback: "#3c2f59" },
  { name: "Julio", file: "./fondo-07-julio.jpg", fallback: "#184b63" },
  { name: "Agosto", file: "./fondo-08-agosto.jpg", fallback: "#614217" },
  { name: "Septiembre", file: "./fondo-09-septiembre.jpg", fallback: "#4a3a28" },
  { name: "Octubre", file: "./fondo-10-octubre.jpg", fallback: "#5c2b1a" },
  { name: "Noviembre", file: "./fondo-11-noviembre.jpg", fallback: "#3b2e26" },
  { name: "Diciembre", file: "./fondo-12-diciembre.jpg", fallback: "#16243b" }
];

const STORAGE_KEY = "almanaque_roque_2027_notes";

const bgLayer = document.getElementById("bgLayer");
const monthTitle = document.getElementById("monthTitle");
const daysGrid = document.getElementById("daysGrid");
const monthSelect = document.getElementById("monthSelect");
const prevMonthBtn = document.getElementById("prevMonthBtn");
const nextMonthBtn = document.getElementById("nextMonthBtn");
const todayBtn = document.getElementById("todayBtn");

const noteDialog = document.getElementById("noteDialog");
const noteDateLabel = document.getElementById("noteDateLabel");
const noteInput = document.getElementById("noteInput");
const saveNoteBtn = document.getElementById("saveNoteBtn");
const clearNoteBtn = document.getElementById("clearNoteBtn");

let currentMonth = 0;
let selectedDateKey = null;

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveNotes(notes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function applyBackground(monthIndex) {
  const m = MONTHS[monthIndex];
  const probe = new Image();
  probe.onload = () => {
    bgLayer.style.backgroundImage = `url("${m.file}")`;
  };
  probe.onerror = () => {
    bgLayer.style.backgroundImage = "none";
    bgLayer.style.backgroundColor = m.fallback;
  };
  probe.src = m.file;
}

function renderMonth(monthIndex) {
  currentMonth = ((monthIndex % 12) + 12) % 12;
  const meta = MONTHS[currentMonth];
  monthTitle.textContent = meta.name;
  monthSelect.value = String(currentMonth);
  applyBackground(currentMonth);

  const firstDay = new Date(YEAR, currentMonth, 1).getDay();
  const totalDays = new Date(YEAR, currentMonth + 1, 0).getDate();
  const notes = loadNotes();

  const now = new Date();
  const isCurrentYear = now.getFullYear() === YEAR;
  const todayMonth = now.getMonth();
  const todayDate = now.getDate();

  daysGrid.innerHTML = "";

  for (let i = 0; i < firstDay; i += 1) {
    const empty = document.createElement("div");
    empty.className = "day-btn empty";
    empty.setAttribute("aria-hidden", "true");
    daysGrid.appendChild(empty);
  }

  for (let day = 1; day <= totalDays; day += 1) {
    const weekday = new Date(YEAR, currentMonth, day).getDay();
    const key = `${YEAR}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day-btn";
    btn.textContent = String(day);

    if (weekday === 0) btn.classList.add("sunday");
    if (isCurrentYear && currentMonth === todayMonth && day === todayDate) {
      btn.classList.add("today");
    }
    if (notes[key]) btn.classList.add("has-note");

    btn.addEventListener("click", () => openNoteDialog(key, day, meta.name));
    daysGrid.appendChild(btn);
  }
}

function openNoteDialog(key, day, monthName) {
  selectedDateKey = key;
  const notes = loadNotes();
  noteDateLabel.textContent = `${day} de ${monthName} de ${YEAR}`;
  noteInput.value = notes[key] || "";
  if (typeof noteDialog.showModal === "function") {
    noteDialog.showModal();
  }
}

saveNoteBtn.addEventListener("click", () => {
  if (!selectedDateKey) return;
  const notes = loadNotes();
  const value = noteInput.value.trim();
  if (value) {
    notes[selectedDateKey] = value;
  } else {
    delete notes[selectedDateKey];
  }
  saveNotes(notes);
  renderMonth(currentMonth);
});

clearNoteBtn.addEventListener("click", () => {
  noteInput.value = "";
});

prevMonthBtn.addEventListener("click", () => renderMonth(currentMonth - 1));
nextMonthBtn.addEventListener("click", () => renderMonth(currentMonth + 1));
monthSelect.addEventListener("change", (e) => renderMonth(Number(e.target.value)));

todayBtn.addEventListener("click", () => {
  const now = new Date();
  renderMonth(now.getFullYear() === YEAR ? now.getMonth() : 0);
});

MONTHS.forEach((m, idx) => {
  const opt = document.createElement("option");
  opt.value = String(idx);
  opt.textContent = m.name;
  monthSelect.appendChild(opt);
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  });
}

const initialNow = new Date();
renderMonth(initialNow.getFullYear() === YEAR ? initialNow.getMonth() : 0);
