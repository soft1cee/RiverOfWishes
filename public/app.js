import {setRiver,setHeld,animateRelease,hitFish} from './scene.js?v=20261223';
import {paintFishPreview} from './fish-art.js?v=20261223';
const $=s=>document.querySelector(s), modal=$('#modal'), content=$('#content');
let state={species:[],inventory:[],river:[],user:null},panel='',cart={},timer,wishDraft=null;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>Number(n).toLocaleString('th-TH');
const duration=s=>money(s?.duration_minutes??60)+' นาที';
const date=n=>new Date(n).toLocaleString('th-TH');
function toast(s){$('#toast').textContent=s;$('#toast').style.display='block';clearTimeout(timer);timer=setTimeout(()=>$('#toast').style.display='none',3500)}
async function api(path,data){let r=await fetch('/api/'+path,data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});let j=await r.json();if(!r.ok)throw Error(j.error);return j}
function guard(fn){return async e=>{try{await fn(e)}catch(err){toast(err.message)}}}
async function refresh(){state=await api('state');render();window.dispatchEvent(new CustomEvent('river:account',{detail:state.user}))}
function render(){
 $('#coins b').textContent=state.user?money(state.user.coins):'—';
 $('#account span').textContent=state.user?state.user.username:'เข้าสู่ระบบ';
 $('#account').setAttribute('aria-label',state.user?'บัญชี '+state.user.username:'เข้าสู่ระบบ');
 let old=$('#selected').value;
 $('#selected').innerHTML=state.inventory.length?state.inventory.map(i=>{let s=state.species.find(s=>s.id===i.species_id);return s?'<option value="'+s.id+'">'+esc(s.name)+' × '+i.qty+'</option>':''}).join(''):'<option value="">ยังไม่มีสัตว์น้ำ</option>';
 if([...$('#selected').options].some(o=>o.value===old))$('#selected').value=old;
 updateRiver(state.river);setHeld($('#selected').value);selectedPreview();
}
function selectedPreview(){
 let s=state.species.find(s=>s.id===Number($('#selected').value));
 $('#selectedName').textContent=s?s.name:'เลือกสัตว์น้ำ';
 let c=$('#selectedArt');c.hidden=!s;if(s)paintFishPreview(c,s);
}
function chooseFish(){
 if(!need())return;
 if(panel==='wish'&&$('#wishForm'))wishDraft=Object.fromEntries(new FormData($('#wishForm')));
 let owned=state.inventory.map(i=>({i,s:state.species.find(s=>s.id===i.species_id)})).filter(v=>v.s);
 panel='choose';
 open('เลือกสัตว์น้ำที่จะปล่อย',owned.length?'<div class="fish-grid">'+owned.map(({i,s})=>'<article class="fish-card">'+preview(s)+'<strong>'+esc(s.name)+'</strong><small>มีอยู่ '+money(i.qty)+' ตัว · '+duration(s)+'</small><button class="secondary" data-choose="'+s.id+'">เลือกตัวนี้</button></article>').join('')+'</div>':'<p>กระเป๋ายังว่าง</p><button id="goShop" class="primary">ไปร้านสัตว์น้ำ</button>');
 paintPreviews();
 content.querySelectorAll('[data-choose]').forEach(b=>b.onclick=()=>{$('#selected').value=b.dataset.choose;setHeld(b.dataset.choose);selectedPreview();wish()});
 if($('#goShop'))$('#goShop').onclick=shop;
}
function updateRiver(rows){state.river=rows;setRiver(rows,state.species);$('#liveCount').textContent='● แม่น้ำส่วนกลาง · '+money(rows.length)+' ตัว'}
function open(title,html){
 $('#modalTitle').textContent=title;content.innerHTML=html;modal.dataset.panel=panel;
 const active=({checkout:'shop',choose:'bag',wish:'bag'})[panel]||panel;
 document.querySelectorAll('[data-panel]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.panel===active)));
 if(!modal.open)modal.showModal();
}
modal.addEventListener('close',()=>document.querySelectorAll('[data-panel]').forEach(b=>b.setAttribute('aria-pressed','false')));
function need(){if(state.user)return true;auth(false);toast('เข้าสู่ระบบเพื่อร่วมกิจกรรม');return false}
function auth(register){panel='auth';open(register?'สร้างบัญชี':'เข้าสู่ระบบ','<form id="authForm"><label class="field">ชื่อผู้ใช้<input name="username" required minlength="3" maxlength="24" autocomplete="username"></label><label class="field">รหัสผ่าน<input type="password" name="password" required minlength="8" maxlength="128" autocomplete="'+(register?'new-password':'current-password')+'"></label><button class="primary">'+(register?'สร้างบัญชี · รับ 200 เหรียญ':'เข้าสู่ระบบ')+'</button><button type="button" class="secondary" id="switch">'+(register?'มีบัญชีแล้ว':'สร้างบัญชีใหม่')+'</button></form>');
 $('#switch').onclick=()=>auth(!register);$('#authForm').onsubmit=guard(async e=>{e.preventDefault();await api(register?'register':'login',Object.fromEntries(new FormData(e.target)));await refresh();modal.close();toast('เข้าสู่ระบบแล้ว')});
}
function profile(){if(!state.user)return auth(false);panel='profile';open('บัญชีของฉัน','<div class="stack"><label class="field">ชื่อผู้ใช้<input id="profileName" maxlength="24" value="'+esc(state.user.username)+'"></label><label class="check"><input id="publicName" type="checkbox" '+(state.user.public_name?'checked':'')+'> เปิดเผยชื่อเมื่อปล่อยสัตว์</label><button id="saveProfile" class="primary">บันทึก</button>'+(state.user.admin?'<button id="admin" class="secondary">จัดการเว็บไซต์</button>':'')+'<button id="logout" class="secondary">ออกจากระบบ</button></div>');
 $('#saveProfile').onclick=guard(async()=>{await api('profile',{username:$('#profileName').value,public_name:$('#publicName').checked});await refresh();modal.close();toast('บันทึกแล้ว')});
 $('#logout').onclick=guard(async()=>{await api('logout',{});cart={};wishDraft=null;await refresh();modal.close()});if($('#admin'))$('#admin').onclick=()=>location.href='/admin.html';
}
function preview(s){return '<canvas class="fish-preview" width="128" height="72" data-fish-preview="'+s.id+'" role="img" aria-label="'+esc(s.name)+'"></canvas>'}
function paintPreviews(){content.querySelectorAll('[data-fish-preview]').forEach(c=>paintFishPreview(c,state.species.find(s=>s.id==c.dataset.fishPreview)))}
function shop(){panel='shop';open('ร้านสัตว์น้ำ','<div id="products" class="fish-grid">'+state.species.filter(s=>s.active).map(s=>'<article class="fish-card">'+preview(s)+'<strong>'+esc(s.name)+'</strong><small>◈ '+money(s.price)+' เหรียญ</small><small>อยู่ในแม่น้ำ '+duration(s)+'</small><button class="secondary" data-add="'+s.id+'">+ เพิ่มลงตะกร้า</button></article>').join('')+'</div><div id="cart" class="stack"></div>');
 paintPreviews();
 content.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{let id=b.dataset.add;cart[id]=Math.min(50,(cart[id]||0)+1);drawCart()});drawCart();
}
function drawCart(){let entries=Object.entries(cart).filter(([,q])=>q>0);let total=entries.reduce((a,[id,q])=>a+(state.species.find(s=>s.id==id)?.price||0)*q,0);
 $('#cart').innerHTML='<h3>ตะกร้า</h3>'+entries.map(([id,q])=>{let s=state.species.find(s=>s.id==id);return s?'<div class="fish-row">'+preview(s)+'<div><strong>'+esc(s.name)+' × '+q+'</strong><br><small>อยู่ในแม่น้ำ '+duration(s)+' ต่อตัว</small></div><button class="secondary" data-minus="'+id+'" aria-label="ลดจำนวน '+esc(s.name)+'">−</button></div>':''}).join('')+'<strong>รวม ◈ '+money(total)+'</strong><button class="primary" id="checkout" '+(!total?'disabled':'')+'>ตรวจสอบการซื้อ</button>';
 paintPreviews();
 content.querySelectorAll('[data-minus]').forEach(b=>b.onclick=()=>{cart[b.dataset.minus]--;drawCart()});
 $('#checkout').onclick=()=>{if(!need())return;panel='checkout';open('ยืนยันการซื้อ','<div class="stack">'+entries.map(([id,q])=>{let s=state.species.find(s=>s.id==id);return s?'<div class="fish-row">'+preview(s)+'<div><strong>'+esc(s.name)+' × '+q+'</strong><br><small>'+duration(s)+' ต่อตัว · ◈ '+money(s.price*q)+'</small></div></div>':''}).join('')+'<strong>รวม ◈ '+money(total)+'</strong><button class="primary" id="confirmBuy">ยืนยันซื้อ</button><button class="secondary" id="backShop">กลับร้านค้า</button></div>');
  paintPreviews();$('#backShop').onclick=shop;
  $('#confirmBuy').onclick=guard(async()=>{let b=$('#confirmBuy');b.disabled=true;try{await api('buy',{items:entries.map(([id,qty])=>({id:Number(id),qty}))});cart={};await refresh();modal.close();toast('ซื้อสัตว์น้ำสำเร็จ')}finally{b.disabled=false}});
 };
}
function bag(){if(!need())return;panel='bag';let owned=state.inventory.map(i=>({i,s:state.species.find(s=>s.id===i.species_id)})).filter(v=>v.s);
 open('กระเป๋าสัตว์น้ำ',owned.length?'<div class="fish-grid">'+owned.map(({i,s})=>'<article class="fish-card">'+preview(s)+'<strong>'+esc(s.name)+'</strong><small>มีอยู่ '+money(i.qty)+' ตัว · '+duration(s)+'</small><button class="secondary" data-pick="'+s.id+'">เลือกปล่อย</button></article>').join('')+'</div>':'<p>กระเป๋ายังว่าง</p><button id="goShop" class="primary">ไปร้านสัตว์น้ำ</button>');
 paintPreviews();
 content.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{$('#selected').value=b.dataset.pick;setHeld(b.dataset.pick);wish()});if($('#goShop'))$('#goShop').onclick=shop;
}
function wish(){if(!need())return;let s=state.species.find(s=>s.id===Number($('#selected').value));if(!s)return bag();panel='wish';
 setHeld(s.id);
 open('คำอธิษฐานก่อนปล่อย','<form id="wishForm"><div class="fish-row">'+preview(s)+'<div><strong>'+esc(s.name)+'</strong><br><small>อยู่ในแม่น้ำ '+duration(s)+'</small></div></div><label class="field">เลือกข้อความสำเร็จรูป<select id="preset"><option value="">เขียนเอง</option><option>ขอให้มีสุขภาพแข็งแรง</option><option>ขอให้ครอบครัวมีความสุข</option><option>ขอให้พบความสงบและความสำเร็จ</option></select></label><label class="field">คำอธิษฐาน<textarea name="wish" maxlength="280" placeholder="เขียนคำอธิษฐานของคุณ"></textarea></label><label class="check"><input type="checkbox" name="show_wish" checked> อนุญาตให้ผู้อื่นอ่านข้อความ</label><label class="check"><input type="checkbox" name="show_name" '+(state.user.public_name?'checked':'')+'> เปิดเผยชื่อ</label><button class="primary">✦ ปล่อยสัตว์น้ำ</button></form>');
 $('#wishForm .fish-row').insertAdjacentHTML('beforeend','<button type="button" class="secondary" id="changeFish">เปลี่ยน</button>');
 $('#changeFish').onclick=chooseFish;
 if(wishDraft){
  let f=$('#wishForm');f.elements.wish.value=wishDraft.wish||'';
  f.elements.show_wish.checked='show_wish' in wishDraft;
  f.elements.show_name.checked='show_name' in wishDraft;
  wishDraft=null;
 }
 paintPreviews();
 $('#preset').onchange=e=>{if(e.target.value)$('[name=wish]').value=e.target.value};
 $('#wishForm').onsubmit=guard(async e=>{e.preventDefault();let form=e.target,b=form.querySelector('button.primary');if(b.disabled)return;b.disabled=true;try{let f=new FormData(form);await api('release',{id:s.id,wish:f.get('wish'),show_wish:f.has('show_wish'),show_name:f.has('show_name')});wishDraft=null;modal.close();animateRelease(s);await refresh();toast('ปล่อยสัตว์น้ำแล้ว · อยู่ในแม่น้ำ '+duration(s))}finally{b.disabled=false}});
}
async function history(){if(!need())return;let h=await api('history');panel='history';open('ประวัติของฉัน','<h3>การปล่อยสัตว์น้ำ</h3><div class="admin-list">'+(h.releases.map(r=>'<div class="row"><div>'+esc(r.name)+'<br><small>'+date(r.created)+'</small><br>'+esc(r.wish)+'</div></div>').join('')||'ยังไม่มีประวัติ')+'</div><h3>กระเป๋าเหรียญ</h3><div class="admin-list">'+(h.ledger.map(l=>'<div class="row"><div>'+esc(l.detail)+'<br><small>'+date(l.created)+'</small></div><b>'+(l.amount>0?'+':'')+l.amount+'</b></div>').join('')||'ยังไม่มีรายการ')+'</div>')}
async function admin(){let a=await api('admin');panel='admin';open('จัดการเว็บไซต์','<p>ผู้ใช้ '+a.stats.users+' · ปล่อยทั้งหมด '+a.stats.releases+' · ในแม่น้ำ '+a.stats.active+'</p><div class="tabs">'+['users','species','ledger','releases'].map((k,i)=>'<button class="secondary" data-tab="'+k+'">'+['ผู้ใช้ / เหรียญ','สัตว์น้ำ','ธุรกรรม','แม่น้ำ / คำอธิษฐาน'][i]+'</button>').join('')+'</div><div id="adminBody"></div>');
 const area=$('#adminBody');async function act(b){await api('admin',b);await refresh();await admin();toast('บันทึกแล้ว')}
 function tab(k){
 if(k==='users'){area.innerHTML=a.users.map(u=>'<div class="row"><span>'+esc(u.username)+' · '+u.coins+' ◈</span><button data-wallet="'+u.id+'">ปรับเหรียญ</button><button data-user="'+u.id+'">'+(u.disabled?'เปิดบัญชี':'ระงับ')+'</button></div>').join('');
 area.querySelectorAll('[data-wallet]').forEach(b=>b.onclick=guard(async()=>{let n=prompt('จำนวนเหรียญ (ติดลบเพื่อหัก)');if(n!==null)await act({action:'wallet',id:b.dataset.wallet,amount:Number(n)})}));
 area.querySelectorAll('[data-user]').forEach(b=>b.onclick=guard(()=>act({action:'user',id:b.dataset.user,disabled:!a.users.find(u=>u.id==b.dataset.user).disabled})));
 }else if(k==='species'){
 area.innerHTML='<form id="speciesForm"><label class="field">ชื่อ<input name="name" required maxlength="40"></label><label class="field">ราคา<input name="price" type="number" min="1" required></label><label class="field">สี<input name="color" type="color" value="#f48b56"></label><label class="check"><input name="active" type="checkbox" checked> เปิดขาย</label><button class="primary">บันทึกสัตว์น้ำ</button></form>'+a.species.map(s=>'<div class="row">'+esc(s.name)+' · '+s.price+' <button data-edit="'+s.id+'">แก้ไข</button><button data-delete="'+s.id+'">เลิกขาย</button></div>').join('');
 let f=$('#speciesForm'),id;f.onsubmit=guard(async e=>{e.preventDefault();let d=new FormData(f);await act({action:'species',id,name:d.get('name'),price:Number(d.get('price')),color:d.get('color'),active:d.has('active')})});
 area.querySelectorAll('[data-delete]').forEach(b=>b.onclick=guard(()=>act({action:'speciesDelete',id:b.dataset.delete})));
 area.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{let s=a.species.find(s=>s.id==b.dataset.edit);id=s.id;f.elements.name.value=s.name;f.elements.price.value=s.price;f.elements.color.value=s.color;f.elements.active.checked=!!s.active;f.scrollIntoView()});
 }else if(k==='ledger')area.innerHTML=a.ledger.map(l=>'<div class="row">'+esc(l.detail)+' · '+l.amount+' ◈ <small>'+date(l.created)+'</small></div>').join('');
 else{area.innerHTML=a.releases.map(r=>'<div class="row"><div>#'+r.id+' '+esc(r.wish)+'<br><small>'+date(r.created)+'</small></div><button data-hide="'+r.id+'">'+(r.hidden?'แสดง':'ซ่อน')+'</button></div>').join('');
 area.querySelectorAll('[data-hide]').forEach(b=>b.onclick=guard(()=>act({action:'wish',id:b.dataset.hide,hidden:!a.releases.find(r=>r.id==b.dataset.hide).hidden})));}
 }
 area.innerHTML='';content.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));tab('users');
}
$('#selected').onchange=e=>{setHeld(e.target.value);selectedPreview()};
$('#chooseFish').onclick=chooseFish;
$('#close').onclick=()=>modal.close();$('#account').onclick=profile;$('#release').onclick=wish;
document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=guard(async()=>{if(b.dataset.panel==='shop')shop();if(b.dataset.panel==='bag')bag();if(b.dataset.panel==='history')await history()}));
$('#river').onclick=e=>{let fish=hitFish(e.clientX,e.clientY);if(fish){panel='fish';open(fish.name,'<p>ผู้ปล่อย · '+esc(fish.owner)+'</p><p>'+esc(fish.wish||'เจ้าของซ่อนคำอธิษฐาน')+'</p><small>อยู่ในแม่น้ำถึง '+date(fish.expires)+'</small>')}};
await refresh().catch(e=>toast(e.message));
if(state.transport==='poll'){
 let polling=false,failures=0,pollTimer;
 async function poll(){
  if(polling||document.hidden)return;
  polling=true;
  try{const data=await api('river');updateRiver(data.river);failures=0}
  catch{$('#liveCount').textContent='● กำลังเชื่อมต่อแม่น้ำอีกครั้ง';failures++}
  finally{polling=false;clearTimeout(pollTimer);pollTimer=setTimeout(poll,Math.min(60000,5000*2**Math.min(failures,4)))}
 }
 pollTimer=setTimeout(poll,5000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){clearTimeout(pollTimer);poll()}});
}else{
 const events=new EventSource('/api/events');events.onmessage=e=>updateRiver(JSON.parse(e.data));
 events.onerror=()=>{$('#liveCount').textContent='● กำลังเชื่อมต่อแม่น้ำอีกครั้ง'};
}
