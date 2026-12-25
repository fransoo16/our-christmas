/* ORIGINAL YEARS COUNTER — copied verbatim from the previous ALINA project (old index.html). DO NOT EDIT. */
const startDate=new Date(2024,11,30,0,0,0); // 30/12/2024
function updateCounter(){
  const now=new Date();
  let years=now.getFullYear()-startDate.getFullYear();
  let months=now.getMonth()-startDate.getMonth();
  let days=now.getDate()-startDate.getDate();
  let hours=now.getHours()-startDate.getHours();
  let mins=now.getMinutes()-startDate.getMinutes();
  let secs=now.getSeconds()-startDate.getSeconds();
  if(secs<0){secs+=60;mins--;}
  if(mins<0){mins+=60;hours--;}
  if(hours<0){hours+=24;days--;}
  if(days<0){
    const prevMonth=new Date(now.getFullYear(),now.getMonth(),0);
    days+=prevMonth.getDate();
    months--;
  }
  if(months<0){months+=12;years--;}
  document.getElementById('c-years').textContent=years;
  document.getElementById('c-months').textContent=months;
  document.getElementById('c-days').textContent=days;
  document.getElementById('c-hours').textContent=String(hours).padStart(2,'0');
  document.getElementById('c-mins').textContent=String(mins).padStart(2,'0');
  document.getElementById('c-secs').textContent=String(secs).padStart(2,'0');
}
setInterval(updateCounter,1000);
updateCounter();
