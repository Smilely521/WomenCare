// summary.js
// Reads localStorage keys:
//  - periodHistory (array of date strings, either toDateString() or ISO "YYYY-MM-DD")
//  - healthInputs (an object with Age, Height, Weight, Stress Level, etc.) optional
// If you store health under a different key, change STORAGE_HEALTH variable.

const STORAGE_HISTORY = "periodHistory";
const STORAGE_HEALTH = "healthInputs";

function parseDateFlexible(s){
  // handle null
  if(!s) return null;
  // ISO style YYYY-MM-DD or YYYY/MM/DD
  if(typeof s === "string" && s.includes("-") && /^\d{4}-\d{2}-\d{2}/.test(s)){
    return new Date(s);
  }
  // fallback for Date.toDateString() form (e.g. "Wed Nov 12 2025")
  const d = new Date(s);
  if(!isNaN(d)) return d;
  return null;
}

function fmtDate(d){
  if(!d) return "-";
  return d.toISOString().slice(0,10);
}

function avgCycleFromDates(dates){
  if(!Array.isArray(dates)) return null;
  const parsed = dates.map(parseDateFlexible).filter(Boolean).sort((a,b)=>a-b);
  if(parsed.length < 2) return null;
  const diffs = [];
  for(let i=1;i<parsed.length;i++){
    diffs.push(Math.round((parsed[i]-parsed[i-1])/(1000*60*60*24)));
  }
  const avg = Math.round(diffs.reduce((a,b)=>a+b,0)/diffs.length);
  return { avg, diffs, parsed };
}

function adjustPeriodLength(baseLen, health){
  let period = baseLen||5;
  try {
    let bmi = Number(health?.BMI || 0);
    let stress = Number(health?.["Stress Level"] || 0);
    if(bmi && bmi < 18.5) period += 1;
    if(bmi && bmi >= 30) period += 1;
    if(stress >= 4) period += 1;
  } catch(e){}
  return period;
}

function drawGraph(canvas, diffs){
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0,0,w,h);

  if(!diffs || diffs.length===0){
    // draw placeholder
    ctx.fillStyle = "#eee";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("No period intervals to plot (add 2-3 dates in Calendar)", w/2, h/2);
    return;
  }

  const maxVal = Math.max(...diffs, 1);
  const margin = 20;
  const barW = (w - margin*2) / diffs.length * 0.7;
  const gap = ((w - margin*2) - (barW * diffs.length)) / (diffs.length + 1);

  // background grid lines
  ctx.strokeStyle = "rgba(0,0,0,0.06)";
  ctx.beginPath();
  for(let i=0;i<4;i++){
    const y = margin + i*(h - margin*2)/3;
    ctx.moveTo(margin, y);
    ctx.lineTo(w-margin, y);
  }
  ctx.stroke();

  // draw bars
  for(let i=0;i<diffs.length;i++){
    const val = diffs[i];
    const scaled = (val / maxVal) * (h - margin*2);
    const x = margin + gap*(i+1) + barW*i;
    const y = h - margin - scaled;
    // gradient fill
    const g = ctx.createLinearGradient(x, y, x, h-margin);
    g.addColorStop(0, "rgba(255,102,179,0.9)");
    g.addColorStop(1, "rgba(255,204,229,0.6)");
    ctx.fillStyle = g;
    roundRect(ctx, x, y, barW, scaled, 6);
    ctx.fill();

    // label days above
    ctx.fillStyle = "#333";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(val + "d", x + barW/2, y - 8);
  }
}

// small helper to draw rounded rect
function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}

function computeFlags(health, symptoms, avgCycleObj){
  const flags = [];
  const bmiVal = Number(health?.BMI || 0);
  if(bmiVal && bmiVal < 18.5) flags.push("Underweight");
  if(bmiVal && bmiVal >= 30) flags.push("High BMI");

  if(Array.isArray(symptoms)){
    const s = symptoms.map(x=>x.toLowerCase());
    // PCOD signs (very simple heuristic)
    if( (s.includes("acne") || s.includes("irregular cycles") || s.includes("excess hair") || s.includes("weight gain")) &&
        (!avgCycleObj || (avgCycleObj.avg && avgCycleObj.avg > 35)) ){
      flags.push("Possible PCOD signs");
    }
    // Thyroid signs
    if( s.includes("fatigue") || s.includes("cold intolerance") || s.includes("hair loss") || s.includes("weight gain (slow)")){
      flags.push("Possible Thyroid issue");
    }
  }

  // age related irregularity
  if(health?.Age && Number(health.Age) > 40 && (!avgCycleObj || (avgCycleObj.avg && avgCycleObj.avg>35))){
    flags.push("Cycle irregular (consider specialist)");
  }

  return flags;
}

// main render
function renderSummary(){
  const rawHistory = JSON.parse(localStorage.getItem(STORAGE_HISTORY) || "[]");
  const health = JSON.parse(localStorage.getItem(STORAGE_HEALTH) || "{}");
  const symptoms = JSON.parse(localStorage.getItem("symptoms") || "[]");

  // update health UI
  document.getElementById("age").textContent = health.Age || "-";
  document.getElementById("height").textContent = health.Height || "-";
  document.getElementById("weight").textContent = health.Weight || "-";
  document.getElementById("bmi").textContent = health.BMI || "-";

  // show history list (latest up to 5)
  const parsedList = (rawHistory||[]).map(parseDateFlexible).filter(Boolean).sort((a,b)=>b-a);
  const historyBox = document.getElementById("historyBox");
  if(parsedList.length===0){
    historyBox.textContent = "No history selected (click calendar to add your period start dates)";
  } else {
    const items = parsedList.slice(0,5).map(d=>fmtDate(d));
    historyBox.innerHTML = items.join(", ");
  }

  // compute cycles and prediction
  const avgObj = avgCycleFromDates(rawHistory);
  if(!avgObj){
    document.getElementById("avgCycle").textContent = "-";
    document.getElementById("nextPeriod").textContent = "-";
  } else {
    document.getElementById("avgCycle").textContent = avgObj.avg;
    const last = avgObj.parsed[avgObj.parsed.length-1];
    const predicted = new Date(last.getTime() + avgObj.avg*24*60*60*1000);
    document.getElementById("nextPeriod").textContent = fmtDate(predicted);
  }

  // draw graph of diffs
  const canvas = document.getElementById("periodGraph");
  const diffs = avgObj ? avgObj.diffs : [];
  drawGraph(canvas, diffs);

  // compute flags and show doctor button if needed
  const flags = computeFlags(health, symptoms, avgObj);
  if(flags.length){
    const btn = document.getElementById("doctorBtn");
    btn.style.display = "inline-block";
    localStorage.setItem("summaryFlags", JSON.stringify(flags));
  } else {
    document.getElementById("doctorBtn").style.display = "none";
    localStorage.removeItem("summaryFlags");
  }
}

// button link handlers
document.addEventListener("DOMContentLoaded", ()=>{
  document.getElementById("backToCalendar").addEventListener("click", ()=> {
    window.location.href = "calendar.html";
  });
  document.getElementById("startOver").addEventListener("click", ()=>{
    localStorage.removeItem(STORAGE_HISTORY);
    localStorage.removeItem(STORAGE_HEALTH);
    localStorage.removeItem("symptoms");
    localStorage.removeItem("summaryFlags");
    location.reload();
  });
  document.getElementById("doctorBtn").addEventListener("click", ()=>{
    // doctor page reads summaryFlags from localStorage
    window.location.href = "doctor.html";
  });

  renderSummary();
});