"use strict";

/* Do not change this key: it preserves existing saved attendance. */
const STORAGE_KEY = "classAttendance_v1";

/* ORIGINAL REPOSITORY ROSTER */
const STUDENTS = [
  {roll:"301",name:"ANISH GOWDA SM"},
  {roll:"302",name:"ARYAN GOWDA N R"},
  {roll:"303",name:"AYUSH R"},
  {roll:"304",name:"BHANUPRAKASH H D"},
  {roll:"305",name:"BHARATH S"},
  {roll:"306",name:"BHAVANI"},
  {roll:"308",name:"CHANDAN K R"},
  {roll:"309",name:"CHETHAN M"},
  {roll:"311",name:"DARSHAN ΝΑΙΚ Κ"},
  {roll:"314",name:"DHANUSH K"},
  {roll:"315",name:"DINESH M"},
  {roll:"317",name:"GANESH S"},
  {roll:"318",name:"GAUTAM M ISHWAR"},
  {roll:"319",name:"HARSHA B T"},
  {roll:"320",name:"HARSHA RG"},
  {roll:"321",name:"HARSHAVARDHAN K"},
  {roll:"324",name:"HEMANTH KG"},
  {roll:"322",name:"HARSHITHGOWDA R K"},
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

let state = loadState();
let currentIndex = 0;
let typed = "";

/* DATE FUNCTIONS */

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

/* LOCAL STORAGE */

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (saved && saved.records &&
        typeof saved.records === "object") {
      return saved;
    }
  } catch (error) {
    console.error("Could not load saved attendance:", error);
  }

  return { records: {} };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    alert("Unable to save attendance. Please check your device storage.");
    console.error(error);
    return false;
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

  if (!saveState()) return;

  render();
}

/* GENERAL HELPERS */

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
    .map(word =>
      word ? word.charAt(0).toUpperCase() + word.slice(1) : ""
    )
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

/* SUMMARY DISPLAY */

function renderStats() {
  const c = counts();
  const completed = c.present + c.absent;
  const percentage = c.total
    ? Math.round((c.present / c.total) * 100)
    : 0;

  $("#totalCount").textContent = c.total;
  $("#presentCount").textContent = c.present;
  $("#presentSmall").textContent = c.present;
  $("#absentCount").textContent = c.absent;
  $("#unmarkedCount").textContent = c.unmarked;

  $("#progressFill").style.width =
    `${c.total ? (completed / c.total) * 100 : 0}%`;

  $("#attendancePercent").textContent = `${percentage}%`;
}

/* MANUAL ATTENDANCE */

function renderManual() {
  const student = studentByRoll(typed.trim());

  if (student) {
    const status = statusOf(student.roll);

    $("#manualResult").innerHTML = `
      <div class="found">
        <div>
          <small>STUDENT FOUND</small>
          <strong>${esc(formatStudentName(student.name))}</strong>
          <span class="roll-found">Registration No. ${esc(student.roll)}</span>
        </div>
        <span class="status ${status ? status.toLowerCase() : "pending"}">
          ${status || "Not marked"}
        </span>
      </div>
    `;
  } else {
    $("#manualResult").innerHTML = `
      <div class="hint">
        ${typed
          ? "No student found with this registration number."
          : "Enter a registration number to find a student."}
      </div>
    `;
  }

  $("#manualPresent").disabled = !student;
  $("#manualAbsent").disabled = !student;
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

  if (!student) {
    alert("Please enter a valid registration number.");
    return;
  }

  setStatus(student.roll, status);
}

/* ONE-BY-ONE ATTENDANCE */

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
  $("#seqName").textContent = formatStudentName(student.name);
  $("#studentAvatar").textContent =
    student.name.trim().charAt(0).toUpperCase();

  $("#seqStatus").textContent = status || "Not marked";
  $("#seqStatus").className =
    `status-badge ${status ? status.toLowerCase() : "pending"}`;

  $("#seqBack").disabled = currentIndex === 0;

  $("#seqNext").textContent =
    currentIndex === STUDENTS.length - 1
      ? "Last student"
      : "Skip / Next →";

  $("#seqProgress").textContent =
    `${c.present + c.absent} of ${c.total} marked`;

  $("#seqPresent").disabled = status === "Present";
  $("#seqAbsent").disabled = status === "Absent";
}

function markSequential(status) {
  const student = STUDENTS[currentIndex];

  if (!student) return;

  dateRecord()[student.roll] = status;

  if (!saveState()) return;

  const next = nextUnmarkedIndex(currentIndex + 1);

  if (next !== -1) {
    currentIndex = next;
  } else {
    currentIndex = STUDENTS.length - 1;
  }

  render();
}

