const $=s=>document.querySelector(s);
const dialog=$('#questScene'),img=$('#questImage'),form=$('#questPrayer');
let timer;
async function request(step,wish){
 const r=await fetch('/api/quest',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({step,wish})});
 const j=await r.json();if(!r.ok)throw Error(j.error||'เกิดข้อผิดพลาด');return j;
}
function prayer(){
 clearTimeout(timer);img.src='https://raw.githubusercontent.com/soft1cee/RiverOfWishes/main/public/quest-prayer.gif?play='+Date.now();
 $('#questStep').textContent='หน้าพระพุทธรูป';
 $('#questSkip').hidden=true;form.hidden=false;
}
$('#dailyQuest').onclick=async()=>{
 try{
  const state=await (await fetch('/api/state')).json();
  if(!state.user){$('#account').click();return}
  const q=await request('status');
  if(q.completed){$('#questStatus').showModal();return}
  form.reset();form.hidden=true;$('#questSkip').hidden=false;
  $('#questStep').textContent='พายเรือข้ามแม่น้ำ';
  img.src='https://raw.githubusercontent.com/soft1cee/RiverOfWishes/main/public/quest-row.gif?play='+Date.now();dialog.showModal();
  timer=setTimeout(prayer,10000);
 }catch(e){alert(e.message)}
};
$('#questSkip').onclick=prayer;
$('#questClose').onclick=()=>dialog.close();
$('#questStatusClose').onclick=()=>$('#questStatus').close();
dialog.addEventListener('close',()=>{clearTimeout(timer);img.removeAttribute('src')});
form.onsubmit=async e=>{
 e.preventDefault();let b=form.querySelector('button');b.disabled=true;
 try{
  await request('complete',new FormData(form).get('wish'));
  dialog.close();location.reload();
 }catch(err){alert(err.message)}finally{b.disabled=false}
};
