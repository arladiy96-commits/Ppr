import {button,hero,row,tabs,date,empty,taskRows,historyRows} from './ui.js';
import {plus} from './data.js';
export function plan(db,s,tab){
 const late=db.rules.filter(r=>r.due+r.slot<s.key), today=db.rules.filter(r=>r.due===s.day), soon=db.rules.filter(r=>r.due>s.day&&r.due<=plus(s.day,7)).sort((a,b)=>a.due.localeCompare(b.due));
 const done=db.log.filter(e=>e.shiftKey?.slice(0,10)===s.day);
 const stats='<div class="metrics">'+[[late.length,'Просрочено','late'],[today.length+done.length,'На сегодня','today'],[soon.length,'На 7 дней','soon']].map(([n,label,id])=>'<button data-action="tab:'+id+'" class="'+(id==='late'?'urgent':'')+'"><strong>'+String(n).padStart(2,'0')+'</strong>'+label+'</button>').join('')+'</div>';
 const list=tab==='late'?late:tab==='soon'?soon:[...new Set([...late,...today])];
 return hero('План работ',date(s.day)+' · '+s.name.toLowerCase()+' смена',stats)+tabs({today:'Сегодня',soon:'Ближайшие',late:'Просрочки'},tab)+'<section>'+taskRows(list,db,s)+(tab==='today'&&done.length?'<h2>Выполнено</h2>'+historyRows(done):'')+(!list.length&&!(tab==='today'&&done.length)?empty('Работ в этом списке нет'):'')+button('newrule','+ Назначить работу')+'</section>';
}
