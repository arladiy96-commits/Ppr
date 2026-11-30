export const roles = {engineer:'Инженер', shift:'Ответственный за смену', admin:'Администратор'};
const clock = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Almaty',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
export function plus(day,n){
  const date = new Date(day+'T12:00:00Z'); date.setUTCDate(date.getUTCDate()+n);
  return date.toISOString().slice(0,10);
}
export function shiftAt(now=new Date()){
  const parts = Object.fromEntries(clock.formatToParts(now).map(p=>[p.type,p.value]));
  const today = [parts.year,parts.month,parts.day].join('-'), hour=Number(parts.hour);
  const day=hour<8?plus(today,-1):today, night=hour<8||hour>=20;
  return {today,day,night,key:day+(night?'N':'D'),name:night?'Ночная':'Дневная',time:night?'20:00 — 08:00':'08:00 — 20:00'};
}
export const categories=['Нории','Вальцовые станки','Рассевы','Шнеки','Другое'];
function seed(s){
  const assets=[
    ['n02','Нория Н-02',0,'Зерноочистительное отделение'],['v04','Станок ВС-04',1,'Размольное отделение'],
    ['r01','Рассев Р-01',2,'Размольное отделение'],['s03','Шнек Ш-03',3,'Приёмное отделение']];
  const rules=[['belt','n02','Проверить ремень',7,-1],['roll','v04','Осмотреть вальцы',3,0],
    ['sieve','r01','Проверить сито',7,0],['drive','s03','Осмотр привода',14,2]];
  return {version:1,assets:assets.map(([id,name,c,place])=>({id,name,category:categories[c],place})),
    rules:rules.map(([id,asset,title,period,offset])=>({id,asset,title,period,due:plus(s.day,offset),slot:'D'})),
    shifts:{},log:[{id:'demo-record',asset:'n02',title:'Проверить ремень',by:'А. Смирнов',at:plus(s.day,-8)+'T06:15:00Z',shift:'Дневная',note:'Осмотр выполнен',signature:''}]};
}
function required(value,label){
  const v=String(value??'').trim(); if(!v||v.length>140)throw Error('Проверь поле «'+label+'»');return v;
}
function change(db,role,op,p,now){
  const s=shiftAt(now);
  if(role==='shift'&&op==='start'){
    if(!db.shifts[s.key]) db.shifts[s.key]={by:required(p.by,'Ответственный'),at:now.toISOString()};
    return;
  }
  if(role==='shift'&&op==='complete'){
    const active=db.shifts[s.key],rule=db.rules.find(r=>r.id===p.id);
    if(!active||p.shiftKey!==s.key||!rule||rule.due!==p.due||rule.due+rule.slot>s.key)throw Error('Смена или задание изменились. Открой задание снова.');
    db.log.unshift({id:crypto.randomUUID(),asset:rule.asset,title:rule.title,by:active.by,at:now.toISOString(),
      shift:s.name,shiftKey:s.key,rule:rule.id,note:String(p.note||'').trim().slice(0,1000),signature:p.signature||''});
    rule.due=plus(s.day,rule.period);return;
  }
  if(!['engineer','admin'].includes(role))throw Error('Операция недоступна');
  if(op==='asset'){
    const name=required(p.name,'Оборудование');
    if(db.assets.some(a=>a.name.toLowerCase()===name.toLowerCase()))throw Error('Такое оборудование уже есть');
    if(!categories.includes(p.category))throw Error('Выбери категорию');
    db.assets.push({id:crypto.randomUUID(),name,category:p.category,place:required(p.place,'Отделение')});return;
  }
  if(op==='rule'){
    const period=Number(p.period);
    if(!Number.isInteger(period)||period<1||period>3650||!db.assets.some(a=>a.id===p.asset)||!/^\d{4}-\d{2}-\d{2}$/.test(p.due)||plus(p.due,0)!==p.due||!['D','N'].includes(p.slot))throw Error('Проверь дату и периодичность');
    db.rules.push({id:crypto.randomUUID(),asset:p.asset,title:required(p.title,'Работа'),period,due:p.due,slot:p.slot});return;
  }
  throw Error('Неизвестное действие');
}
// The UI only calls read() and command(). Each command reads and commits one IndexedDB transaction.
class LocalRepository {
  constructor(){
    this.connection=new Promise((resolve,reject)=>{
      const req=indexedDB.open('ppr-offline-demo',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('data');
      req.onsuccess=()=>resolve(req.result); req.onerror=()=>reject(req.error);
    });
  }
  async transact(action){
    const connection=await this.connection;
    return new Promise((resolve,reject)=>{
      const tx=connection.transaction('data','readwrite'), store=tx.objectStore('data'), req=store.get('state');
      let state,error;
      req.onsuccess=()=>{try{state=req.result||seed(shiftAt());if(action)action(state);if(action||!req.result)store.put(state,'state');}catch(e){error=e;tx.abort();}};
      tx.oncomplete=()=>resolve(state);tx.onabort=()=>reject(error||tx.error||Error('Не удалось сохранить'));
    });
  }
  read(){return this.transact();}
  command(role,op,p){return this.transact(db=>change(db,role,op,p,new Date()));}
}
export const repository = new LocalRepository();
