const $=s=>document.querySelector(s);
const titles={overview:'ภาพรวม',users:'ผู้ใช้',wallet:'กระเป๋าเหรียญ',species:'สัตว์น้ำและราคา',ledger:'ธุรกรรม',river:'ติดตามแม่น้ำ',wishes:'คำอธิษฐาน'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=n=>new Date(Number(n)).toLocaleString('th-TH');
let data,section='overview';
async function api(body){
 const r=await fetch('/api/admin',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
 const j=await r.json();if(!r.ok)throw Error(j.error||'ไม่มีสิทธิ์');return j;
}
function status(s){$('#status').textContent=s;}
async function load(){
 try{data=await api();status('ข้อมูลล่าสุด · '+new Date().toLocaleTimeString('th-TH'));render();}
 catch(e){status('กรุณาเข้าสู่ระบบด้วยบัญชี Admin เพื่อใช้งาน');$('#dashContent').innerHTML='<a href="/">กลับไปเข้าสู่ระบบ</a>';document.querySelectorAll('[data-section]').forEach(b=>b.disabled=true);}
}
async function act(body){try{await api(body);await load();status('บันทึกสำเร็จ');}catch(e){status(e.message);}}
function table(headers,rows){return '<div class="dash-card"><table class="dash-table"><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+(rows.join('')||'<tr><td>ไม่มีรายการ</td></tr>')+'</tbody></table></div>';}
const row=(...cells)=>'<tr>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
function render(){
 if(!data)return;
 $('#dashTitle').textContent=titles[section];
 document.querySelectorAll('[data-section]').forEach(b=>{b.disabled=false;b.setAttribute('aria-current',b.dataset.section===section?'page':'false');});
 let html='';
 if(section==='overview'){
  html='<div class="stats-grid">'+[['ผู้ใช้',data.stats.users],['ปล่อยทั้งหมด',data.stats.releases],['ในแม่น้ำ',data.stats.active]].map(([l,v])=>'<div class="stat-card">'+l+'<strong>'+Number(v).toLocaleString('th-TH')+'</strong></div>').join('')+'</div><div class="dash-card">เลือกหมวดหมู่ด้านซ้ายเพื่อจัดการข้อมูล</div>';
 }else if(section==='users'){
  html=table(['ชื่อผู้ใช้','เหรียญ','สถานะ','จัดการ'],data.users.map(u=>row(esc(u.username)+(u.admin?' · Admin':''),u.coins,u.disabled?'ระงับ':'ใช้งาน','<button data-user="'+u.id+'">'+(u.disabled?'เปิดบัญชี':'ระงับ')+'</button>')));
 }else if(section==='wallet'){
  html='<div class="dash-card"><form id="walletForm" class="dash-form"><label class="field">ผู้ใช้<select name="id">'+data.users.map(u=>'<option value="'+u.id+'">'+esc(u.username)+' · '+u.coins+' ◈</option>').join('')+'</select></label><label class="field">จำนวนเหรียญ (ติดลบเพื่อหัก)<input name="amount" type="number" required min="-1000000" max="1000000"></label><button class="primary">ปรับยอดเหรียญ</button></form></div>';
 }else if(section==='species'){
  html='<div class="dash-card"><form id="speciesForm" class="dash-form"><input name="id" type="hidden"><label class="field">ชื่อ<input name="name" required maxlength="40"></label><label class="field">ราคา<input name="price" type="number" min="1" max="100000" required></label><label class="field">เวลาในแม่น้ำ (นาทีจริง)<input name="duration_minutes" type="number" min="1" max="10080" value="60" required><small>มีผลกับสัตว์ที่ปล่อยหลังบันทึก</small></label><label class="field">สี<input name="color" type="color" value="#f48b56"></label><label class="check"><input name="active" type="checkbox" checked> เปิดขาย</label><div class="dash-actions"><button class="primary">บันทึก</button><button type="reset" class="secondary">เพิ่มรายการใหม่</button></div></form></div>'+
  table(['สัตว์น้ำ','ราคา','เวลา (นาที)','สถานะ','จัดการ'],data.species.map(s=>row(esc(s.name),s.price,s.duration_minutes??60,s.active?'เปิดขาย':'เลิกขาย','<button data-edit="'+s.id+'">แก้ไข</button>')));
 }else if(section==='ledger'){
  html=table(['รายการ','เหรียญ','เวลา'],data.ledger.map(l=>row(esc(l.detail),l.amount,date(l.created))));
 }else{
  const rows=section==='river'?data.releases.filter(r=>Number(r.expires)>Date.now()&&!r.hidden):data.releases;
  html=table(['รายการ','คำอธิษฐาน','เวลา','จัดการ'],rows.map(r=>row('#'+r.id,esc(r.wish),date(r.created),'<button data-hide="'+r.id+'">'+(r.hidden?'แสดง':'ซ่อน')+'</button>')));
 }
 $('#dashContent').innerHTML=html;
 $('#walletForm')?.addEventListener('submit',e=>{e.preventDefault();let f=new FormData(e.target);act({action:'wallet',id:Number(f.get('id')),amount:Number(f.get('amount'))});});
 $('#speciesForm')?.addEventListener('submit',e=>{e.preventDefault();let f=new FormData(e.target);act({action:'species',id:f.get('id')?Number(f.get('id')):undefined,name:f.get('name'),price:Number(f.get('price')),duration_minutes:Number(f.get('duration_minutes')),color:f.get('color'),active:f.has('active')});});
 document.querySelectorAll('[data-user]').forEach(b=>b.onclick=()=>{let u=data.users.find(u=>u.id==b.dataset.user);act({action:'user',id:u.id,disabled:!u.disabled});});
 document.querySelectorAll('[data-hide]').forEach(b=>b.onclick=()=>{let r=data.releases.find(r=>r.id==b.dataset.hide);act({action:'wish',id:r.id,hidden:!r.hidden});});
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{let s=data.species.find(s=>s.id==b.dataset.edit),f=$('#speciesForm');for(let k of ['id','name','price','color'])f.elements[k].value=s[k];f.elements.duration_minutes.value=s.duration_minutes??60;f.elements.active.checked=!!s.active;f.scrollIntoView();});
}
document.querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>{section=b.dataset.section;render();});
$('#reload').onclick=load;
load();
