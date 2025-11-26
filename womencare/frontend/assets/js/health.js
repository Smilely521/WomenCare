function updateBMI() {
    let h = Number(document.getElementById("height").value);
    let w = Number(document.getElementById("weight").value);

    if (!h || !w) {
        document.getElementById("bmi").value = "";
        return;
    }

    let bmi = (w / ((h/100)**2)).toFixed(1);
    document.getElementById("bmi").value = bmi;
}

document.getElementById("height").addEventListener("input", updateBMI);
document.getElementById("weight").addEventListener("input", updateBMI);

document.getElementById("nextBtn").onclick = () => {
    let data = {
        Age: document.getElementById("age").value,
        Height: document.getElementById("height").value,
        Weight: document.getElementById("weight").value,
        BMI: document.getElementById("bmi").value,
        Stress: document.getElementById("stress").value,
        Sleep: document.getElementById("sleep").value
    };

    localStorage.setItem("healthInputs", JSON.stringify(data));
    window.location.href = "symptoms.html";
};