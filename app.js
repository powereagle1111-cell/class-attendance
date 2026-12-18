
/* =========================================
   CLASS ATTENDANCE APP
   Complete app.js
   ========================================= */

const STUDENTS = [
  {"roll":"301","name":"ANISH GOWDA SM"},
  {"roll":"302","name":"ARYAN GOWDA N R"},
  {"roll":"303","name":"AYUSH R"},
  {"roll":"304","name":"BHANUPRAKASH HD"},
  {"roll":"305","name":"BHARATH S"},
  {"roll":"306","name":"BHAVANI"},
  {"roll":"308","name":"CHANDAN KR"},
  {"roll":"309","name":"CHETHAN M"},
  {"roll":"311","name":"DARSHANΝΑΙΚ Κ"},
  {"roll":"314","name":"DHANUSH K"},
  {"roll":"315","name":"DINESH M"},
  {"roll":"317","name":"GANESH S"},
  {"roll":"318","name":"GAUTAM M ISHWAR"},
  {"roll":"319","name":"HARSHA B T"},
  {"roll":"320","name":"HARSHA RG"},
  {"roll":"321","name":"HARSHAVARDHAN K"},
  {"roll":"324","name":"HEMANTH KG"},
  {"roll":"322","name":"HARSHITHGOWDA RK"},
  {"roll":"325","name":"HEMANTH KUMAR G"},
  {"roll":"326","name":"HEMANTH KUMAR M"},
  {"roll":"327","name":"JHENKAR GOWDA H K"},
  {"roll":"329","name":"LIKHITHGOWDA K N"},
  {"roll":"330","name":"LIKITH S"},
  {"roll":"331","name":"MAMATHA R"},
  {"roll":"332","name":"MANJU GOWDA T A"},
  {"roll":"333","name":"MEENA B"},
  {"roll":"334","name":"MITHUN RAJ BS"},
  {"roll":"335","name":"MOHITHA CS"},
  {"roll":"149","name":"TEERTH KUMAR"},
  {"roll":"337","name":"NANDAN K"},
  {"roll":"339","name":"PAVANKUMAR HR"},
  {"roll":"340","name":"PRAJWAL AN"},
  {"roll":"341","name":"PRASAD K Η"},
  {"roll":"342","name":"PRASHANTH A"},
  {"roll":"343","name":"RAKSHITH S"},
  {"roll":"344","name":"RAMCHARAN S"},
  {"roll":"345","name":"ROHITH M"},
  {"roll":"346","name":"S PREETHAM"},
  {"roll":"348","name":"SHASHIKUMAR HM"},
  {"roll":"349","name":"SPANDANA"},
  {"roll":"350","name":"SRINIVASAGOWDA CL"},
  {"roll":"351","name":"SYED NIZAM"},
  {"roll":"352","name":"T DHEERAJ"},
  {"roll":"353","name":"TAPPAYYAGARI AJAY KUMAR"},
  {"roll":"354","name":"TEJAS CL"},
  {"roll":"356","name":"ULLAS N J"},
  {"roll":"357","name":"VIJAY L"},
  {"roll":"358","name":"YASHWANTH B T"},
  {"roll":"359","name":"YASHWANTH N"},
  {"roll":"360","name":"YOGESH GOWDA GN"},
  {"roll":"313","name":"DARSHAN BS"},
  {"roll":"058","name":"YOGESH A"},
  {"roll":"361","name":"ARJUN BS"},
  {"roll":"362","name":"CHETHAN D"},
  {"roll":"363","name":"DEEPAK J"},
  {"roll":"364","name":"MOHAN KUMARPM"},
  {"roll":"240","name":"RAKESH GOWDA G"}
];

const STORAGE_KEY = "classAttendance_v1";
const $ = (selector) => document.querySelector(selector);

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {records:{}};
  } catch {
    return {records:{}};
  }
}

let state = loadState();
let mode = "manual";
let currentIndex = 0;
let typed = "";

/* =========================================
   DATE AND STORAGE
   ========================================= */

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function dateRecord() {
  const d = $("#attendanceDate").value || today();
  state.records[d] ||= {};
  return state.records[d];
}

function statusOf(roll) {
  return dateRecord()[roll] || "";
}

function setStatus(roll, status) {
  dateRecord()[roll] = status;
  saveState();
  render();
}

function formatReportDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  const weekdays = [
    "Sunday", "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday"
  ];

  return `${String(day).padStart(2,"0")}/${String(month).padStart(2,"0")}/${year}, ${weekdays[date.getDay()]}`;
}

function formatStudentName(name) {
  return name
    .toLowerCase()
    .split(" ")
    .map(word => word
      ? word.charAt(0).toUpperCase() + word.slice(1)
      : ""
    )
    .join(" ");
}

function counts() {
  const r = dateRecord();
  let p = 0;
  let a = 0;

  for (const s of STUDENTS) {
    if (r[s.roll] === "Present") p++;
    if (r[s.roll] === "Absent") a++;
  }

  return {
    p,
    a,
    total: STUDENTS.length,
    unmarked: STUDENTS.length - p - a
  };
}

