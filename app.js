
// ==========================================
// CLASS ATTENDANCE - CORRECTED VERSION
// ==========================================

// DO NOT CHANGE: preserves existing attendance records.
const STORAGE_KEY = "classAttendance_v1";

// Original student roster from the repository.
const STUDENTS = [
  {roll:"301",name:"ANISH GOWDA SM"},
  {roll:"302",name:"ARYAN GOWDA N R"},
  {roll:"303",name:"AYUSH R"},
  {roll:"304",name:"BHANUPRAKASH HD"},
  {roll:"305",name:"BHARATH S"},
  {roll:"306",name:"BHAVANI"},
  {roll:"308",name:"CHANDAN KR"},
  {roll:"309",name:"CHETHAN M"},
  {roll:"311",name:"DARSHANΝΑΙΚ Κ"},
  {roll:"314",name:"DHANUSH K"},
  {roll:"315",name:"DINESH M"},
  {roll:"317",name:"GANESH S"},
  {roll:"318",name:"GAUTAM M ISHWAR"},
  {roll:"319",name:"HARSHA B T"},
  {roll:"320",name:"HARSHA RG"},
  {roll:"321",name:"HARSHAVARDHAN K"},
  {roll:"324",name:"HEMANTH KG"},
  {roll:"322",name:"HARSHITHGOWDA RK"},
  {roll:"325",name:"HEMANTH KUMAR G"},
  {roll:"326",name:"HEMANTH KUMAR M"},
  {roll:"327",name:"JHENKAR GOWDA H K"},
  {roll:"329",name:"LIKHITHGOWDA K N"},
  {roll:"330",name:"LIKITH S"},
  {roll:"331",name:"MAMATHA R"},
  {roll:"332",name:"MANJU GOWDA T A"},
  {roll:"333",name:"MEENA B"},
  {roll:"334",name:"MITHUN RAJ BS"},
  {roll:"335",name:"MOHITHA CS"},
  {roll:"149",name:"TEERTH KUMAR"},
  {roll:"337",name:"NANDAN K"},
  {roll:"339",name:"PAVANKUMAR HR"},
  {roll:"340",name:"PRAJWAL AN"},
  {roll:"341",name:"PRASAD K Η"},
  {roll:"342",name:"PRASHANTH A"},
  {roll:"343",name:"RAKSHITH S"},
  {roll:"344",name:"RAMCHARAN S"},
  {roll:"345",name:"ROHITH M"},
  {roll:"346",name:"S PREETHAM"},
  {roll:"348",name:"SHASHIKUMAR HM"},
  {roll:"349",name:"SPANDANA"},
  {roll:"350",name:"SRINIVASAGOWDA CL"},
  {roll:"351",name:"SYED NIZAM"},
  {roll:"352",name:"T DHEERAJ"},
  {roll:"353",name:"TAPPAYYAGARI AJAY KUMAR"},
  {roll:"354",name:"TEJAS CL"},
  {roll:"356",name:"ULLAS N J"},
  {roll:"357",name:"VIJAY L"},
  {roll:"358",name:"YASHWANTH B T"},
  {roll:"359",name:"YASHWANTH N"},
  {roll:"360",name:"YOGESH GOWDA GN"},
  {roll:"313",name:"DARSHAN BS"},
  {roll:"058",name:"YOGESH A"},
  {roll:"361",name:"ARJUN BS"},
  {roll:"362",name:"CHETHAN D"},
  {roll:"363",name:"DEEPAK J"},
  {roll:"364",name:"MOHAN KUMARPM"},
  {roll:"240",name:"RAKESH GOWDA G"}
];

const $ = selector => document.querySelector(selector);

function today() {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
}

