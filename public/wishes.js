import {hitFish,publicWishes} from './scene.js?v=20261222';
const canvas=document.querySelector('#river'),tip=document.querySelector('#fishTip'),floating=document.querySelector('#floatingWish');
let pointer=null,shown=null,previous=null,hideTimer;
function label(el,fish){
 const title=document.createElement('strong'),text=document.createElement('span');
 title.textContent='✦ คำอธิษฐาน';text.textContent=fish.wish;
 el.replaceChildren(title,text);
}
function hideTip(){tip.hidden=true;shown=null;}
canvas.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch')return;
 pointer={x:e.clientX,y:e.clientY};
});
canvas.addEventListener('pointerleave',()=>{pointer=null;hideTip();});
setInterval(()=>{
 if(!pointer||document.hidden){hideTip();return;}
 const fish=hitFish(pointer.x,pointer.y);
 canvas.style.cursor=fish?'pointer':'default';
 if(!fish?.wish){hideTip();return;}
 if(shown!==fish.id){label(tip,fish);shown=fish.id;}
 tip.hidden=false;
 const r=tip.getBoundingClientRect();
 tip.style.left=Math.max(8,Math.min(innerWidth-r.width-8,pointer.x+14))+'px';
 tip.style.top=Math.max(8,Math.min(innerHeight-r.height-8,pointer.y-r.height-12))+'px';
},80);
function schedule(){setTimeout(show,9000+Math.random()*7000);}
function show(){
 if(!document.hidden&&!document.querySelector('dialog[open]')){
  const wishes=publicWishes().filter(w=>w.id!==previous);
  if(wishes.length){
   const fish=wishes[Math.floor(Math.random()*wishes.length)];
   previous=fish.id;label(floating,fish);floating.hidden=false;
   clearTimeout(hideTimer);hideTimer=setTimeout(()=>floating.hidden=true,5000);
  }
 }
 schedule();
}
schedule();
