const $=s=>document.querySelector(s);
const dialog=$('#questScene'),form=$('#questPrayer'),button=$('#dailyQuest'),hint=$('#questHint');
let video=$('#questVideo'),timer,transition=0,lastCheck=0,account=null,resetTimer,checkVersion=0;
async function request(step,wish){
 const r=await fetch('/api/quest',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({step,wish})});
 const j=await r.json();if(!r.ok)throw Error(j.error||'เกิดข้อผิดพลาด');return j;
}
function prayer(){
 clearTimeout(timer);
 const id=++transition, incoming=document.createElement('video');
 incoming.setAttribute('aria-label','ฉากหน้าพระพุทธรูปกลางแจ้ง');
 incoming.className='quest-incoming';incoming.muted=true;incoming.loop=true;incoming.playsInline=true;incoming.preload='auto';
 incoming.oncanplay=()=>{
  if(id!==transition||!dialog.open)return;
  video.after(incoming);
  incoming.play().catch(()=>{});
  requestAnimationFrame(()=>requestAnimationFrame(()=>incoming.classList.add('shown')));
  setTimeout(()=>{
   if(id!==transition||!dialog.open){incoming.remove();return}
   video.pause();video.remove();incoming.id='questVideo';incoming.className='';video=incoming;
  },750);
 };
 incoming.src='/quest-prayer.mp4';incoming.load();
 $('#questStep').textContent='หน้าพระพุทธรูป';
 $('#questSkip').hidden=true;form.hidden=false;
}
function statusHint(completed){
 hint.hidden=!completed;
 if(completed)button.setAttribute('aria-describedby','questHint');
 else button.removeAttribute('aria-describedby');
}
async function checkHint(){
 if(!account||account.admin||Date.now()-lastCheck<30000)return;
 lastCheck=Date.now();
 const version=checkVersion;
 try{
  const q=await request('status');if(version!==checkVersion)return;
  statusHint(!!q.completed);clearTimeout(resetTimer);
  if(q.completed&&q.reset_at)resetTimer=setTimeout(()=>{lastCheck=0;statusHint(false);checkHint()},Math.min(2147483647,Math.max(1000,Date.parse(q.reset_at)-Date.now()+500)));
 }catch{if(version===checkVersion){lastCheck=0;statusHint(false)}}
}
window.addEventListener('river:account',e=>{
 const changed=account?.id!==e.detail?.id||account?.admin!==e.detail?.admin;
 account=e.detail;
 if(changed){checkVersion++;lastCheck=0;clearTimeout(resetTimer);statusHint(false);checkHint()}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){lastCheck=0;checkHint()}});
button.addEventListener('pointerenter',checkHint);
button.addEventListener('focus',checkHint);
button.onclick=async()=>{
 try{
  const state=await (await fetch('/api/state')).json();
  if(!state.user){$('#account').click();return}
  const q=await request('status');
  statusHint(!!q.completed);lastCheck=Date.now();
  if(q.completed){$('#questStatus').showModal();return}
  form.reset();form.hidden=true;$('#questSkip').hidden=false;
  $('#questStep').textContent='พายเรือข้ามแม่น้ำ';
  video.src='/quest-row.mp4';video.loop=false;video.load();dialog.showModal();
  video.play().catch(()=>{});
  video.onended=prayer;
  timer=setTimeout(()=>{if(!video.ended)prayer()},12000);
 }catch(e){alert(e.message)}
};
$('#questSkip').onclick=prayer;
$('#questClose').onclick=()=>dialog.close();
$('#questStatusClose').onclick=()=>$('#questStatus').close();
dialog.addEventListener('close',()=>{
 clearTimeout(timer);transition++;
 dialog.querySelectorAll('.quest-incoming').forEach(el=>{el.pause();el.remove()});
 video.pause();video.removeAttribute('src');video.load();video.onended=null;
});
form.onsubmit=async e=>{
 e.preventDefault();let b=form.querySelector('button');b.disabled=true;
 try{
  await request('complete',new FormData(form).get('wish'));
  dialog.close();location.reload();
 }catch(err){alert(err.message)}finally{b.disabled=false}
};