function formatReportDate(value) {
  if (!value) value = today();

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  const weekdays = [
    "Sunday", "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday"
  ];

  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}, ${weekdays[date.getDay()]}`;
}

function updateDateDisplay() {
  $("#dateDayText").textContent =
    formatReportDate($("#attendanceDate").value);
}

// ==========================================
// STORAGE
// ==========================================

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.records && typeof saved.records === "object") {
      return saved;
    }
  } catch (error) {
    console.error("Could not load attendance:", error);
  }

  return {records: {}};
}

let state = loadState();
let currentIndex = 0;
let typed = "";

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    alert("Unable to save attendance. Check your browser storage.");
    console.error(error);
  }
}

function dateRecord() {
  const date = $("#attendanceDate").value || today();

  if (!state.records[date]) {
    state.records[date] = {};
  }

  return state.records[date];
}

function statusOf(roll) {
  return dateRecord()[roll] || "";
}

function setStatus(roll, status) {
  dateRecord()[roll] = status;
  saveState();
  render();
}

// ==========================================
// HELPERS
// ==========================================

function esc(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function studentByRoll(roll) {
  return STUDENTS.find(student => student.roll === roll);
}

function formatStudentName(name) {
  return name
    .toLowerCase()
    .split(" ")
    .map(word => word
      ? word.charAt(0).toUpperCase() + word.slice(1)
      : "")
    .join(" ");
}

function counts() {
  const record = dateRecord();
  let present = 0;
  let absent = 0;

  STUDENTS.forEach(student => {
    if (record[student.roll] === "Present") present++;
    if (record[student.roll] === "Absent") absent++;
  });

  return {
    present,
    absent,
    total: STUDENTS.length,
    unmarked: STUDENTS.length - present - absent
  };
}

// ==========================================
// STATISTICS
// ==========================================

function renderStats() {
  const c = counts();

  $("#totalCount").textContent = c.total;
  $("#presentCount").textContent = c.present;
  $("#absentCount").textContent = c.absent;
  $("#unmarkedCount").textContent = c.unmarked;

  const completed = c.present + c.absent;

  $("#progressFill").style.width =
    `${(completed / c.total) * 100}%`;
}

// ==========================================
// MANUAL ENTRY
// ==========================================

function renderManual() {
  const student = studentByRoll(typed.trim());

  if (student) {
    const status = statusOf(student.roll);

    $("#manualResult").innerHTML = `
      <div class="found">
        <div>
          <small>STUDENT FOUND</small>
          <strong>${esc(student.name)}</strong>
          <span>Roll No. ${esc(student.roll)}</span>
        </div>
        <span class="status ${status.toLowerCase()}">
          ${status || "Not marked"}
        </span>
      </div>
    `;
  } else {
    $("#manualResult").innerHTML = `
      <div class="hint">
        ${typed
          ? "No student found for this roll number."
          : "Enter a roll number using the keypad."}
      </div>
    `;
  }

  $("#manualPresent").disabled = !student;
  $("#manualAbsent").disabled = !student;

  $("#manualPresent").textContent =
    student && statusOf(student.roll) === "Present"
      ? "Present ✓"
      : "Mark Present";

  $("#manualAbsent").textContent =
    student && statusOf(student.roll) === "Absent"
      ? "Absent ✓"
      : "Mark Absent";
}

function keypadPress(key) {
  if (key === "clear") {
    typed = "";
  } else if (key === "back") {
    typed = typed.slice(0, -1);
  } else if (typed.length < 4) {
    typed += key;
  }

  $("#rollInput").value = typed;
  renderManual();
}

function markManual(status) {
  const student = studentByRoll(typed.trim());
  if (!student) return;

  setStatus(student.roll, status);
}

// ==========================================
// ONE-BY-ONE MODE
// ==========================================

function nextUnmarkedIndex(start = 0) {
  const record = dateRecord();

  for (let i = start; i < STUDENTS.length; i++) {
    if (!record[STUDENTS[i].roll]) return i;
  }

  for (let i = 0; i < start; i++) {
    if (!record[STUDENTS[i].roll]) return i;
  }

  return -1;
}

function renderSequential() {
  const student = STUDENTS[currentIndex];

  if (!student) return;

  const c = counts();
  const status = statusOf(student.roll);

  $("#seqPosition").textContent =
    `Student ${currentIndex + 1} of ${STUDENTS.length}`;

  $("#seqRoll").textContent = student.roll;
  $("#seqName").textContent = student.name;
  $("#seqStatus").textContent = status || "Not marked";

  $("#seqStatus").className =
    "status " + status.toLowerCase();

  $("#seqBack").disabled = currentIndex === 0;

  $("#seqNext").textContent =
    currentIndex === STUDENTS.length - 1
      ? "Last student"
      : "Next / Skip";

  $("#seqProgress").textContent =
    `${c.present + c.absent} of ${c.total} marked`;

  $("#seqPresent").disabled = status === "Present";
  $("#seqAbsent").disabled = status === "Absent";
}

function markSequential(status) {
  const student = STUDENTS[currentIndex];
  if (!student) return;

  dateRecord()[student.roll] = status;
  saveState();

  const next = nextUnmarkedIndex(currentIndex + 1);

  if (next !== -1) {
    currentIndex = next;
  } else {
    currentIndex = STUDENTS.length - 1;
  }

  render();
}

// ==========================================
// STUDENT LIST
// ==========================================

function renderList() {
  const record = dateRecord();

  $("#studentList").innerHTML = STUDENTS.map((student, index) => {
    const status = record[student.roll] || "Pending";

    return `
      <div class="student-row">
        <span class="list-index">${index + 1}</span>
        <div class="student-info">
          <b>${esc(student.name)}</b>
          <small>Roll ${esc(student.roll)}</small>
        </div>
        <span class="status ${status.toLowerCase()}">
          ${status}
        </span>
      </div>
    `;
  }).join("");
}

// ==========================================
// RENDER EVERYTHING
// ==========================================

function render() {
  updateDateDisplay();
  renderStats();
  renderManual();
  renderSequential();
  renderList();
}

// ==========================================
// MODE SWITCHING
// ==========================================

function switchMode(mode) {
  document.querySelectorAll(".tab").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.mode === mode
    );
  });

  $("#manualPanel").hidden = mode !== "manual";
  $("#sequentialPanel").hidden = mode !== "sequential";
  $("#listPanel").hidden = mode !== "list";
}

// ==========================================
// FINISH ATTENDANCE
// ==========================================

function finishAttendance() {
  const c = counts();

  if (c.unmarked === 0) {
    alert("All students are already marked.");
    return;
  }

  const date = formatReportDate($("#attendanceDate").value);

  if (!confirm(
    `Mark all ${c.unmarked} pending students as ABSENT for ${date}?`
  )) return;

  const record = dateRecord();

  STUDENTS.forEach(student => {
    if (!record[student.roll]) {
      record[student.roll] = "Absent";
    }
  });

  saveState();
  render();

  alert("Attendance completed successfully.");
}

// ==========================================
// PRESENT-ONLY REPORT
// ==========================================

function reportText() {
  const record = dateRecord();
  const date = formatReportDate($("#attendanceDate").value);

  const present = STUDENTS.filter(
    student => record[student.roll] === "Present"
  );

  const lines = [
    `Today's (${date}) Attendance Report`,
    "",
    "Present List"
  ];

  if (present.length === 0) {
    lines.push("No students marked present.");
  } else {
    present.forEach((student, index) => {
      lines.push(
        `${index + 1}.)${formatStudentName(student.name)}`
      );
    });
  }

  return lines.join("\n");
}

