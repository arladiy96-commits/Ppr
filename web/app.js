import {repository as repo,roles,shiftAt,categories} from './data.js';
import {esc,hero,button,row,tabs,empty,date,field,pick,historyRows} from './ui.js';
import {plan,engineerHeader,engineerPassport} from './engineer.js';
import {shiftView} from './shift.js';
import {adminView} from './admin.js';
import {plate} from './art.js';
const app=document.querySelector('#app'),dlg=document.querySelector('#dlg');
let role=localStorage.getItem('ppr.role')||'engineer',db,s,scanner,scannerSession=0,renderSeq=0;
if(!roles[role])role='engineer';
const home=()=>({engineer:'plan',admin:'admin',shift:'shift'}[role]);
const route=()=>decodeURIComponent(location.hash.slice(1))||home();
function go(path){
 if(route()===path)return render();
 history.pushState({ppr:true},'', '#'+encodeURIComponent(path));render();window.scrollTo(0,0);
}
function back(){
 if(history.state?.ppr)history.back();
 else {history.replaceState(null,'',location.pathname+location.search);render();}
}
function notify(text){const n=document.querySelector('#message');n.textContent=text;clearTimeout(notify.timer);notify.timer=setTimeout(()=>n.textContent='',4000);}
function stopCamera(){scannerSession++;if(scanner){scanner.destroy();scanner=null;}}
dlg.addEventListener('close',stopCamera);
function modal(title,body){if(dlg.open)dlg.close();dlg.innerHTML='<div class="dialog-head"><h2>'+esc(title)+'</h2>'+button('close','×','')+'</div>'+body;dlg.showModal();}
const asset=id=>db.assets.find(a=>a.id===id);
const rule=id=>db.rules.find(r=>r.id===id);
const navIcons={plan:'M3 5h18M3 12h18M3 19h18',catalog:'M3 20V9l7 4V8l7 4V4h4v16z',journal:'M4 4h7l1 2 1-2h7v15h-7l-1 2-1-2H4z',admin:'M4 6h16M4 12h16M4 18h16'};
function nav(page){
 if(role==='shift')return '';
 const links=role==='admin'?{admin:'Управление',catalog:'Оборудование',journal:'Журнал'}:{plan:'План',catalog:'Оборудование',journal:'Журнал'};
 return '<nav>'+Object.entries(links).map(([id,name])=>'<button data-action="'+id+'" class="'+(id===page||(id==='catalog'&&['asset','group'].includes(page))?'on':'')+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="'+navIcons[id]+'"/></svg>'+name+'</button>').join('')+'</nav>';
}
function assetRows(list){return list.map(a=>row('asset:'+a.id,a.name,a.place,db.rules.some(r=>r.asset===a.id&&r.due+r.slot<s.key)?'Просрочено':'')).join('')||empty('Оборудование не найдено');}
function catalog(group){
 const list=group?db.assets.filter(a=>a.category===group):db.assets;
 return hero(group||'Оборудование',group?'Оборудование категории':'Каталог мельницы')+'<section>'+(!group?'<input id="search" type="search" placeholder="Название или номер станка" aria-label="Поиск оборудования">':'')+'<div id="found">'+(group?assetRows(list):categories.filter(c=>list.some(a=>a.category===c)).map(c=>row('group:'+c,c,'',String(list.filter(a=>a.category===c).length))).join(''))+'</div>'+button('newasset','+ Добавить оборудование')+'</section>';
}
function passport(id,tab){
 const a=asset(id);if(!a)return empty('Станок не найден');
 const rules=db.rules.filter(r=>r.asset===id);
 return '<div class="hero portrait">'+button('back','‹ Назад','back')+'<h1>'+esc(a.name)+'</h1><p>'+esc(a.place)+'</p>'+plate(categories.indexOf(a.category))+'</div>'+tabs({reg:'Регламент',history:'История'},tab)+'<section>'+(tab==='history'?historyRows(db.log.filter(e=>e.asset===id)):rules.map(r=>row('task:'+r.id,r.title,'Каждые '+r.period+' дн.',date(r.due))).join('')||empty('Регламент ещё не задан'))+(role!=='shift'?button('newrule:'+id,'+ Назначить работу'):'')+(role==='admin'?button('qr:'+id,'Показать QR-код'):'')+'</section>';
}
function task(id){
 const r=rule(id);if(!r)return empty('Работа не найдена');
 const a=asset(r.asset);
 return hero(r.title,a.name)+'<section>'+row('asset:'+a.id,'Паспорт оборудования',a.place)+'<div class="facts">Плановый срок<b>'+date(r.due)+'</b></div><div class="facts">Смена<b>'+(r.slot==='D'?'Дневная':'Ночная')+'</b></div><div class="facts">Периодичность<b>'+r.period+' дн.</b></div>'+(role==='shift'&&db.shifts[s.key]&&r.due+r.slot<=s.key?button('finish:'+r.id,'Отметить выполнение','action wide'):'')+button('back','‹ Назад')+'</section>';
}
async function render(){
 const seq=++renderSeq;
 try{const state=await repo.read();if(seq!==renderSeq)return;db=state;s=shiftAt();
 let [page,arg,tab]=route().split(':');const allowed=role==='shift'?['shift','task','asset']:role==='engineer'?['plan','catalog','group','asset','task','journal']:['admin','catalog','group','asset','task','journal'];
 if(!allowed.includes(page)||(role==='shift'&&!db.shifts[s.key]))page=home();
 const body=page==='plan'?plan(db,s,arg||'today'):page==='admin'?adminView(db):page==='shift'?shiftView(db,s):page==='catalog'?catalog():page==='group'?catalog(arg):page==='asset'?(role==='engineer'?engineerPassport(db,s,arg,tab||'history'):passport(arg,tab||'reg')):page==='task'?task(arg):hero('Журнал работ','История выполненных ППР')+'<section>'+historyRows(db.log)+'</section>';
 app.className=role==='engineer'?'engineer eng-'+page:'';
 const mast=role==='engineer'?(page==='asset'?'':engineerHeader()):'<header><b><img src="icon.svg" alt="">Мельница<br>ППР</b>'+button('roles',roles[role]+' ⌄','')+'</header>';
 app.innerHTML=mast+body+nav(page);
 }catch(e){app.textContent='Не удалось открыть базу: '+e.message;}
}
function form(title,op,fields,label='Сохранить'){modal(title,'<form data-op="'+op+'">'+fields+'<button class="action wide">'+label+'</button></form>');}
let signature='';
function signPad(){
 const c=dlg.querySelector('canvas'),ctx=c.getContext('2d');let drawing=false;
 const point=e=>{const b=c.getBoundingClientRect();return [(e.clientX-b.left)*c.width/b.width,(e.clientY-b.top)*c.height/b.height];};
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drawing=true;ctx.beginPath();ctx.lineWidth=3;ctx.lineCap='round';ctx.moveTo(...point(e));};
 c.onpointermove=e=>{if(drawing){ctx.lineTo(...point(e));ctx.stroke();signature=c.toDataURL();}};
 c.onpointerup=c.onpointercancel=()=>drawing=false;
}
async function startScan(){
 modal('Сканировать QR','<video muted playsinline></video><p class="scan-status">Открывается камера…</p>'+pick('Или выбрать оборудование','manual',db.assets.map(a=>[a.id,a.name]))+button('manual','Открыть паспорт'));
 const session=++scannerSession;
 try{const {default:QrScanner}=await import('./vendor/qr-scanner.min.js');if(session!==scannerSession)return;
 scanner=new QrScanner(dlg.querySelector('video'),result=>{const id=result.data.replace(/^ppr:/,'');if(asset(id)){dlg.close();go('asset:'+id);}else dlg.querySelector('.scan-status').textContent='Этот код не относится к местной базе';},{returnDetailedScanResult:true,preferredCamera:'environment'});
 await scanner.start();if(session===scannerSession)dlg.querySelector('.scan-status').textContent='Наведи камеру на код оборудования';
 }catch(e){if(session===scannerSession)dlg.querySelector('.scan-status').textContent='Камера недоступна. Проверь разрешение или выбери станок ниже.';}
}
document.addEventListener('click',async e=>{
 const target=e.target.closest('[data-action]');if(!target)return;
 const [act,id]=target.dataset.action.split(':');
 try{
 if(act==='close')return dlg.close();
 if(act==='back')return back();
 if(act==='roles')return modal('Роль на этом устройстве','<p class="hint">Офлайн-режим · демонстрационная база</p>'+Object.entries(roles).map(([id,name])=>button('role:'+id,name+(id===role?' ✓':''),'outline wide rolebtn')).join(''));
 if(act==='role'){if(!roles[id])return;role=id;localStorage.setItem('ppr.role',id);dlg.close();history.replaceState(null,'',location.pathname+location.search);return render();}
 if(act==='tab'){const [p,a]=route().split(':');return go(p==='asset'?'asset:'+a+':'+id:'plan:'+id);}
 if(act==='scan')return startScan();
 if(act==='manual'){const val=dlg.querySelector('select').value;dlg.close();return go('asset:'+val);}
 if(act==='qr'){const a=asset(id);const qr=qrcode(0,'M');qr.addData('ppr:'+id);qr.make();return modal(a.name,'<div class="qr">'+qr.createSvgTag({scalable:true})+'</div><p>'+esc(a.place)+'</p>');}
 if(act==='event'){const v=db.log.find(x=>x.id===id);return modal(v.title,'<p>'+esc(asset(v.asset)?.name)+'</p><p>'+esc(new Date(v.at).toLocaleString('ru',{timeZone:'Asia/Almaty'}))+' · '+esc(v.shift)+' смена</p><strong>'+esc(v.by)+'</strong><p>'+esc(v.note)+'</p>'+(v.signature?'<img class="signature" alt="Подпись исполнителя" src="'+esc(v.signature)+'">':''));}
 if(act==='newasset')return form('Новое оборудование','asset',field('Название и номер','name')+pick('Категория','category',categories.map(c=>[c,c]))+field('Отделение','place'));
 if(act==='newrule'){const list=id?db.assets.filter(a=>a.id===id):db.assets;return form('Назначить работу','rule',pick('Оборудование','asset',list.map(a=>[a.id,a.name]))+field('Название работы','title')+field('Первый срок','due','date',s.day)+pick('Смена','slot',[['D','Дневная'],['N','Ночная']])+field('Повторять через, дней','period','number','7','min="1" max="3650"'));}
 if(act==='finish'){const r=rule(id);signature='';form('Выполнение работы','complete','<p>'+esc(r.title)+' · '+esc(asset(r.asset).name)+'</p><input type="hidden" name="id" value="'+esc(id)+'"><input type="hidden" name="due" value="'+esc(r.due)+'"><input type="hidden" name="shiftKey" value="'+s.key+'"><label>Замечания<textarea name="note" maxlength="1000"></textarea></label><label>Подпись (по желанию)</label><canvas width="600" height="180"></canvas>'+button('clear','Очистить подпись','outline'),'Подтвердить выполнение');signPad();return;}
 if(act==='clear'){e.preventDefault();dlg.querySelector('canvas').getContext('2d').clearRect(0,0,600,180);signature='';return;}
 go(target.dataset.action);
 }catch(err){notify(err.message);}
});
document.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,b=f.querySelector('button[type="submit"],button.action');if(b.disabled)return;b.disabled=true;
 const p=Object.fromEntries(new FormData(f)),op=f.id==='start'?'start':f.dataset.op;
 try{if(op==='complete')p.signature=signature;await repo.command(role,op,p);if(op==='start')localStorage.setItem('ppr.by',p.by);
 if(dlg.open)dlg.close();if(op==='complete')go('shift');await render();notify(op==='start'?'Смена начата':'Сохранено на устройстве');
 }catch(err){notify(err.message);if(dlg.open){let msg=f.querySelector('.error');if(!msg){msg=document.createElement('p');msg.className='error';f.append(msg);}msg.textContent=err.message;}}finally{b.disabled=false;}
});
document.addEventListener('input',e=>{if(e.target.id==='search'){const q=e.target.value.trim().toLowerCase();const found=document.querySelector('#found');found.innerHTML=assetRows(db.assets.filter(a=>(a.name+' '+a.place).toLowerCase().includes(q)));}});
window.onhashchange=()=>{if(dlg.open)dlg.close();render();window.scrollTo(0,0);};
window.pprBack=()=>{if(dlg.open){dlg.close();return true;}if(route()!==home()){back();return true;}return false;};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!dlg.open)render();});
setInterval(()=>{if(s&&shiftAt().key!==s.key){if(dlg.open)dlg.close();render();}},15000);
if('serviceWorker' in navigator&&location.hostname!=='appassets.androidplatform.net')navigator.serviceWorker.register('./sw.js').catch(console.warn);
render();