/* =========================================
   DISPLAY
   ========================================= */

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

function studentByRoll(roll) {
  return STUDENTS.find(s => s.roll === roll);
}

function renderStats() {
  const c = counts();

  $("#totalCount").textContent = c.total;
  $("#presentCount").textContent = c.p;
  $("#absentCount").textContent = c.a;
  $("#unmarkedCount").textContent = c.unmarked;

  $("#progressFill").style.width =
    `${(c.p+c.a)/c.total*100}%`;
}

function renderManual() {
  const roll = typed.trim();
  const s = studentByRoll(roll);

  // Supports both HTML versions, with or without typedRoll.
  if ($("#typedRoll")) {
    $("#typedRoll").textContent = typed || "—";
  }

  $("#manualResult").innerHTML = s
    ? `<div class="found">
        <div>
          <small>STUDENT FOUND</small>
          <strong>${esc(s.name)}</strong>
          <span>Roll No. ${esc(s.roll)}</span>
        </div>
        <span class="status ${statusOf(s.roll).toLowerCase()}">
          ${statusOf(s.roll) || "Not marked"}
        </span>
      </div>`
    : `<div class="hint">
        ${roll
          ? "No student found for this roll number."
          : "Enter a roll number using the keypad."}
      </div>`;

  $("#manualPresent").disabled = !s;
  $("#manualAbsent").disabled = !s;

  $("#manualPresent").textContent =
    s && statusOf(s.roll) === "Present"
      ? "Present ✓"
      : "Mark Present";

  $("#manualAbsent").textContent =
    s && statusOf(s.roll) === "Absent"
      ? "Absent ✓"
      : "Mark Absent";
}

function nextUnmarkedIndex(start=0) {
  const r = dateRecord();

  for (let i=start; i<STUDENTS.length; i++) {
    if (!r[STUDENTS[i].roll]) return i;
  }

  for (let i=0; i<start; i++) {
    if (!r[STUDENTS[i].roll]) return i;
  }

  return -1;
}

function renderSequential() {
  const s = STUDENTS[currentIndex];
  if (!s) return;

  const c = counts();

  $("#seqPosition").textContent =
    `Student ${currentIndex+1} of ${STUDENTS.length}`;

  $("#seqRoll").textContent = s.roll;
  $("#seqName").textContent = s.name;
  $("#seqStatus").textContent = statusOf(s.roll) || "Not marked";

  $("#seqStatus").className =
    "status " + (statusOf(s.roll) || "").toLowerCase();

  $("#seqBack").disabled = currentIndex === 0;

  $("#seqNext").textContent =
    currentIndex === STUDENTS.length-1
      ? "Last student"
      : "Next / Skip";

  $("#seqProgress").textContent =
    `${c.p+c.a} of ${c.total} marked`;
}

function renderList() {
  const r = dateRecord();

  $("#studentList").innerHTML = STUDENTS.map((s,i) =>
    `<div class="student-row">
      <span class="list-index">${i+1}</span>
      <div class="student-info">
        <b>${esc(s.name)}</b>
        <small>Roll ${esc(s.roll)}</small>
      </div>
      <span class="status ${(r[s.roll]||"").toLowerCase()}">
        ${r[s.roll] || "Pending"}
      </span>
    </div>`
  ).join("");
}

function render() {
  renderStats();
  renderManual();
  renderSequential();
  renderList();
  $("#attendanceDate").value ||= today();
}

function switchMode(m) {
  mode = m;

  document.querySelectorAll(".tab").forEach(b =>
    b.classList.toggle("active", b.dataset.mode === m)
  );

  $("#manualPanel").hidden = m !== "manual";
  $("#sequentialPanel").hidden = m !== "sequential";
  $("#listPanel").hidden = m !== "list";
}

/* =========================================
   MANUAL ENTRY
   ========================================= */

function key(k) {
  if (k === "clear") {
    typed = "";
  } else if (k === "back") {
    typed = typed.slice(0,-1);
  } else if (typed.length < 4) {
    typed += k;
  }

  $("#rollInput").value = typed;
  renderManual();
}

function markManual(status) {
  const s = studentByRoll(typed.trim());
  if (!s) return;

  setStatus(s.roll, status);
}

/* =========================================
   ONE-BY-ONE ATTENDANCE
   ========================================= */

function markSequential(status) {
  const s = STUDENTS[currentIndex];
  if (!s) return;

  dateRecord()[s.roll] = status;
  saveState();

  const next = nextUnmarkedIndex(currentIndex+1);

  currentIndex = next === -1
    ? Math.min(currentIndex+1, STUDENTS.length-1)
    : next;

  render();
}

/* =========================================
   FINISH ATTENDANCE
   ========================================= */

