'use strict';
const $ = (id) => document.getElementById(id);
const dayFmt = new Intl.DateTimeFormat('es-ES', {weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
const shortFmt = new Intl.DateTimeFormat('es-ES', {day:'numeric',month:'short',timeZone:'UTC'});
const weekdayFmt = new Intl.DateTimeFormat('es-ES', {weekday:'short',timeZone:'UTC'});
const local = Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
const base = new Date(Date.UTC(+local.year,+local.month-1,+local.day+1));
const at = (delta) => new Date(base.getTime()+delta*86400000);
const dateKey = (d) => d.toISOString().slice(0,10);
const labels = {mateo:'Mateo',leo:'Leo'};
const duration = {clasico:30,fade:45,barba:20,combo:60};
const booked = [];
let week=0, selectedDay=0, picked=null;
const service=$('servicio'), barber=$('barbero');
for (const [key,select] of [['servicio',service],['barbero',barber]]) {
  const param = new URLSearchParams(location.search).get(key);
  if ([...select.options].some(o=>o.value===param)) select.value=param;
}
function timeLabel(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
function windows(d){
  const weekday=d.getUTCDay();
  if(weekday===0||weekday===1) return [];
  return weekday===6 ? [[600,840],[930,1110]] : [[600,840],[960,1200]];
}
function slots(d) {
  const result=[];
  const number=d.getUTCDate();
  const len=duration[service.value];
  const people=barber.value==='todos' ? Object.keys(labels) : [barber.value];
  for(const [first,last] of windows(d)){
    for(let start=first;start+len<=last;start+=30){
      const possible=people.find(p=>{
        const already=[...booked.filter(b=>b.day===dateKey(d)&&b.person===p), ...[0,1].map(i=>{
          const seed=(number*3+(p==='mateo'?1:5)+i*3)%6;
          const begin=first+seed*30;
          return {start:begin,end:begin+30};
        })];
        return !already.some(b=>start<b.end&&start+len>b.start);
      });
      if(possible) result.push({start, end:start+len, person:possible,day:dateKey(d)});
    }
  }
  return result;
}
function button(text,pressed,onClick){
  const b=document.createElement('button');
  b.type='button'; b.textContent=text; b.setAttribute('aria-pressed', String(pressed));
  b.addEventListener('click',onClick); return b;
}
function summary(){
  $('confirmar').disabled=!picked;
  $('resumen').textContent=picked ? [
    service.selectedOptions[0].text,
    'Con '+labels[picked.person],
    dayFmt.format(at(selectedDay))+' · '+timeLabel(picked.start)
  ].join('\n') : 'Elegí fecha y horario para ver el resumen.';
}
function render(){
  const start=week*7, d=at(selectedDay);
  $('rango').textContent=shortFmt.format(at(start))+' al '+shortFmt.format(at(start+6));
  $('atras').disabled=week===0;
  $('siguiente').disabled=week===3;
  $('fecha').textContent=dayFmt.format(d);
  $('dias').replaceChildren();
  $('horas').replaceChildren();
  for(let i=start;i<start+7;i++){
    const date=at(i);
    const count=slots(date).length;
    const b=button('',i===selectedDay,()=>{selectedDay=i;reset();$('dias').children[i-start].focus();});
    if (!count) b.classList.add('sin-horarios');
    const w=document.createElement('small'); w.textContent=weekdayFmt.format(date);
    const n=document.createElement('b'); n.textContent=date.getUTCDate();
    b.append(w,n);
    b.setAttribute('aria-label',dayFmt.format(date)+' · '+(count ? count+' horarios' : 'Sin horarios'));
    $('dias').append(b);
  }
  const available=slots(d);
  if(available.length===0){
    const p=document.createElement('p');
    p.textContent=windows(d).length ? 'No quedan turnos con esa selección. Probá otra fecha o barbero.' : 'La barbería está cerrada ese día. Elegí otra fecha.';
    $('horas').append(p);
  }
  for(const s of available){
    const b=button(timeLabel(s.start),!!picked&&picked.start===s.start,()=>{
      picked=s;
      for(const option of $('horas').children) option.setAttribute('aria-pressed',String(option===b));
      $('resultado').textContent=''; summary();
    });
    $('horas').append(b);
  }
  summary();
}
function reset(){picked=null;$('resultado').textContent='';render();}
function primerDia(inicio){ return Array.from({length:7},(_,i)=>inicio+i).find(i=>slots(at(i)).length>0) ?? inicio; }
function changeWeek(delta){week+=delta;selectedDay=primerDia(week*7);reset();}
service.addEventListener('change',reset);
barber.addEventListener('change',reset);
$('atras').addEventListener('click',()=>changeWeek(-1));
$('siguiente').addEventListener('click',()=>changeWeek(1));
$('confirmar').addEventListener('click',()=>{
  if(!picked) return;
  const previous=picked;
  booked.push(previous);
  reset();
  $('resultado').textContent='Reserva simulada: '+dayFmt.format(at(selectedDay))+' a las '+timeLabel(previous.start)+' con '+labels[previous.person]+'. No se envió nada.';
});
selectedDay=primerDia(0); render();