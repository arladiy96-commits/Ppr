import {hero,taskRows,historyRows,empty,button,field} from './ui.js';
export function shiftView(db,s){
 const active=db.shifts[s.key];
 if(!active)return hero('Приём смены',s.name+' смена · '+s.time)+'<section><form id="start"><label>Дата смены</label><h2>'+new Intl.DateTimeFormat('ru',{day:'numeric',month:'long'}).format(new Date(s.day+'T12:00:00'))+'</h2>'+field('Ответственный','by','text',localStorage.getItem('ppr.by')||'', 'maxlength="100" autocomplete="name"')+'<div class="shift-action"><button class="action" type="submit">Начать смену</button></div></form></section>';
 const open=db.rules.filter(r=>r.due+r.slot<=s.key),late=open.filter(r=>r.due+r.slot<s.key),scheduled=open.filter(r=>r.due+r.slot===s.key),done=db.log.filter(e=>e.shiftKey===s.key),total=open.length+done.length;
 return hero('Работы смены',s.name+' · '+s.time+' · '+active.by,'<p>Выполнено '+done.length+' из '+total+'</p><div class="bar"><span style="width:'+(total?100*done.length/total:0)+'%"></span></div>')+'<section>'+(late.length?'<h2>С прошлой смены</h2>'+taskRows(late,db,s):'')+(scheduled.length?'<h2>По плану</h2>'+taskRows(scheduled,db,s):'')+(!open.length?empty('На эту смену открытых работ нет'):'')+(done.length?'<h2>Выполнено</h2>'+historyRows(done):'')+'</section><div class="shift-action">'+button('scan','Сканировать QR','action')+'</div>';
}
