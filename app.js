const DEVELOPER = {
  name: "Asefa Derebe",
  id: "00890/17"
};

const KEYS = {
  prefs: "ethio_cal_jump_00890_17_prefs_v7",
  notes: "ethio_cal_jump_00890_17_notes_v7"
};

const MONTHS_I18N = {
  am: [
    "መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ", "ጥር", "የካቲት",
    "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜን"
  ],
  en: [
    "Meskerem", "Tikimt", "Hidar", "Tahsas", "Tir", "Yekatit",
    "Megabit", "Miyazya", "Ginbot", "Sene", "Hamle", "Nehase", "Pagume"
  ]
};

const WEEKDAYS_I18N = {
  am: ["ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "ዓርብ", "ቅዳሜ", "እሑድ"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
};

function toGeezNumeral(num) {
  const n = Math.floor(Number(num));
  if (!Number.isFinite(n) || n <= 0) return String(num);

  const ones = ["", "፩", "፪", "፫", "፬", "፭", "፮", "፯", "፰", "፱"];
  const tens = ["", "፲", "፳", "፴", "፵", "፶", "፷", "፸", "፰", "፺"];

  if (n < 10) return ones[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const o = n % 10;
    return `${tens[t]}${ones[o]}`;
  }

  let out = "";
  let rem = n;
  const hundred = "፻";
  const thousand = "፼";

  const tenThousands = Math.floor(rem / 10000);
  if (tenThousands > 0) {
    out += (tenThousands > 1 ? toGeezNumeral(tenThousands) : "") + thousand;
    rem %= 10000;
  }

  const hundreds = Math.floor(rem / 100);
  if (hundreds > 0) {
    out += (hundreds > 1 ? toGeezNumeral(hundreds) : "") + hundred;
    rem %= 100;
  }

  if (rem > 0) {
    out += toGeezNumeral(rem);
  }
  return out;
}

function fmtNum(val) {
  return prefs.numerals === "geez" ? toGeezNumeral(val) : String(val);
}

function isEthLeap(ecYear) {
  return (ecYear + 1) % 4 === 0;
}

function getEthMonthDays(ecYear, mIdx) {
  if (mIdx < 12) return 30;
  return isEthLeap(ecYear) ? 6 : 5;
}

function gregorianToJDN(gy, gm, gd) {
  const a = Math.floor((14 - gm) / 12);
  const y = gy + 4800 - a;
  const m = gm + 12 * a - 3;
  return (
    gd +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

function jdnToGregorian(jdn) {
  const f = jdn + 1401 + Math.floor((Math.floor((4 * jdn + 274277) / 146097) * 3) / 4) - 38;
  const e = 4 * f + 3;
  const g = Math.floor((e % 1461) / 4);
  const h = 5 * g + 2;
  const day = Math.floor((h % 153) / 5) + 1;
  const month = ((Math.floor(h / 153) + 2) % 12) + 1;
  const year = Math.floor(e / 1461) - 4716 + Math.floor((14 - month) / 12);
  return { year, month, day };
}

function ethiopianToJDN(ecYear, ecMonth1, ecDay) {
  const EPOCH = 1723856;
  return (
    EPOCH +
    365 * (ecYear - 1) +
    Math.floor(ecYear / 4) +
    30 * (ecMonth1 - 1) +
    (ecDay - 1)
  );
}

function jdnToEthiopian(jdn) {
  const EPOCH = 1723856;
  const r = (jdn - EPOCH) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  const year =
    4 * Math.floor((jdn - EPOCH) / 1461) +
    Math.floor(r / 365) -
    Math.floor(r / 1460);
  const month = Math.floor(n / 30);
  const day = (n % 30) + 1;
  return { year, month, day };
}

function hijriToJDN(hy, hm, hd) {
  return (
    Math.floor((11 * hy + 3) / 30) +
    354 * hy +
    30 * hm -
    Math.floor((hm - 1) / 2) +
    hd +
    1948440 -
    385
  );
}

function jdnToHijri(jdn) {
  let l = jdn - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { year, month, day };
}

function getWeekdayMon0(ecYear, mIdx, day) {
  const jdn = ethiopianToJDN(ecYear, mIdx + 1, day);
  return ((jdn % 7) + 7) % 7;
}

function getBahireHasab(ecYear) {
  const ameteAlem = 5500 + ecYear;
  const abaqte = (19 * (ameteAlem % 19)) % 30;
  const metqi = (abaqte + 19) % 30;
  const metqiMonth = metqi > 14 ? "መስከረም" : "ጥቅምት";

  const metqiJDN =
    metqiMonth === "መስከረም"
      ? ethiopianToJDN(ecYear, 1, metqi === 0 ? 30 : metqi)
      : ethiopianToJDN(ecYear, 2, metqi === 0 ? 30 : metqi);

  const weekdaySun0 = (metqiJDN + 1) % 7;
  const daysToSunday = (7 - weekdaySun0) % 7;
  const mebajaHamerJDN = metqiJDN + daysToSunday;
  const mebajaHamerEC = jdnToEthiopian(mebajaHamerJDN);

  const neneweJDN = mebajaHamerJDN + 69;
  const abiyTsomeJDN = neneweJDN + 14;
  const debereZeitJDN = neneweJDN + 41;
  const hosaenaJDN = neneweJDN + 62;
  const siqletJDN = neneweJDN + 67;
  const fasikaJDN = neneweJDN + 69;
  const ergetJDN = neneweJDN + 108;
  const peraclitosJDN = neneweJDN + 118;

  const fmt = (jdn) => {
    const d = jdnToEthiopian(jdn);
    return `${MONTHS_I18N.am[d.month]} ${fmtNum(d.day)}, ${fmtNum(d.year)}`;
  };

  return {
    ameteAlem: fmtNum(ameteAlem),
    abaqte: fmtNum(abaqte),
    metqi: `${metqiMonth} ${fmtNum(metqi)}`,
    mebajaHamer: `${MONTHS_I18N.am[mebajaHamerEC.month]} ${fmtNum(mebajaHamerEC.day)}`,
    nenewe: fmt(neneweJDN),
    abiyTsome: fmt(abiyTsomeJDN),
    debereZeit: fmt(debereZeitJDN),
    hosaena: fmt(hosaenaJDN),
    siqlet: fmt(siqletJDN),
    fasika: fmt(fasikaJDN),
    erget: fmt(ergetJDN),
    peraclitos: fmt(peraclitosJDN)
  };
}

function getMajorHolidays(ecYear, hijriOffset = 0) {
  const list = [];

  const pushEc = (mIdx, day, amTitle, enTitle, type) => {
    const jdn = ethiopianToJDN(ecYear, mIdx + 1, day);
    const ec = jdnToEthiopian(jdn);
    list.push({
      key: `${ec.year}-${ec.month + 1}-${ec.day}`,
      year: ec.year,
      month: ec.month,
      day: ec.day,
      amDate: `${MONTHS_I18N.am[ec.month]} ${fmtNum(ec.day)}, ${fmtNum(ec.year)} ዓ.ም`,
      enDate: `${MONTHS_I18N.en[ec.month]} ${fmtNum(ec.day)}, ${fmtNum(ec.year)} E.C.`,
      amTitle,
      enTitle,
      type
    });
  };

  const pushJdn = (jdn, amTitle, enTitle, type) => {
    const ec = jdnToEthiopian(jdn);
    list.push({
      key: `${ec.year}-${ec.month + 1}-${ec.day}`,
      year: ec.year,
      month: ec.month,
      day: ec.day,
      amDate: `${MONTHS_I18N.am[ec.month]} ${fmtNum(ec.day)}, ${fmtNum(ec.year)} ዓ.ም`,
      enDate: `${MONTHS_I18N.en[ec.month]} ${fmtNum(ec.day)}, ${fmtNum(ec.year)} E.C.`,
      amTitle,
      enTitle,
      type
    });
  };

  pushEc(0, 1, "እንቁጣጣሽ (የኢትዮጵያ አዲስ ዓመት)", "Enkutatash (New Year)", "National");
  pushEc(0, 17, "መስቀል", "Meskel", "Christian");
  pushEc(3, 29, "ገና (ልደት)", "Genna (Christmas)", "Christian");
  pushEc(4, 11, "ጥምቀት", "Timkat (Epiphany)", "Christian");
  pushEc(5, 23, "የዓድዋ ድል በዓል", "Adwa Victory Day", "National");
  pushEc(8, 20, "የሰራተኞች ቀን", "Labour Day", "National");
  pushEc(8, 27, "የአርበኞች ቀን", "Patriots' Victory Day", "National");
  pushEc(9, 20, "ደርግ የወደቀበት ቀን", "Downfall of Derg", "National");

  const ameteAlem = 5500 + ecYear;
  const abaqte = (19 * (ameteAlem % 19)) % 30;
  const metqi = (abaqte + 19) % 30;
  const metqiJDN =
    metqi > 14
      ? ethiopianToJDN(ecYear, 1, metqi)
      : ethiopianToJDN(ecYear, 2, metqi === 0 ? 30 : metqi);
  const sundayShift = (7 - ((metqiJDN + 1) % 7)) % 7;
  const neneweJDN = metqiJDN + sundayShift + 69;

  pushJdn(neneweJDN, "ጾመ ነነዌ", "Fast of Nineveh", "Christian");
  pushJdn(neneweJDN + 14, "ዓቢይ ጾም መጀመሪያ", "Great Lent Begins", "Christian");
  pushJdn(neneweJDN + 41, "ደብረ ዘይት", "Debre Zeit", "Christian");
  pushJdn(neneweJDN + 62, "ሆሳዕና", "Hosanna", "Christian");
  pushJdn(neneweJDN + 67, "ስቅለት", "Good Friday", "Christian");
  pushJdn(neneweJDN + 69, "ፋሲካ (ትንሣኤ)", "Fasika (Easter)", "Christian");
  pushJdn(neneweJDN + 108, "ዕርገት", "Ascension", "Christian");
  pushJdn(neneweJDN + 118, "ጰራቅሊጦስ", "Pentecost", "Christian");

  const startJDN = ethiopianToJDN(ecYear, 1, 1);
  const endJDN = ethiopianToJDN(ecYear, 12, 30);
  const hStart = jdnToHijri(startJDN);
  const hEnd = jdnToHijri(endJDN);

  for (let hy = hStart.year; hy <= hEnd.year; hy++) {
    const islamicFeasts = [
      { m: 3, d: 12, am: "መውሊድ", en: "Mawlid al-Nabi" },
      { m: 10, d: 1, am: "ኢድ አል-ፈጥር", en: "Eid al-Fitr" },
      { m: 12, d: 10, am: "ኢድ አል-አድሃ (አረፋ)", en: "Eid al-Adha" }
    ];
    islamicFeasts.forEach((f) => {
      const hJdn = hijriToJDN(hy, f.m, f.d) + Number(hijriOffset || 0);
      if (hJdn >= startJDN && hJdn <= endJDN) {
        pushJdn(hJdn, f.am, f.en, "Muslim");
      }
    });
  }

  return list;
}

const nowInit = new Date();
const todayJDN = gregorianToJDN(
  nowInit.getFullYear(),
  nowInit.getMonth() + 1,
  nowInit.getDate()
);
const todayEC = jdnToEthiopian(todayJDN);

function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(KEYS.prefs));
    if (p) {
      if (p.lang !== "am" && p.lang !== "en") p.lang = "am";
      if (p.numerals !== "geez" && p.numerals !== "arabic") p.numerals = "geez";
      return p;
    }
  } catch {}
  return {
    activeView: "calendar",
    lang: "am",
    numerals: "geez",
    clockMode: "eth12",
    hijriOffset: 0,
    dark: false,
    promptOnEntry: true,
    year: todayEC.year,
    month: todayEC.month,
    selectedDay: todayEC.day,
    ageMode: "ec",
    holidayFilter: "ALL"
  };
}