/* STUDENT DIRECTORY */

function renderList() {
  const record = dateRecord();
  const search = ($("#studentSearch").value || "")
    .trim()
    .toLowerCase();

  const filtered = STUDENTS
    .map((student, index) => ({ student, index }))
    .filter(item => {
      const name = item.student.name.toLowerCase();
      const roll = item.student.roll.toLowerCase();

      return name.includes(search) || roll.includes(search);
    });

  if (!filtered.length) {
    $("#studentList").innerHTML =
      `<div class="hint">No matching students found.</div>`;
    return;
  }

  $("#studentList").innerHTML = filtered.map(item => {
    const student = item.student;
    const status = record[student.roll] || "Pending";

    return `
      <div class="student-row">
        <span class="list-index">${item.index + 1}</span>
        <div class="student-info">
          <b>${esc(formatStudentName(student.name))}</b>
          <small>Registration No. ${esc(student.roll)}</small>
        </div>
        <span class="status ${status.toLowerCase()}">${status}</span>
      </div>
    `;
  }).join("");
}

/* MAIN RENDER */

function render() {
  updateDateDisplay();
  renderStats();
  renderManual();
  renderSequential();
  renderList();
}

/* MODE NAVIGATION */

function switchMode(mode) {
  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.mode === mode
    );
  });

  $("#manualPanel").hidden = mode !== "manual";
  $("#sequentialPanel").hidden = mode !== "sequential";
  $("#listPanel").hidden = mode !== "list";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* PREVIOUS AND NEXT */

function goPrevious() {
  if (currentIndex > 0) {
    currentIndex--;
    renderSequential();
  }
}

function skipNext() {
  if (currentIndex < STUDENTS.length - 1) {
    currentIndex++;
    renderSequential();
  }
}

/* FINISH ATTENDANCE */

function finishAttendance() {
  const c = counts();

  if (c.unmarked === 0) {
    alert("All students have already been marked.");
    return;
  }

  const date = formatReportDate($("#attendanceDate").value);

  const confirmed = confirm(
    `There are ${c.unmarked} pending students.\n\n` +
    `Mark all pending students as ABSENT for ${date}?`
  );

  if (!confirmed) return;

  const record = dateRecord();

  STUDENTS.forEach(student => {
    if (!record[student.roll]) {
      record[student.roll] = "Absent";
    }
  });

  if (!saveState()) return;

  render();
  alert("Attendance completed successfully.");
}

/* GET STUDENT GROUPS */

function getAttendanceGroups() {
  const record = dateRecord();

  return {
    present: STUDENTS.filter(
      student => record[student.roll] === "Present"
    ),
    absent: STUDENTS.filter(
      student => record[student.roll] === "Absent"
    )
  };
}

/* COMPLETE REPORT: PRESENT + ABSENT + COUNTS */

function reportText() {
  const groups = getAttendanceGroups();
  const c = counts();
  const date = formatReportDate($("#attendanceDate").value);

  const lines = [
    `Today's (${date}) Attendance Report`,
    "",
    `Total Students: ${c.total}`,
    `Present: ${c.present}`,
    `Absent: ${c.absent}`,
    `Pending: ${c.unmarked}`,
    "",
    "PRESENT LIST"
  ];

  if (groups.present.length === 0) {
    lines.push("No students marked present.");
  } else {
    groups.present.forEach((student, index) => {
      lines.push(
        `${index + 1}.) ${formatStudentName(student.name)}`
      );
    });
  }

  lines.push("", "ABSENT LIST");

  if (groups.absent.length === 0) {
    lines.push("No students marked absent.");
  } else {
    groups.absent.forEach((student, index) => {
      lines.push(
        `${index + 1}.) ${formatStudentName(student.name)}`
      );
    });
  }

  return lines.join("\n");
}

/* PRESENT-ONLY REPORT */

function presentOnlyText() {
  const groups = getAttendanceGroups();
  const date = formatReportDate($("#attendanceDate").value);

  const lines = [
    `Today's (${date}) Present Students`,
    "",
    `Total Present: ${groups.present.length}`,
    "",
    "PRESENT LIST"
  ];

  if (groups.present.length === 0) {
    lines.push("No students marked present.");
  } else {
    groups.present.forEach((student, index) => {
      lines.push(
        `${index + 1}.) ${formatStudentName(student.name)}`
      );
    });
  }

  return lines.join("\n");
}

