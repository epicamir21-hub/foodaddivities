const $ = id => document.getElementById(id);

const NOT_FOUND = [
  "Такой добавки в базе нет. Попробуйте E-номер (например E211) или название.",
  "Ничего не найдено. Введите E-номер (E200–E999) или название добавки.",
  "Запись не найдена. Попробуйте формат E330 или «лимонная кислота».",
  "Добавки с таким названием нет в базе. Уточните запрос.",
  "Не удалось найти добавку. Введите E-номер или ключевое слово из названия."
];

function randomMsg(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function normalizeE(input) {
  const m = String(input || "").match(/e\s*-?\s*(\d{3,4})/i);
  return m ? `E${m[1]}` : null;
}

function riskBadge(risk) {
  if (risk === "low")    return `<span class="badge badge-low">Низкий риск</span>`;
  if (risk === "medium") return `<span class="badge badge-med">Средний риск</span>`;
  if (risk === "high")   return `<span class="badge badge-high">Высокий риск</span>`;
  return "";
}

function findAdditive(input) {
  const raw = String(input || "").trim();
  const e   = normalizeE(raw);
  const n   = normalize(raw);

  if (e) {
    const hit = ADDITIVES.find(a => a.e.toUpperCase() === e.toUpperCase());
    if (hit) return hit;
  }

  if (n.length >= 2) {
    const exact = ADDITIVES.find(a =>
      a.names?.some(name => normalize(name) === n) ||
      normalize(a.title).includes(n)
    );
    if (exact) return exact;

    const partial = ADDITIVES.find(a =>
      a.names?.some(name => normalize(name).includes(n)) ||
      normalize(a.title).includes(n)
    );
    if (partial) return partial;
  }

  return null;
}

function showCard(a) {
  $("title").textContent = a.title;

  const catBadge = a.category ? `<span class="badge badge-cat">${a.category}</span>` : "";
  $("meta").innerHTML = catBadge + riskBadge(a.risk);

  $("ch").textContent = a.characteristics || "";
  $("or").textContent = a.origin || "";
  $("dn").textContent = a.danger || "";

  const card = $("card");
  card.classList.add("hidden");
  card.classList.remove("show");

  requestAnimationFrame(() => {
    card.classList.remove("hidden");
    requestAnimationFrame(() => card.classList.add("show"));
  });

  $("status").textContent = "";
}

function showNotFound() {
  $("card").classList.add("hidden");
  $("card").classList.remove("show");
  $("status").textContent = randomMsg(NOT_FOUND);
}

function ask() {
  const query = $("q").value.trim();
  if (!query) return;
  const a = findAdditive(query);
  if (a) showCard(a);
  else showNotFound();
}

function renderChips() {
  const wrap = $("chips");
  wrap.innerHTML = "";
  ADDITIVES.slice(0, 22).forEach(a => {
    const chip = document.createElement("button");
    chip.className = "chip";
    chip.textContent = a.e;
    chip.title = a.title;
    chip.addEventListener("click", () => {
      $("q").value = a.e;
      ask();
    });
    wrap.appendChild(chip);
  });
}

function renderStats() {
  const st = $("stat-total");
  if (!st) return;
  const all = ADDITIVES.length;
  const low    = ADDITIVES.filter(a => a.risk === "low").length;
  const medium = ADDITIVES.filter(a => a.risk === "medium").length;
  const high   = ADDITIVES.filter(a => a.risk === "high").length;
  const nums = document.querySelectorAll(".stat-num");
  if (nums[0]) nums[0].textContent = all;
  if (nums[1]) nums[1].textContent = low;
  if (nums[2]) nums[2].textContent = medium;
  if (nums[3]) nums[3].textContent = high;
}

document.querySelectorAll("a[href]").forEach(link => {
  const href = link.getAttribute("href");
  if (!href || href.startsWith("#") || href.startsWith("http")) return;
  link.addEventListener("click", e => {
    e.preventDefault();
    document.body.classList.add("fade-out");
    setTimeout(() => { window.location.href = href; }, 260);
  });
});

$("btn").addEventListener("click", ask);
$("q").addEventListener("keydown", e => { if (e.key === "Enter") ask(); });

renderChips();
renderStats();