function savePrefs() {
  localStorage.setItem(KEYS.prefs, JSON.stringify(prefs));
}

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.notes)) || {};
  } catch {
    return {};
  }
}

function saveNotes(data) {
  localStorage.setItem(KEYS.notes, JSON.stringify(data));
}

let prefs = loadPrefs();
let notesStore = loadNotes();

function getMonthArr() {
  return prefs.lang === "en" ? MONTHS_I18N.en : MONTHS_I18N.am;
}

function getWeekArr() {
  return prefs.lang === "en" ? WEEKDAYS_I18N.en : WEEKDAYS_I18N.am;
}

function yearUnitLabel() {
  return prefs.lang === "en" ? "E.C." : "ዓ.ም";
}

function fmtEC(y, mIdx, d) {
  const mArr = getMonthArr();
  return `${mArr[mIdx]} ${fmtNum(d)}, ${fmtNum(y)} ${yearUnitLabel()}`;
}

function openSidebar() {
  document.getElementById("appSidebar").classList.add("open");
  document.getElementById("sidebarBackdrop").classList.remove("hidden");
}

function closeSidebar() {
  document.getElementById("appSidebar").classList.remove("open");
  document.getElementById("sidebarBackdrop").classList.add("hidden");
}

function switchView(viewName) {
  prefs.activeView = viewName;
  savePrefs();

  document.querySelectorAll(".view-section").forEach((sec) => {
    sec.classList.toggle("hidden", sec.id !== `view-${viewName}`);
  });

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });

  closeSidebar();
  renderAll();
}

