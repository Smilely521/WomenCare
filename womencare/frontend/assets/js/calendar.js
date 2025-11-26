// ---------------------------
// LIGHT TOAST MESSAGE
// ---------------------------
function showToast(msg) {
    const t = document.createElement("div");
    t.textContent = msg;
    t.style.position = "fixed";
    t.style.bottom = "20px";
    t.style.left = "50%";
    t.style.transform = "translateX(-50%)";
    t.style.background = "rgba(255,0,102,0.85)";
    t.style.color = "#fff";
    t.style.padding = "10px 18px";
    t.style.borderRadius = "10px";
    t.style.zIndex = "999999";
    t.style.fontSize = "14px";
    t.style.opacity = "0";
    t.style.transition = "0.3s";

    document.body.appendChild(t);

    setTimeout(() => t.style.opacity = "1", 50);
    setTimeout(() => t.remove(), 1600);
}

// ---------------------------
// BASIC STATE
// ---------------------------
let currentDate = new Date();
let periodHistory = JSON.parse(localStorage.getItem("periodHistory")) || [];

// ---------------------------
// UPDATE MONTH
// ---------------------------
function updateMonthLabel() {
    const months = [
        "January","February","March","April","May","June",
        "July","August","September","October","November","December"
    ];
    document.getElementById("monthLabel").textContent =
        months[currentDate.getMonth()] + " " + currentDate.getFullYear();
}

// ---------------------------
// RENDER CALENDAR
// ---------------------------
function renderCalendar() {

    updateMonthLabel();

    const grid = document.getElementById("daysGrid");
    grid.innerHTML = "";

    const y = currentDate.getFullYear();
    const m = currentDate.getMonth();

    const firstDay = new Date(y, m, 1).getDay();
    const totalDays = new Date(y, m + 1, 0).getDate();

    // blank cells
    for (let i = 0; i < firstDay; i++) {
        const blank = document.createElement("div");
        blank.className = "day-cell blank";
        grid.appendChild(blank);
    }

    // real dates
    for (let d = 1; d <= totalDays; d++) {
        const cell = document.createElement("div");
        cell.className = "day-cell";

        const num = document.createElement("div");
        num.className = "day-number";
        num.textContent = d;
        cell.appendChild(num);

        const dateStr = new Date(y, m, d).toDateString();

        if (periodHistory.includes(dateStr)) {
            cell.classList.add("day-hist");
        }

        cell.onclick = () => {
            if (!periodHistory.includes(dateStr)) {
                periodHistory.push(dateStr);
                if (periodHistory.length > 3) periodHistory.shift();

                localStorage.setItem("periodHistory", JSON.stringify(periodHistory));
                showToast("Saved: " + dateStr);

                renderCalendar();
            }
        };

        grid.appendChild(cell);
    }
}

// ---------------------------
// PREDICT → OPEN SUMMARY PAGE
// ---------------------------
document.getElementById("predictBtn").onclick = () => {
    window.location.href = "summary.html";
};

// ---------------------------
// MONTH NAVIGATION
// ---------------------------
document.getElementById("prevMonthBtn").onclick = () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
};

document.getElementById("nextMonthBtn").onclick = () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
};

// ---------------------------
// CLEAR HISTORY
// ---------------------------
document.getElementById("clearHistoryBtn").onclick = () => {
    periodHistory = [];
    localStorage.setItem("periodHistory", JSON.stringify([]));
    showToast("History Cleared");
    renderCalendar();
};

// ---------------------------
// INITIAL LOAD
// ---------------------------
renderCalendar();