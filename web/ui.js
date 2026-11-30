export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const date=d=>new Intl.DateTimeFormat('ru',{day:'numeric',month:'long',timeZone:'Asia/Almaty'}).format(new Date(d.length===10?d+'T12:00:00Z':d));
export const hero=(title,sub='',extra='')=>'<div class="hero"><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p>'+extra+'</div>';
export const button=(action,title,cls='outline wide')=>'<button class="'+cls+'" data-action="'+esc(action)+'">'+esc(title)+'</button>';
export const row=(action,title,detail='',badge='')=>'<button class="row" data-action="'+esc(action)+'"><div><strong>'+esc(title)+'</strong><small>'+esc(detail)+'</small></div><em>'+esc(badge)+'</em><i>›</i></button>';
export const empty=msg=>'<p class="empty">'+esc(msg)+'</p>';
export const tabs=(names,selected)=>'<div class="tabs">'+Object.entries(names).map(([id,name])=>button('tab:'+id,name,id===selected?'on':'')).join('')+'</div>';
export const field=(label,name,type='text',value='',attrs='')=>'<label>'+esc(label)+'<input required name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></label>';
export const pick=(label,name,options)=>'<label>'+esc(label)+'<select name="'+name+'">'+options.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('')+'</select></label>';
export function taskRows(rules,db,s){
 return rules.map(r=>row('task:'+r.id,r.title,db.assets.find(a=>a.id===r.asset)?.name,r.due+r.slot<s.key?'Просрочено':date(r.due)+' · '+(r.slot==='N'?'ночь':'день'))).join('');
}
export function historyRows(events){
 return events.map(e=>row('event:'+e.id,e.title,date(e.at)+' · '+e.by,e.shift)).join('')||empty('Записей пока нет');
}