function jumpToHolidayInCalendar(holidayObj) {
  prefs.year = holidayObj.year;
  prefs.month = holidayObj.month;
  prefs.selectedDay = holidayObj.day;
  prefs.activeView = "calendar";
  savePrefs();

  document.querySelectorAll(".view-section").forEach((sec) => {
    sec.classList.toggle("hidden", sec.id !== "view-calendar");
  });

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === "calendar");
  });

  closeSidebar();
  renderAll();
}

function applyLangAndTheme() {
  document.documentElement.lang = prefs.lang;
  document.documentElement.dir = "ltr";
  document.body.classList.toggle("dark", Boolean(prefs.dark));

  document.getElementById("topPageTitle").textContent =
    prefs.lang === "en" ? "Ethiopian Calendar" : "የኢትዮጵያ ቀን መቁጠሪያ";

  const todayTxt = prefs.lang === "en" ? "Today" : "ዛሬ";
  document.getElementById("goTodayBtn").textContent = todayTxt;
  document.getElementById("goTodayTopBtn").textContent = todayTxt;

  document.getElementById("numeralToggleBtn").textContent =
    prefs.numerals === "geez" ? "1, 2, 3 (Arabic Numerals)" : "ግዕዝ (፩, ፪, ፫...)";

  document.getElementById("numeralModePill").textContent =
    prefs.numerals === "geez" ? "ግዕዝ (፩-፴)" : "1, 2, 3";

  document.getElementById("boardHintText").textContent =
    prefs.lang === "en"
      ? "Clean calendar grid — tap any date to inspect details below"
      : "ንጹህ የቀን እይታ — ቀኑን ስትነኩ ዝርዝር መረጃ ከታች ይታያል";

  document.getElementById("netPill").textContent =
    navigator.onLine ? "Online" : "Offline Ready";
}

