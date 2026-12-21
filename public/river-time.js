// Blend adjacent time-of-day paintings over a shared three-minute cycle.
const scene=document.querySelector('.scene');
if(scene){
 const layer=document.createElement('div');
 layer.className='river-time';
 layer.setAttribute('aria-hidden','true');
 const base=new Image(),next=new Image();
 layer.append(base,next);scene.prepend(layer);
 const count=10,interval=180000/count;
 const url=i=>'/river-time/'+String(i%count).padStart(2,'0')+'.webp';
 let index=-1,loaded=false,last=0;
 function tick(now){
  requestAnimationFrame(tick);
  if(document.hidden||now-last<33)return;
  last=now;
  const phase=(Date.now()%180000)/interval,i=Math.floor(phase),f=phase-i;
  if(i!==index){
   index=i;loaded=false;next.style.opacity=0;
   const target=url(i),following=url(i+1);
   base.onload=()=>{if(base.src.endsWith(target)){loaded=true;layer.classList.add('ready')}};
   base.src=target;next.src=following;
  }
  if(loaded&&next.complete&&next.naturalWidth){
   const blend=f*f*(3-2*f);
   next.style.opacity=String(blend);
  }
 }
 requestAnimationFrame(tick);
}
