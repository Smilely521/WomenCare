const saveBtn = document.getElementById('saveHistory');
const clearBtn = document.getElementById('clearHistory');

function readDates() {
  const d1 = document.getElementById('h1').value;
  const d2 = document.getElementById('h2').value;
  const d3 = document.getElementById('h3').value;
  // keep only provided ones, oldest first expected
  const arr = [];
  if (d1) arr.push(d1);
  if (d2) arr.push(d2);
  if (d3) arr.push(d3);
  return arr;
}

saveBtn.addEventListener('click', () => {
  const arr = readDates();
  if (arr.length < 2) { alert('Please provide at least 2 dates for prediction.'); return; }
  // ensure ISO format; save to localStorage
  localStorage.setItem('periodHistory', JSON.stringify(arr));
  // go to summary
  window.location.href = 'summary.html';
});

clearBtn.addEventListener('click', () => {
  document.getElementById('h1').value = '';
  document.getElementById('h2').value = '';
  document.getElementById('h3').value = '';
  localStorage.removeItem('periodHistory');
  alert('History cleared');
});