function renderBanner() {
  const gToday = jdnToGregorian(todayJDN);
  const gStr = `${gToday.year}-${String(gToday.month).padStart(2, "0")}-${String(gToday.day).padStart(2, "0")}`;
  document.getElementById("todayBanner").textContent =
    prefs.lang === "en"
      ? `Today: ${fmtEC(todayEC.year, todayEC.month, todayEC.day)} | Gregorian: ${gStr}`
      : `ዛሬ፡ ${fmtEC(todayEC.year, todayEC.month, todayEC.day)} | Gregorian: ${gStr}`;
}

function renderCalendarView() {
  document.getElementById("currentYearBadge").textContent = `${fmtNum(prefs.year)} ${yearUnitLabel()}`;

  const mArr = getMonthArr();
  const mStrip = document.getElementById("monthsStrip");
  mStrip.innerHTML = "";
  for (let i = 0; i < 13; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `month-chip ${i === prefs.month ? "active" : ""}`;
    btn.textContent = mArr[i];
    btn.addEventListener("click", () => {
      prefs.month = i;
      const maxD = getEthMonthDays(prefs.year, prefs.month);
      if (prefs.selectedDay > maxD) prefs.selectedDay = 1;
      savePrefs();
      renderAll();
    });
    mStrip.appendChild(btn);
  }

  document.getElementById("activeMonthHeading").textContent = mArr[prefs.month];
  const totalDays = getEthMonthDays(prefs.year, prefs.month);
  document.getElementById("monthLengthBadge").textContent =
    prefs.lang === "en" ? `${fmtNum(totalDays)} Days` : `${fmtNum(totalDays)} ቀናት`;

  const wkRow = document.getElementById("weekdaysRow");
  wkRow.innerHTML = "";
  getWeekArr().forEach((w) => {
    const d = document.createElement("div");
    d.textContent = w;
    wkRow.appendChild(d);
  });

  const holidays = getMajorHolidays(prefs.year, prefs.hijriOffset);
  const holMap = {};
  holidays.forEach((h) => {
    if (!holMap[h.key]) holMap[h.key] = [];
    holMap[h.key].push(h);
  });

  const matrix = document.getElementById("daysMatrix");
  matrix.innerHTML = "";
  const offset = getWeekdayMon0(prefs.year, prefs.month, 1);

  for (let i = 0; i < offset; i++) {
    const empty = document.createElement("div");
    empty.className = "day-tile empty";
    matrix.appendChild(empty);
  }

  for (let day = 1; day <= totalDays; day++) {
    const tile = document.createElement("div");
    const key = `${prefs.year}-${prefs.month + 1}-${day}`;
    const isToday =
      day === todayEC.day && prefs.month === todayEC.month && prefs.year === todayEC.year;
    const hasHol = Boolean(holMap[key] && holMap[key].length > 0);
    const hasNote = Boolean(Array.isArray(notesStore[key]) && notesStore[key].length > 0);

    tile.className = "day-tile";
    if (day === prefs.selectedDay) tile.classList.add("selected");
    if (isToday) tile.classList.add("today");

    const top = document.createElement("div");
    top.className = "day-top";

    const numSpan = document.createElement("span");
    numSpan.className = "day-num";
    numSpan.textContent = fmtNum(day);

    const indSpan = document.createElement("span");
    indSpan.className = "day-indicators";
    if (hasHol) {
      const hDot = document.createElement("span");
      hDot.className = "dot-holiday";
      indSpan.appendChild(hDot);
    }
    if (hasNote) {
      const nDot = document.createElement("span");
      nDot.className = "dot-note";
      indSpan.appendChild(nDot);
    }

    top.appendChild(numSpan);
    top.appendChild(indSpan);
    tile.appendChild(top);

    tile.addEventListener("click", () => {
      prefs.selectedDay = day;
      savePrefs();
      renderAll();
    });

    matrix.appendChild(tile);
  }

  const selKey = `${prefs.year}-${prefs.month + 1}-${prefs.selectedDay}`;
  const selHols = (holMap[selKey] || [])
    .map((h) => (prefs.lang === "en" ? h.enTitle : h.amTitle))
    .join(", ");
  const selNotes = (notesStore[selKey] || []).length;

  const gConv = jdnToGregorian(ethiopianToJDN(prefs.year, prefs.month + 1, prefs.selectedDay));
  const gConvStr = `${gConv.year}-${String(gConv.month).padStart(2, "0")}-${String(gConv.day).padStart(2, "0")}`;

  document.getElementById("selectedDaySummary").innerHTML =
    `<strong>${fmtEC(prefs.year, prefs.month, prefs.selectedDay)}</strong> • GC: <code>${gConvStr}</code>` +
    (selHols ? `<br/><span>${selHols}</span>` : "") +
    (selNotes ? `<br/><span>Notes: ${fmtNum(selNotes)}</span>` : "");
}