/* ABSENT-ONLY REPORT */

function absentOnlyText() {
  const groups = getAttendanceGroups();
  const date = formatReportDate($("#attendanceDate").value);

  const lines = [
    `Today's (${date}) Absent Students`,
    "",
    `Total Absent: ${groups.absent.length}`,
    "",
    "ABSENT LIST"
  ];

  if (groups.absent.length === 0) {
    lines.push("No students marked absent.");
  } else {
    groups.absent.forEach((student, index) => {
      lines.push(
        `${index + 1}.) ${formatStudentName(student.name)}`
      );
    });
  }

  return lines.join("\n");
}

/* COPY HELPER */

async function copyText(text, successMessage) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      textarea.style.opacity = "0";

      document.body.appendChild(textarea);
      textarea.select();

      const copied = document.execCommand("copy");
      textarea.remove();

      if (!copied) throw new Error("Copy failed");
    }

    alert(successMessage);
  } catch (error) {
    console.error("Copy error:", error);
    alert("Unable to copy. Please try again.");
  }
}

/* THREE COPY OPTIONS */

function copyPresentOnly() {
  copyText(
    presentOnlyText(),
    "Present students copied successfully!"
  );
}

function copyAbsentOnly() {
  copyText(
    absentOnlyText(),
    "Absent students copied successfully!"
  );
}

function copyBothLists() {
  copyText(
    reportText(),
    "Complete attendance report copied successfully!"
  );
}

/* SHARE COMPLETE REPORT */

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
      console.error("Share error:", error);
    }
  }

  const whatsappUrl =
    "https://wa.me/?text=" + encodeURIComponent(text);

  window.open(whatsappUrl, "_blank");
}

/* CSV EXPORT - REGISTRATION NUMBERS INCLUDED */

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
    { type: "text/csv;charset=utf-8" }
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

/* CLEAR SELECTED DATE */

function resetDay() {
  const date = $("#attendanceDate").value;

  const confirmed = confirm(
    `Clear all attendance marks for ${formatReportDate(date)}?`
  );

  if (!confirmed) return;

  delete state.records[date];

  if (!saveState()) return;

  typed = "";
  $("#rollInput").value = "";
  currentIndex = 0;

  render();
}

/* EVENT LISTENERS */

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

$("#manualPresent").addEventListener("click", () => {
  markManual("Present");
});

$("#manualAbsent").addEventListener("click", () => {
  markManual("Absent");
});

$("#seqPresent").addEventListener("click", () => {
  markSequential("Present");
});

$("#seqAbsent").addEventListener("click", () => {
  markSequential("Absent");
});

$("#seqBack").addEventListener("click", goPrevious);
$("#seqNext").addEventListener("click", skipNext);
$("#finishBtn").addEventListener("click", finishAttendance);
$("#shareBtn").addEventListener("click", shareReport);

$("#copyPresentBtn").addEventListener("click", copyPresentOnly);
$("#copyAbsentBtn").addEventListener("click", copyAbsentOnly);
$("#copyBothBtn").addEventListener("click", copyBothLists);

$("#csvBtn").addEventListener("click", exportCSV);
$("#resetBtn").addEventListener("click", resetDay);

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

$("#studentSearch").addEventListener("input", renderList);

/* DATE CHANGE */

$("#attendanceDate").addEventListener("change", () => {
  if (!$("#attendanceDate").value) {
    $("#attendanceDate").value = today();
  }

  currentIndex = nextUnmarkedIndex(0);
  if (currentIndex === -1) currentIndex = 0;

  render();
  switchMode("sequential");
});

/* START APP */

function startApp() {
  $("#attendanceDate").value = today();

  currentIndex = nextUnmarkedIndex(0);
  if (currentIndex === -1) currentIndex = 0;

  render();
  switchMode("sequential");
}

startApp();

/* AUTOMATIC DATE UPDATE AFTER MIDNIGHT */

let appOpenedDate = today();

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    const newDate = today();

    if (
      $("#attendanceDate").value === appOpenedDate &&
      newDate !== appOpenedDate
    ) {
      $("#attendanceDate").value = newDate;
      appOpenedDate = newDate;

      currentIndex = nextUnmarkedIndex(0);
      if (currentIndex === -1) currentIndex = 0;

      render();
      switchMode("sequential");
    }
  }
});

/* OFFLINE SERVICE WORKER */

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => {
        console.error("Offline setup error:", error);
      });
  });
}