function finishAttendance() {
  const c = counts();

  if (!c.unmarked) {
    alert("All students already have an attendance status.");
    return;
  }

  const date = formatReportDate($("#attendanceDate").value);

  if (!confirm(
    `Mark all ${c.unmarked} remaining students as ABSENT for ${date}?`
  )) return;

  const r = dateRecord();

  for (const s of STUDENTS) {
    if (!r[s.roll]) {
      r[s.roll] = "Absent";
    }
  }

  saveState();
  render();

  alert("Attendance completed. Remaining students marked absent.");
}

/* =========================================
   SHARE AND COPY REPORT
   PRESENT LIST ONLY
   ========================================= */

function reportText() {
  const r = dateRecord();
  const date = formatReportDate($("#attendanceDate").value);

  const present = STUDENTS.filter(
    s => r[s.roll] === "Present"
  );

  const lines = [
    `Today's (${date}) Attendance Report`,
    "",
    "Present List"
  ];

  if (present.length === 0) {
    lines.push("No students marked present.");
  } else {
    present.forEach((s, index) => {
      const name = formatStudentName(s.name);
      lines.push(`${index+1}.)${name}`);
    });
  }

  return lines.join("\n");
}

async function shareReport() {
  const text = reportText();

  if (navigator.share) {
    try {
      await navigator.share({
        title: "Today's Attendance Report",
        text: text
      });
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }

  window.open(
    "https://wa.me/?text=" + encodeURIComponent(text),
    "_blank"
  );
}

async function copyReport() {
  const text = reportText();

  try {
    await navigator.clipboard.writeText(text);

    alert(
      "Attendance report copied. Paste it into the parents' WhatsApp group."
    );
  } catch {
    const t = document.createElement("textarea");
    t.value = text;
    document.body.appendChild(t);
    t.select();
    document.execCommand("copy");
    t.remove();

    alert("Attendance report copied.");
  }
}

/* =========================================
   CSV EXPORT
   REGISTRATION NUMBERS INCLUDED
   ========================================= */

function exportCSV() {
  const rawDate = $("#attendanceDate").value;
  const r = dateRecord();

  const rows = [
    ["Date", "Registration Number", "Student Name", "Status"],
    ...STUDENTS.map(s => [
      formatReportDate(rawDate),
      s.roll,
      s.name,
      r[s.roll] || "Not marked"
    ])
  ];

  const csv = rows.map(row =>
    row.map(v =>
      '"' + String(v).replace(/"/g,'""') + '"'
    ).join(",")
  ).join("\r\n");

  const blob = new Blob(["\ufeff"+csv], {
    type: "text/csv;charset=utf-8"
  });

  const a = document.createElement("a");
  const url = URL.createObjectURL(blob);

  a.href = url;
  a.download = `attendance-${rawDate}.csv`;
  a.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* =========================================
   RESET DATE
   ========================================= */

function resetDay() {
  if (!confirm("Clear all attendance marks for this date?")) {
    return;
  }

  delete state.records[$("#attendanceDate").value];

  saveState();

  currentIndex = 0;
  typed = "";
  $("#rollInput").value = "";

  render();
}

/* =========================================
   EVENT LISTENERS
   ========================================= */

document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;

  if (b.dataset.key) key(b.dataset.key);
  if (b.dataset.mode) switchMode(b.dataset.mode);
});

$("#manualPresent").addEventListener(
  "click",
  () => markManual("Present")
);

$("#manualAbsent").addEventListener(
  "click",
  () => markManual("Absent")
);

$("#seqPresent").addEventListener(
  "click",
  () => markSequential("Present")
);

$("#seqAbsent").addEventListener(
  "click",
  () => markSequential("Absent")
);

$("#seqBack").addEventListener("click", () => {
  currentIndex = Math.max(0, currentIndex-1);
  render();
});

$("#seqNext").addEventListener("click", () => {
  currentIndex = Math.min(
    STUDENTS.length-1,
    currentIndex+1
  );
  render();
});

$("#finishBtn").addEventListener(
  "click",
  finishAttendance
);

$("#shareBtn").addEventListener(
  "click",
  shareReport
);

$("#copyBtn").addEventListener(
  "click",
  copyReport
);

$("#csvBtn").addEventListener(
  "click",
  exportCSV
);

$("#resetBtn").addEventListener(
  "click",
  resetDay
);

$("#attendanceDate").addEventListener("change", () => {
  currentIndex = nextUnmarkedIndex(0);

  if (currentIndex < 0) {
    currentIndex = 0;
  }

  render();
});

$("#rollInput").addEventListener("input", e => {
  typed = e.target.value.replace(/\D/g,"").slice(0,4);
  e.target.value = typed;
  renderManual();
});

$("#rollInput").addEventListener("keydown", e => {
  if (e.key === "Enter") {
    renderManual();
  }
});

/* =========================================
   APP START
   ========================================= */

$("#attendanceDate").value = today();

$("#manualPresent").disabled = true;
$("#manualAbsent").disabled = true;

render();
switchMode("manual");

/* OFFLINE SERVICE WORKER */

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .catch(error => console.log("Offline setup:", error));
  });
}