function renderHolidaysView() {
  document.getElementById("holidaysYearSub").textContent =
    prefs.lang === "en"
      ? `${fmtNum(prefs.year)} ${yearUnitLabel()} — Tap any holiday to open in Calendar`
      : `${fmtNum(prefs.year)} ${yearUnitLabel()} — በዓሉን ስትነኩ ወደ ቀን መቁጠሪያ ይወስዳል`;

  document.querySelectorAll(".hol-filter-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.filter === prefs.holidayFilter);
  });

  const all = getMajorHolidays(prefs.year, prefs.hijriOffset);
  const filtered =
    prefs.holidayFilter === "ALL" ? all : all.filter((h) => h.type === prefs.holidayFilter);

  const grid = document.getElementById("holidaysCardsGrid");
  grid.innerHTML = "";

  filtered.forEach((h) => {
    const title = prefs.lang === "en" ? h.enTitle : h.amTitle;
    const dateStr = prefs.lang === "en" ? h.enDate : h.amDate;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "holiday-item";
    card.innerHTML = `
      <span class="hol-tag tag-${h.type}">${h.type}</span>
      <strong>${title}</strong>
      <span style="color:var(--muted);font-size:0.82rem;">${dateStr}</span>
      <span class="hol-jump-hint">${prefs.lang === "en" ? "Open in Calendar →" : "በቀን መቁጠሪያ አሳይ →"}</span>
    `;
    card.addEventListener("click", () => {
      jumpToHolidayInCalendar(h);
    });
    grid.appendChild(card);
  });
}

function renderBahireView() {
  const b = getBahireHasab(prefs.year);
  const items = [
    ["ዓመተ ዓለም", b.ameteAlem],
    ["አበቅቴ", b.abaqte],
    ["መጥቅ", b.metqi],
    ["መባጃ ሐመር", b.mebajaHamer],
    ["ጾመ ነነዌ", b.nenewe],
    ["ዓቢይ ጾም", b.abiyTsome],
    ["ደብረ ዘይት", b.debereZeit],
    ["ሆሳዕና", b.hosaena],
    ["ስቅለት", b.siqlet],
    ["ፋሲካ", b.fasika],
    ["ዕርገት", b.erget],
    ["ጰራቅሊጦስ", b.peraclitos]
  ];

  const list = document.getElementById("bahireCardsList");
  list.innerHTML = "";
  items.forEach(([k, v]) => {
    const div = document.createElement("div");
    div.className = "bahire-box";
    div.innerHTML = `<span>${k}</span><strong>${v}</strong>`;
    list.appendChild(div);
  });
}

