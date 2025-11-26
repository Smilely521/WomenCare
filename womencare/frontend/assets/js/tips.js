const tipsPage = document.getElementById('tipsListPage');
const tipsArr = ['Hydrate 6–8 glasses daily','Balanced diet: protein & iron','Try light exercise 3x/week','Set reminders for medication or tests'];
tipsPage.innerHTML = tipsArr.map(t => '<li>' + t + '</li>').join('');
document.getElementById('backHome').addEventListener('click', function(){ window.location.href='home.html'; });