// -----------------------------
// LOAD DATA FROM LOCALSTORAGE
// -----------------------------
const health = JSON.parse(localStorage.getItem("healthInputs") || "{}");
const history = JSON.parse(localStorage.getItem("periodHistory") || "[]");

// -----------------------------
// HTML ELEMENTS
// -----------------------------
const sugBox = document.getElementById("healthSuggestions");
const tipsBox = document.getElementById("tipsList");

// -----------------------------
// BUILD HEALTH SUGGESTIONS
// -----------------------------
function generateHealthSuggestions() {
    let list = [];

    if (health.BMI) {
        const bmi = Number(health.BMI);

        if (bmi < 18.5) list.push("You appear underweight. A nutrition check may help.");
        if (bmi >= 25) list.push("BMI is slightly high — consider light exercise.");
    }

    // PCOD heuristic
    if (history.length >= 3) {
        let diffs = [];
        for (let i = 1; i < history.length; i++) {
            let d1 = new Date(history[i - 1]);
            let d2 = new Date(history[i]);
            diffs.push((d2 - d1) / 86400000);
        }
        const avg = Math.round(diffs.reduce((a,b)=>a+b) / diffs.length);

        if (avg > 35) list.push("Cycle seems irregular — possible PCOD indicator.");
        if (avg < 20) list.push("Very short cycles — check thyroid or hormone levels.");
    }

    if (list.length === 0) {
        list.push("Everything looks normal. Keep maintaining a healthy routine!");
    }

    sugBox.innerHTML = list.map(i => <li>${i}</li>).join("");
}

// -----------------------------
// BUILD TIPS LIST
// -----------------------------
function loadTips() {
    const tips = [
        "Hydrate 6–8 glasses daily.",
        "Balanced diet with iron & protein.",
        "Light exercise 3–4 times a week.",
        "Track sleep 7–8 hours."
    ];

    tipsBox.innerHTML = tips.map(t => <li>${t}</li>).join("");
}

// -----------------------------
// INIT
// -----------------------------
generateHealthSuggestions();
loadTips();