function renderNotesView() {
  const key = `${prefs.year}-${prefs.month + 1}-${prefs.selectedDay}`;
  document.getElementById("notesSelectedDate").textContent = fmtEC(
    prefs.year,
    prefs.month,
    prefs.selectedDay
  );

  const ul = document.getElementById("notesItemsList");
  ul.innerHTML = "";
  const arr = notesStore[key] || [];

  if (arr.length === 0) {
    ul.innerHTML = `<li>${prefs.lang === "en" ? "No notes." : "ምንም ማስታወሻ የለም።"}</li>`;
    return;
  }

  arr.forEach((n) => {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = `[${n.category}] ${n.text}`;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "del-btn";
    btn.textContent = prefs.lang === "en" ? "Delete" : "ሰርዝ";
    btn.addEventListener("click", () => {
      notesStore[key] = (notesStore[key] || []).filter((x) => x.id !== n.id);
      if (notesStore[key].length === 0) delete notesStore[key];
      saveNotes(notesStore);
      renderAll();
    });

    li.appendChild(span);
    li.appendChild(btn);
    ul.appendChild(li);
  });
}

function syncSettingsForm() {
  document.getElementById("settingLangSelect").value = prefs.lang;
  document.getElementById("settingNumeralSelect").value = prefs.numerals;
  document.getElementById("settingClockSelect").value = prefs.clockMode;
  document.getElementById("settingHijriSelect").value = String(prefs.hijriOffset || 0);
  document.getElementById("settingThemeSelect").value = prefs.dark ? "dark" : "light";
  document.getElementById("settingPromptOnStart").checked = Boolean(prefs.promptOnEntry);
}

function runAgeCalculation() {
  let birthJDN = null;
  if (prefs.ageMode === "ec") {
    const y = parseInt(document.getElementById("ageEcYear").value, 10);
    const m = parseInt(document.getElementById("ageEcMonth").value, 10);
    const d = parseInt(document.getElementById("ageEcDay").value, 10);
    if (!y || !m || !d || m < 1 || m > 13 || d < 1 || d > 30) {
      document.getElementById("ageOutputBox").textContent = "Invalid Ethiopian birth date.";
      return;
    }
    birthJDN = ethiopianToJDN(y, m, d);
  } else {
    const v = document.getElementById("ageGcDate").value;
    if (!v) {
      document.getElementById("ageOutputBox").textContent = "Select a Gregorian date.";
      return;
    }
    const [gy, gm, gd] = v.split("-").map(Number);
    birthJDN = gregorianToJDN(gy, gm, gd);
  }

  if (birthJDN > todayJDN) {
    document.getElementById("ageOutputBox").textContent = "Birth date is in the future.";
    return;
  }

  const diff = todayJDN - birthJDN;
  const yrs = Math.floor(diff / 365.2425);
  const remY = diff - Math.floor(yrs * 365.2425);
  const mos = Math.floor(remY / 30.4375);
  const dys = Math.max(0, Math.floor(remY - mos * 30.4375));

  document.getElementById("ageOutputBox").textContent =
    prefs.lang === "en"
      ? `Age: ${fmtNum(yrs)}y, ${fmtNum(mos)}m, ${fmtNum(dys)}d (${fmtNum(diff)} days)`
      : `ዕድሜ፡ ${fmtNum(yrs)} ዓመት፣ ${fmtNum(mos)} ወር፣ ${fmtNum(dys)} ቀን (${fmtNum(diff)} ቀናት)`;
}