async function shareReport() {
  const text = reportText();

  if (navigator.share) {
    try {
      await navigator.share({
        title: "Attendance Report",
        text
      });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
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
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();

      const copied = document.execCommand("copy");
      textarea.remove();

      if (!copied) throw new Error("Copy failed");
    }

    alert("Present list copied successfully.");
  } catch (error) {
    alert("Copy failed. Please try Share report instead.");
    console.error(error);
  }
}

// ==========================================
// CSV EXPORT
// ==========================================

function exportCSV() {
  const rawDate = $("#attendanceDate").value;
  const record = dateRecord();

  const rows = [
    ["Date", "Registration Number", "Student Name", "Status"],
    ...STUDENTS.map(student => [
      formatReportDate(rawDate),
      student.roll,
      student.name,
      record[student.roll] || "Not marked"
    ])
  ];

  const csv = rows.map(row =>
    row.map(value =>
      '"' + String(value).replace(/"/g, '""') + '"'
    ).join(",")
  ).join("\r\n");

  const blob = new Blob(
    ["\ufeff" + csv],
    {type: "text/csv;charset=utf-8"}
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `attendance-${rawDate}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ==========================================
// CLEAR SELECTED DATE
// ==========================================

function resetDay() {
  const date = $("#attendanceDate").value;

  if (!confirm(
    `Clear all attendance marks for ${formatReportDate(date)}?`
  )) return;

  delete state.records[date];
  saveState();

  typed = "";
  $("#rollInput").value = "";
  currentIndex = 0;

  render();
}

// ==========================================
// EVENT LISTENERS
// ==========================================

// Tabs and keypad
document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.key) {
    keypadPress(button.dataset.key);
  }

  if (button.dataset.mode) {
    switchMode(button.dataset.mode);
  }
});

// Manual buttons
$("#manualPresent").addEventListener("click", () => {
  markManual("Present");
});

$("#manualAbsent").addEventListener("click", () => {
  markManual("Absent");
});

// Sequential buttons
$("#seqPresent").addEventListener("click", () => {
  markSequential("Present");
});

$("#seqAbsent").addEventListener("click", () => {
  markSequential("Absent");
});

$("#seqBack").addEventListener("click", () => {
  currentIndex = Math.max(0, currentIndex - 1);
  render();
});

$("#seqNext").addEventListener("click", () => {
  currentIndex = Math.min(
    STUDENTS.length - 1,
    currentIndex + 1
  );
  render();
});

// Other actions
$("#finishBtn").addEventListener("click", finishAttendance);
$("#shareBtn").addEventListener("click", shareReport);
$("#copyBtn").addEventListener("click", copyReport);
$("#csvBtn").addEventListener("click", exportCSV);
$("#resetBtn").addEventListener("click", resetDay);

// Manual typing
$("#rollInput").addEventListener("input", event => {
  typed = event.target.value.replace(/\D/g, "").slice(0, 4);
  event.target.value = typed;
  renderManual();
});

$("#rollInput").addEventListener("keydown", event => {
  if (event.key === "Enter") {
    renderManual();
  }
});

// Date change: update weekday and attendance for that date.
$("#attendanceDate").addEventListener("change", () => {
  if (!$("#attendanceDate").value) {
    $("#attendanceDate").value = today();
  }

  currentIndex = nextUnmarkedIndex(0);

  if (currentIndex === -1) currentIndex = 0;

  render();
  switchMode("sequential");
});

// ==========================================
// APP START
// ==========================================

// Set today's date BEFORE loading attendance.
$("#attendanceDate").value = today();

// Start at first pending student.
currentIndex = nextUnmarkedIndex(0);
if (currentIndex === -1) currentIndex = 0;

// Start with One by one mode.
render();
switchMode("sequential");

// If the page is reopened after midnight,
// update the date only when it was still set to yesterday's today.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && $("#attendanceDate").value === window.appOpenedDate) {
    const newDate = today();

    if ($("#attendanceDate").value !== newDate) {
      $("#attendanceDate").value = newDate;
      currentIndex = nextUnmarkedIndex(0);
      if (currentIndex === -1) currentIndex = 0;
      render();
    }
  }
});

window.appOpenedDate = today();

// ==========================================
// OFFLINE SUPPORT
// ==========================================

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => console.error("Offline setup error:", error));
  });
}
