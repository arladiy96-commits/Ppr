import {esc,button,row,tabs,date,empty,historyRows} from './ui.js';
import {plus,categories} from './data.js';
import {plate} from './art.js';

const illustrations = ['elevator','roller','sieve','drive'];
const image = name => '<img alt="" src="engineer-assets/'+name+'.png">';
const dueKey = rule => rule.due+rule.slot;
const group = (label,content) => content ? '<h2 class="ruled">'+label+'</h2>'+content : '';

export function engineerHeader(){
 return '<header class="eng-brand"><button data-action="roles" aria-label="Инженер · сменить роль">'+image('wheat')+'<span>Мельница ППР<small>Инженер</small></span></button>'+image('mill')+'</header>';
}

function workLine(rule,asset,upcoming){
 const icon=illustrations[categories.indexOf(asset?.category)]||'drive';
 return '<button class="work-line" data-action="task:'+esc(rule.id)+'">'+image(icon)+'<span><strong>'+
 (upcoming?esc(date(rule.due))+' · ':'')+esc(rule.title)+'</strong><small>'+esc(asset?.name)+'</small></span>'+
 (upcoming?'':'<time>'+esc(date(rule.due))+'</time>')+'<i>›</i></button>';
}

export function plan(db,s){
 const rules=[...db.rules].sort((a,b)=>dueKey(a).localeCompare(dueKey(b)));
 const assets=new Map(db.assets.map(a=>[a.id,a]));
 const late=rules.filter(r=>dueKey(r)<s.key);
 const today=rules.filter(r=>r.due===s.day&&dueKey(r)>=s.key);
 const soon=rules.filter(r=>r.due>s.day&&r.due<=plus(s.day,7));
 const done=db.log.filter(e=>e.shiftKey?.slice(0,10)===s.day);
 const lines=(list,upcoming=false)=>list.map(r=>workLine(r,assets.get(r.asset),upcoming)).join('');
 const attention=late.map(r=>'<button class="attention" data-action="task:'+esc(r.id)+'"><span><b>Требует внимания</b><strong>'+esc(r.title)+'</strong><small>'+esc(assets.get(r.asset)?.name)+' · с прошлой смены</small></span><i>›</i></button>').join('');
 return '<section class="agenda"><div class="eng-title"><h1>План работ</h1><p>'+date(s.day)+' · '+esc(s.name.toLowerCase())+' смена</p></div>'+attention+
 group('Сегодня',lines(today)||(!done.length?empty('По плану работ нет'):''))+group('Ближайшие',lines(soon,true))+
 group('Выполнено',done.length?historyRows(done):'')+button('newrule','＋ Назначить работу','eng-primary')+'</section>';
}

export function engineerPassport(db,s,id,tab){
 const a=db.assets.find(item=>item.id===id);
 if(!a)return empty('Станок не найден');
 const rules=db.rules.filter(r=>r.asset===id).sort((a,b)=>dueKey(a).localeCompare(dueKey(b)));
 const next=rules[0], index=categories.indexOf(a.category);
 const art=index===0?image('elevator'):plate(index);
 const events=db.log.filter(e=>e.asset===id).sort((a,b)=>b.at.localeCompare(a.at));
 const history=events.map(e=>'<button class="record" data-action="event:'+esc(e.id)+'"><i aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 10h18"/></svg></i><span><strong>'+esc(date(e.at))+' · '+esc(e.title)+'</strong><small>'+esc(e.by)+' · '+esc(e.shift.toLowerCase())+' смена</small></span><i>›</i></button>').join('');
 return '<div class="asset-mast">'+button('catalog','←　Оборудование','asset-back')+'<div class="asset-id"><h1>'+esc(a.name)+'</h1><p>'+esc(a.place)+'</p></div>'+art+'</div><div class="asset-sheet">'+
 (next?'<button class="next-work" data-action="task:'+esc(next.id)+'"><strong>'+esc(next.title)+'</strong><small>'+(dueKey(next)<s.key?'С прошлой смены':'По плану · '+date(next.due))+'</small></button>':'')+
 tabs({reg:'Регламент',history:'История'},tab)+(tab==='history'?history||empty('История появится после выполнения работ'):rules.map(r=>row('task:'+r.id,r.title,'Каждые '+r.period+' дн.',date(r.due))).join('')+button('newrule:'+id,'+ Назначить работу'))+'</div>';
}
