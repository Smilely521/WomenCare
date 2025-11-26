const symptomsList = [
  { key: 'Cramps', img: 'assets/images/cramps.png' },
  { key: 'Back Pain', img: 'assets/images/back_pain.png' },
  { key: 'Headache', img: 'assets/images/headache.png (2).jpg' },
  { key: 'Fatigue', img: 'assets/images/fatigue.png' },
  { key: 'Bloating', img: 'assets/images/bloating.png' },
  { key: 'Acne', img: 'assets/images/acne.png' },
  { key: 'Nausea', img: 'assets/images/nausea.png.jpg' },
   { key: 'MoodSwings', img: 'assets/images/mood_swings.png' },
  { key: 'Food Cravings', img: 'assets/images/food_cravings.png' }
];

const grid = document.getElementById('symptomGrid');
const selected = new Set();

symptomsList.forEach(s => {
  const div = document.createElement('div');
  div.className = 'symptom';
  const img = document.createElement('img');
  img.src = s.img;
  img.alt = s.key;
  const label = document.createElement('div');
  label.textContent = s.key;
  div.appendChild(img);
  div.appendChild(label);
  div.addEventListener('click', function(){
    div.classList.toggle('selected');
    if (div.classList.contains('selected')) selected.add(s.key);
    else selected.delete(s.key);
  });
  grid.appendChild(div);
});

document.getElementById('toCalendar').addEventListener('click', function(){
  localStorage.setItem('symptoms', JSON.stringify(Array.from(selected)));
  window.location.href = 'calendar.html';
});