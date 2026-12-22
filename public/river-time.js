// Blend adjacent time-of-day paintings over a shared three-minute cycle.
const scene=document.querySelector('.scene');
if(scene){
 const layer=document.createElement('div');
 layer.className='river-time';
 layer.setAttribute('aria-hidden','true');
 let base=new Image(),next=new Image();
 layer.append(base,next);scene.prepend(layer);
 const count=10,interval=180000/count;
 const url=i=>'/river-time/'+String(i%count).padStart(2,'0')+'.webp?v=20261223';
 const sky=document.createElement('div'),orb=document.createElement('div');
 sky.className='sky-plane';orb.className='celestial';sky.append(orb);layer.append(sky);
 const sun='<svg viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="#f3a735" d="M14 0h4v5h-4zM14 27h4v5h-4zM0 14h5v4H0zM27 14h5v4h-5zM4 4l3 1 3 4-3 1zM23 23l5 3 1 3-5-2zM23 8l4-4 2 2-4 4zM4 26l4-4 3 2-5 5z"/><path fill="#ffbf43" d="M10 6h12v3h3v4h2v8h-3v4H9v-3H6V11h4z"/><path fill="#ffe27a" d="M11 9h10v3h3v8h-4v3H10v-4H8v-7h3z"/></svg>';
 const moon='<svg viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="#a9c7ec" d="M13 3h10v3h-7v4h-4v10h4v5h8v3H12v-3H8v-5H5V11h3V7h5z"/><path fill="#f5e6af" d="M13 5h7v2h-6v4h-3v9h4v4h7v2H12v-3H9v-5H7v-6h3V8h3z"/></svg>';
 let orbKind='';
 function placeSky(){
  const r=scene.getBoundingClientRect(),w=Math.max(r.width,r.height*16/9);
  sky.style.width=w+'px';sky.style.height=w*9/16+'px';
 }
 new ResizeObserver(placeSky).observe(scene);placeSky();
 const clock=document.querySelector('#worldTime'),phaseLabel=document.querySelector('#worldPhase');
 let index=-1,loaded=false,last=0,version=0,minute=-1;
 function updateClock(phase){
  const times=[360,480,600,660,720,960,1080,1200,1440,1680,1800];
  const i=Math.floor(phase),f=phase-i;
  const m=Math.floor(times[i]+(times[i+1]-times[i])*f)%1440;
  const daylight=m>=360&&m<1080;
  const k=daylight?(m-360)/720:((m-1080+1440)%1440)/720;
  const kind=daylight?'sun':'moon';
  if(kind!==orbKind){orb.innerHTML=daylight?sun:moon;orbKind=kind}
  orb.style.left=(8+84*k)+'%';orb.style.top=(31-25*Math.sin(Math.PI*k))+'%';
  orb.style.opacity=String(Math.min(1,.45+Math.sin(Math.PI*k)*4));
  if(m===minute)return;minute=m;
  if(clock)clock.textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  if(phaseLabel)phaseLabel.textContent=m<360?'ยามค่ำ':m<540?'ยามเช้า':m<960?'กลางวัน':m<1140?'ยามเย็น':'ยามค่ำ';
 }
 function tick(now){
  requestAnimationFrame(tick);
  if(document.hidden||now-last<33)return;
  last=now;
  const phase=(Date.now()%180000)/interval,i=Math.floor(phase),f=phase-i;
  updateClock(phase);
  if(i!==index){
   const previous=index;index=i;loaded=false;version++;
   if(previous>=0&&i===(previous+1)%count&&next.complete&&next.naturalWidth){
    [base,next]=[next,base];
    layer.replaceChildren(base,next,sky);
    base.style.opacity=1;next.style.opacity=0;
   }else{next.style.opacity=0}
   const target=url(i),following=url(i+1);
   const current=version;
   base.onload=()=>{if(current===version){loaded=true;layer.classList.add('ready')}};
   if(base.src.endsWith(target)){loaded=base.complete&&!!base.naturalWidth}
   else base.src=target;
   next.src=following;
  }
  if(loaded&&next.complete&&next.naturalWidth){
   const blend=f*f*(3-2*f);
   next.style.opacity=String(blend);
  }
 }
 requestAnimationFrame(tick);
}
