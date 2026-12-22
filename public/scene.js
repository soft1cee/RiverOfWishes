import {drawFish} from './fish-art.js?v=20261223';
import {drawBucket,bucketPosition} from './bucket-art.js?v=20261223';
import {SCENE_HEIGHT,riverLayout,fishPose} from './river-motion.js?v=20261223';

const canvas=document.querySelector('#river');
const ctx=canvas.getContext('2d',{alpha:true});
let layout=riverLayout(480,270,237);
let rows=[],species=[],held=null,release=null,hits=[],ripples=[],visible=true,last=0;

function resize(){
 const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
 const dock=document.querySelector('.dock')?.getBoundingClientRect();
 layout=riverLayout(r.width,r.height,dock?dock.top-r.top:r.height*.9);
 canvas.width=layout.w;canvas.height=SCENE_HEIGHT;
}
const observer=new ResizeObserver(resize);
observer.observe(canvas);
const dock=document.querySelector('.dock');if(dock)observer.observe(dock);
new IntersectionObserver(e=>{visible=e[0].isIntersecting}).observe(canvas);
resize();

export function setRiver(r,s){rows=Array.isArray(r)?r:[];species=Array.isArray(s)?s:[]}
export function publicWishes(){return rows.filter(r=>r.expires>Date.now()&&typeof r.wish==='string'&&r.wish.trim())}
export function setHeld(id){held=species.find(s=>s.id===Number(id))||null}
export function animateRelease(s){release={start:performance.now(),species:s}}

function point(x,y){
 const r=canvas.getBoundingClientRect();
 return {x:(x-r.left)*layout.w/r.width,y:(y-r.top)*layout.h/r.height};
}
canvas.addEventListener('pointerdown',e=>{
 const p=point(e.clientX,e.clientY);
 if(p.y>=layout.waterTop&&p.y<=layout.waterBottom){
  ripples.push({...p,start:performance.now()});if(ripples.length>8)ripples.shift();
 }
});
function pixel(color,x,y,w,h){
 ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));
}
function ring(x,y,rx,ry,color){
 ctx.fillStyle=color;
 for(let j=-Math.floor(ry);j<=ry;j++){
  const w=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));
  pixel(color,x-w,y+j,2*w+1,1);
 }
}
function ripple(x,y,k){
 const rx=3+k*19,ry=1+k*3;
 ctx.save();ctx.globalAlpha=1-k;
 ctx.strokeStyle='#9ce3e1';ctx.lineWidth=1;
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.restore();
}
function draw(now){
 requestAnimationFrame(draw);
 if(!visible||document.hidden||now-last<33)return;
 last=now;
 const {w,h,waterTop,waterBottom,bucketBottom}=layout,t=now/1000,epoch=Date.now();
 ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,w,h);hits=[];
 // Small surface glints stay within the water at every viewport size.
 for(let i=0;i<Math.ceil(w/25);i++){
  const x=(i*67+t*(2+i%3))%w;
  const y=waterTop+((i*23)%(waterBottom-waterTop));
  pixel(i%3?'#72c8d0':'#b0e2dd',x,y,2+i%5,1);
 }
 const poses=[];
 for(const r of rows){
  if(r.expires<=epoch)continue;
  poses.push({r,...fishPose(r,layout,epoch/1000)});
 }
 poses.sort((a,b)=>a.y-b.y);
 for(const p of poses){
  ring(p.x,p.y+4,11*p.scale,2,'#187b91');
  drawFish(ctx,p.x,p.y,p.r,t+p.r.id,p.dir*p.turn,p.scale);
  hits.push(p);
 }
 ripples=ripples.filter(p=>now-p.start<900);
 for(const p of ripples)ripple(p.x,p.y,Math.max(0,(now-p.start)/900));
 const progress=release?(now-release.start)/2400:2;
 drawBucket(ctx,w,h,t,progress,held,bucketBottom);
 if(release&&progress>.28&&progress<.7){
  const b=bucketPosition(w,h,bucketBottom),k=(progress-.28)/.42;
  const x=w/2*(1-k)+w*.53*k;
  const y=(b.y+b.height*.26)*(1-k)+(waterTop+waterBottom)/2*k-Math.sin(k*Math.PI)*15;
  drawFish(ctx,x,y,release.species,t,1,.9);
 }
 if(release&&progress>=.7&&progress<1){
  ripple(w*.53,(waterTop+waterBottom)/2,(progress-.7)/.3);
 }
 if(progress>=1)release=null;
}
export function hitFish(x,y){
 const p=point(x,y);
 return hits.findLast(h=>Math.abs(h.x-p.x)<33*h.scale&&Math.abs(h.y-p.y)<17*h.scale)?.r||null;
}
requestAnimationFrame(draw);