function tickClocks() {
  const now = new Date();
  const h24 = now.getHours();
  const m = String(now.getMinutes()).padStart(2, "0");
  const s = String(now.getSeconds()).padStart(2, "0");

  const ethH = (h24 + 6) % 24;
  const eth12Str = `${String(ethH % 12 === 0 ? 12 : ethH % 12).padStart(2, "0")}:${m}:${s}`;
  const isDay = h24 >= 6 && h24 < 18;
  const periodText =
    prefs.lang === "en"
      ? isDay
        ? "Daytime (Eth 12h)"
        : "Nighttime (Eth 12h)"
      : isDay
      ? "የቀን ሰዓት (ጠዋት / ከሰዓት)"
      : "የሌሊት ሰዓት (ምሽት / ሌሊት)";

  const std24Str = `${String(h24).padStart(2, "0")}:${m}:${s}`;
  const std12Str = `${String(h24 % 12 === 0 ? 12 : h24 % 12).padStart(2, "0")}:${m}:${s} ${h24 >= 12 ? "PM" : "AM"}`;

  let primaryDisplay = eth12Str;
  if (prefs.clockMode === "std24") primaryDisplay = std24Str;
  if (prefs.clockMode === "std12") primaryDisplay = std12Str;

  document.getElementById("headerClockBadge").textContent = primaryDisplay;
  document.getElementById("bahireClockTime").textContent = primaryDisplay;
  document.getElementById("bahireClockPeriod").textContent =
    prefs.clockMode === "eth12"
      ? periodText
      : prefs.clockMode === "std24"
      ? "24-Hour Standard"
      : "12-Hour Standard";
  document.getElementById("bahireClockExtra").textContent =
    `Eth 12h: ${eth12Str} | 24h: ${std24Str} | 12h: ${std12Str}`;
}

document.getElementById("openSidebarBtn").addEventListener("click", openSidebar);
document.getElementById("closeSidebarBtn").addEventListener("click", closeSidebar);
document.getElementById("sidebarBackdrop").addEventListener("click", closeSidebar);

document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.getElementById("sidebarLangBtn").addEventListener("click", () => {
  prefs.lang = prefs.lang === "am" ? "en" : "am";
  savePrefs();
  renderAll();
});

const toggleNumeralSystem = () => {
  prefs.numerals = prefs.numerals === "geez" ? "arabic" : "geez";
  savePrefs();
  renderAll();
};
document.getElementById("sidebarNumeralBtn").addEventListener("click", toggleNumeralSystem);
document.getElementById("numeralToggleBtn").addEventListener("click", toggleNumeralSystem);

document.getElementById("sidebarThemeBtn").addEventListener("click", () => {
  prefs.dark = !prefs.dark;
  savePrefs();
  renderAll();
});

document.getElementById("prevYearBtn").addEventListener("click", () => {
  prefs.year -= 1;
  const maxD = getEthMonthDays(prefs.year, prefs.month);
  if (prefs.selectedDay > maxD) prefs.selectedDay = 1;
  savePrefs();
  renderAll();
});

document.getElementById("nextYearBtn").addEventListener("click", () => {
  prefs.year += 1;
  const maxD = getEthMonthDays(prefs.year, prefs.month);
  if (prefs.selectedDay > maxD) prefs.selectedDay = 1;
  savePrefs();
  renderAll();
});

const goTodayFn = () => {
  prefs.year = todayEC.year;
  prefs.month = todayEC.month;
  prefs.selectedDay = todayEC.day;
  savePrefs();
  renderAll();
};
document.getElementById("goTodayBtn").addEventListener("click", goTodayFn);
document.getElementById("goTodayTopBtn").addEventListener("click", goTodayFn);

document.querySelectorAll(".hol-filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    prefs.holidayFilter = btn.dataset.filter;
    savePrefs();
    renderHolidaysView();
  });
});

document.getElementById("ageModeEcBtn").addEventListener("click", () => {
  prefs.ageMode = "ec";
  document.getElementById("ageModeEcBtn").classList.add("active");
  document.getElementById("ageModeGcBtn").classList.remove("active");
  document.getElementById("ageEcBox").classList.remove("hidden");
  document.getElementById("ageGcBox").classList.add("hidden");
  savePrefs();
});

document.getElementById("ageModeGcBtn").addEventListener("click", () => {
  prefs.ageMode = "gc";
  document.getElementById("ageModeGcBtn").classList.add("active");
  document.getElementById("ageModeEcBtn").classList.remove("active");
  document.getElementById("ageGcBox").classList.remove("hidden");
  document.getElementById("ageEcBox").classList.add("hidden");
  savePrefs();
});

document.getElementById("computeAgeBtn").addEventListener("click", runAgeCalculation);

document.getElementById("runEcToGcBtn").addEventListener("click", () => {
  const y = parseInt(document.getElementById("convEcY").value, 10);
  const m = parseInt(document.getElementById("convEcM").value, 10);
  const d = parseInt(document.getElementById("convEcD").value, 10);
  if (!y || !m || !d || m < 1 || m > 13 || d < 1 || d > 30) {
    document.getElementById("convEcToGcOut").textContent = "Invalid EC date.";
    return;
  }
  const g = jdnToGregorian(ethiopianToJDN(y, m, d));
  document.getElementById("convEcToGcOut").textContent =
    `Gregorian: ${g.year}-${String(g.month).padStart(2, "0")}-${String(g.day).padStart(2, "0")}`;
});

document.getElementById("runGcToEcBtn").addEventListener("click", () => {
  const val = document.getElementById("convGcDate").value;
  if (!val) {
    document.getElementById("convGcToEcOut").textContent = "Select a date.";
    return;
  }
  const [gy, gm, gd] = val.split("-").map(Number);
  const ec = jdnToEthiopian(gregorianToJDN(gy, gm, gd));
  document.getElementById("convGcToEcOut").textContent = `Ethiopian: ${fmtEC(ec.year, ec.month, ec.day)}`;
});

document.getElementById("addNoteBtn").addEventListener("click", () => {
  const inp = document.getElementById("noteTextInput");
  const cat = document.getElementById("noteCatSelect").value;
  const txt = inp.value.trim();
  if (!txt) return;

  const key = `${prefs.year}-${prefs.month + 1}-${prefs.selectedDay}`;
  if (!notesStore[key]) notesStore[key] = [];
  notesStore[key].push({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    category: cat,
    text: txt
  });

  saveNotes(notesStore);
  inp.value = "";
  renderAll();
});

document.getElementById("exportBackupBtn").addEventListener("click", () => {
  const payload = {
    developer: DEVELOPER,
    exportedAt: new Date().toISOString(),
    preferences: prefs,
    notes: notesStore
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ethiopian_calendar_00890_17.json";
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("importBackupFile").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (parsed.notes && typeof parsed.notes === "object") {
        notesStore = parsed.notes;
        saveNotes(notesStore);
      }
      if (parsed.preferences && typeof parsed.preferences === "object") {
        prefs = { ...prefs, ...parsed.preferences };
        savePrefs();
      }
      renderAll();
    } catch {
      alert("Invalid JSON file.");
    }
  };
  reader.readAsText(file);
});

document.getElementById("saveSettingsBtn").addEventListener("click", () => {
  prefs.lang = document.getElementById("settingLangSelect").value;
  prefs.numerals = document.getElementById("settingNumeralSelect").value;
  prefs.clockMode = document.getElementById("settingClockSelect").value;
  prefs.hijriOffset = parseInt(document.getElementById("settingHijriSelect").value, 10) || 0;
  prefs.dark = document.getElementById("settingThemeSelect").value === "dark";
  prefs.promptOnEntry = document.getElementById("settingPromptOnStart").checked;
  savePrefs();

  const msg = document.getElementById("settingsSavedMsg");
  msg.classList.remove("hidden");
  setTimeout(() => msg.classList.add("hidden"), 2000);
  renderAll();
});

document.getElementById("confirmEntryPromptBtn").addEventListener("click", () => {
  prefs.lang = document.getElementById("promptLang").value;
  prefs.numerals = document.getElementById("promptNumeral").value;
  prefs.clockMode = document.getElementById("promptClock").value;
  if (document.getElementById("promptDontAskAgain").checked) {
    prefs.promptOnEntry = false;
  }
  savePrefs();
  document.getElementById("entryPromptModal").classList.add("hidden");
  renderAll();
});

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

function renderAll() {
  applyLangAndTheme();
  renderBanner();
  renderCalendarView();
  renderHolidaysView();
  renderBahireView();
  renderNotesView();
  syncSettingsForm();
  tickClocks();
}

document.getElementById("convEcY").value = todayEC.year;
document.getElementById("convEcM").value = todayEC.month + 1;
document.getElementById("convEcD").value = todayEC.day;
document.getElementById("convGcDate").value =
  `${nowInit.getFullYear()}-${String(nowInit.getMonth() + 1).padStart(2, "0")}-${String(nowInit.getDate()).padStart(2, "0")}`;

if (prefs.promptOnEntry) {
  document.getElementById("promptLang").value = prefs.lang;
  document.getElementById("promptNumeral").value = prefs.numerals;
  document.getElementById("promptClock").value = prefs.clockMode;
  document.getElementById("entryPromptModal").classList.remove("hidden");
}

switchView(prefs.activeView || "calendar");
runAgeCalculation();
setInterval(tickClocks, 1000);