import {drawFish} from './fish-art.js?v=20261222';
import {drawBucket,bucketPosition} from './bucket-art.js?v=20261222';
const canvas=document.querySelector('#river'), ctx=canvas.getContext('2d',{alpha:true});
const world=document.createElement('canvas'), g=world.getContext('2d',{alpha:false});
const H=270;
let W=480,rows=[],species=[],held=null,release=null,hits=[],visible=true,frame=0,last=0,dirty=true;
let waterTop=150,waterBottom=238,bucketBottom=237;
let seed=0;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const pick=a=>a[Math.floor(rand()*a.length)];
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));}
function poly(c,points){g.fillStyle=c;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill();}
function oval(c,x,y,rx,ry){for(let j=-ry;j<=ry;j++){let w=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));rect(c,x-w,y+j,w*2+1,1);}}
function tree(x,y,k){
 const R=(c,a,b,w,h)=>rect(c,x+a*k,y+b*k,w*k,h*k);
 R('#563b42',-3,-17,6,19);R('#98604a',-2,-16,2,17);
 R('#634249',-8,-16,5,3);R('#634249',3,-19,5,3);
 for(const [a,b,r] of [[-9,-21,8],[8,-22,8],[0,-28,10]]){
  oval('#164f50',x+a*k,y+b*k,r*k,7*k);
  oval('#247a58',x+(a-1)*k,y+(b-2)*k,r*k,5*k);
  R('#49a65d',a-r+3,b-5,r,2);R('#78c66c',a-3,b-6,5,2);
  for(let n=0;n<7;n++)R(pick(['#2e935b','#51ad61','#368854']),a-r+rand()*r*2,b-4+rand()*7,2,2);
 }
}
function temple(x,y,k){
 const R=(c,a,b,w,h)=>rect(c,x+a*k,y+b*k,w*k,h*k);
 R('#745044',-19,-3,38,5);R('#d39950',-17,-6,34,3);
 R('#a45842',-13,-21,26,15);R('#f4c971',-12,-20,3,14);R('#f4c971',9,-20,3,14);
 R('#58394a',-5,-17,10,11);R('#ffda80',-6,-19,12,2);
 for(let i=0;i<3;i++){
  let b=-22-i*5,w=22-i*5;
  for(let j=0;j<5;j++){R(j===4?'#ffd371':j%2?'#d45840':'#a83e39',-w+j*3,b-j,w*2-j*6,2);}
  R('#f2b552',-w-2,b-2,3,3);R('#f2b552',w,b-2,3,3);
 }
 R('#ffd371',-1,-43,2,8);R('#fff2a7',0,-45,1,3);
}
function prang(x,y,k){
 const R=(c,a,b,w,h)=>rect(c,x+a*k,y+b*k,w*k,h*k);
 R('#744d48',-22,-5,44,7);R('#d18c60',-21,-7,42,4);
 for(let i=0;i<11;i++){
  let w=18-i*1.25,b=-9-i*5;
  R('#794c48',-w,b,w*2,6);R('#cc8155',-w+1,b,w*2-2,4);
  R('#f1b978',-w,b,2*w,1);
  for(let a=-w+3;a<w-2;a+=4){R('#86534a',a,b+1,1,3);R('#f8c384',a+1,b+1,1,2);}
 }
 R('#f4b66b',-2,-66,4,5);R('#ffdb91',-1,-72,2,7);
}
function build(){
 seed=1947;world.width=W;world.height=H;
 const sky=['#2988f5','#3492fa','#419cff','#55a6ff','#6bb2ff','#83bfff','#9ecfff','#b7dcff'];
 sky.forEach((c,i)=>rect(c,0,i*13,W,14));
 for(let i=0;i<Math.ceil(W/19);i++){
  let x=rand()*W,y=9+rand()*65,w=8+rand()*25;
  rect('#a7caff',x,y+3,w,2);rect('#d6e7ff',x+3,y,w-5,3);rect('#f5f5ed',x+7,y-2,w*.45,2);
  if(w>20){rect('#e5efff',x+9,y-5,9,4);rect('#f5f5ed',x+12,y-7,5,3);}
 }
 for(let layer=0;layer<3;layer++){
  let base=101+layer*9,col=['#a5687d','#735e77','#426878'][layer];
  let p=[[0,125]];
  for(let x=0;x<W+20;x+=12)p.push([x,base-8-rand()*(22-layer*5)]);
  p.push([W,125]);poly(col,p);
 }
 rect('#245b59',0,106,W,22);
 for(let x=-8;x<W+15;x+=9+rand()*5)tree(x,112,.55+rand()*.38);
 for(let x=0;x<W;x+=125){
  prang(x+61,111,1.25);temple(x+106,112,.85);
  prang(x+20,112,.52);
 }
 rect('#654b42',0,116,W,9);rect('#bd8651',0,115,W,3);
 rect('#579b45',0,112,W,4);
 for(let x=0;x<W;x+=2){
  let y=111+rand()*5;
  rect(pick(['#76b84e','#99ca57','#398653','#b1d85a']),x,y,2,2);
  if(rand()<.25){rect('#3d884a',x,y-3,1,4);rect(pick(['#f676a7','#ffd56b','#e7a1df','#fff0ac']),x-1,y-4,3,2);}
 }
 rect('#157c91',0,123,W,147);
 const water=['#2086c3','#2496d3','#32a5dd','#42b1e8','#36a8df','#258ed0'];
 for(let y=125;y<H;y+=2){
  rect(y<150?'#459ac2':y<205?'#268fd0':'#167bc6',0,y,W,2);
  for(let x=-10;x<W;x+=5+rand()*11){
   let depth=(y-125)/145;
   rect(pick(water),x,y,3+rand()*(8+depth*12),1+Math.floor(rand()*2));
  }
 }
 // Reflect the far shore in broken horizontal bands.
 for(let y=0;y<62;y+=2){
  let shift=Math.round(Math.sin(y*1.8)*3);
  g.save();g.globalAlpha=.42*(1-y/75);
  g.translate(shift,0);g.scale(1,-1);
  g.drawImage(world,0,123-y-2,W,2,0,-(125+y),W,2);
  g.restore();
 }
 rect('#82dbcb',0,123,W,2);
 for(let i=0;i<W/6;i++)rect('#a7e6cf',rand()*W,125+rand()*4,2+rand()*5,1);
 // Pixel lily pads and lotus flowers along the banks.
 for(let i=0;i<W/23;i++){
  let x=rand()*W,y=131+rand()*13;
  oval('#176f6d',x,y+2,6,2);oval('#4aab60',x,y,6,2);
  rect('#83ca68',x-3,y-1,4,1);rect('#247e59',x+2,y,3,1);
  if(rand()<.45){rect('#d45082',x-2,y-4,5,3);rect('#ff9cb9',x-3,y-5,2,3);rect('#ffd4c9',x,y-7,2,4);}
 }
 // Foreground foliage frames the bank.
 for(let side of [0,1])for(let i=0;i<55;i++){
  let x=side?W-rand()*36:rand()*36,y=230+rand()*47;
  if(y<248 && rand()>.35)continue;
  oval('#174e51',x,y,7,4);oval(pick(['#287a52','#399651','#53ab58']),x,y-2,6,3);
  rect('#78bf62',x-3,y-4,4,1);
  if(rand()<.25){rect('#d85c88',x-2,y-7,4,4);rect('#ffacd0',x-1,y-8,2,3);}
 }
}
function resize(){
 let r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
 W=Math.max(180,Math.min(900,Math.round(H*r.width/r.height)));
 // Match the visible portion of the 16:9 background when cover crops it.
 const cover=Math.max(r.width/1920,r.height/1080),offset=(1080*cover-r.height)/2;
 const dock=document.querySelector('.dock')?.getBoundingClientRect();
 bucketBottom=dock?Math.max(85,Math.min(H-5,(dock.top-r.top)*H/r.height-3)):H-33;
 waterTop=Math.max(24,((1080*.56*cover-offset)/r.height)*H);
 waterBottom=Math.min(H-36,((1080*.84*cover-offset)/r.height)*H);
 if(waterBottom<waterTop+15){waterTop=H*.56;waterBottom=H*.82;}
 canvas.width=W;canvas.height=H;dirty=true;
}
const layoutObserver=new ResizeObserver(resize);
layoutObserver.observe(canvas);
const dock=document.querySelector('.dock');if(dock)layoutObserver.observe(dock);
resize();
export function setRiver(r,s){rows=r;species=s;dirty=true;}
export function publicWishes(){return rows.filter(r=>r.expires>Date.now()&&typeof r.wish==='string'&&r.wish.trim());}
export function setHeld(id){held=species.find(s=>s.id===Number(id))||null;dirty=true;}
export function animateRelease(s){release={start:performance.now(),species:s};dirty=true;}
new IntersectionObserver(e=>{visible=e[0].isIntersecting;}).observe(canvas);
function pixel(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));}
function ellipse(c,x,y,rx,ry){for(let j=-ry;j<=ry;j++){let w=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));pixel(c,x-w,y+j,w*2+1,1);}}
function fish(x,y,s,t,dir=1,scale=1){drawFish(ctx,x,y,s,t,dir,scale);}
// Relative sizes in the river, compressed to keep larger animals visible.
const riverSizes=new Map([
 ['ปลาไหล',.95],['ปลาดุก',.9],['เต่าน้ำ',.85],['ปลาคาร์ป',1],['ปลาทอง',.65],
 ['ซาลาแมนเดอร์',.7],['จระเข้',1.65],['ฉลาม',1.8],['โลมา',1.5],
 ['พญานาค',2],['แองเกอร์ฟิช',.85]
 ,['ม้าน้ำ',.55],['ปลาดาว',.6],['กุ้ง',.5]
]);
function oldFish(x,y,s,t,dir=1,scale=1){
 let kind=(s.species_id||s.id||5)-1,c=s.color||'#e8b34d',tail=Math.round(Math.sin(t*7)*2);
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(dir*scale,scale);
 if(kind===2){
  ellipse('#275b47',0,1,8,4);ellipse(c,0,-1,6,4);pixel('#a8d077',-3,-4,5,2);
  pixel('#407b50',-6,3,4,2);pixel('#407b50',3,3,4,2);pixel('#85b965',7,-1,4,3);pixel('#203a42',9,-1,1,1);
 }else{
  let len=kind===0?11:8;
  pixel('#44515b',-len-5,tail-4,2,8);pixel(c,-len-4,tail-3,3,6);pixel(c,-len-2,tail-1,4,3);
  ellipse('#354750',0,0,len,kind===0?3:5);
  ellipse(c,0,-1,len-1,kind===0?2:4);
  pixel('#f5d899',-len+3,2,len*1.3,2);
  pixel(c,-3,-6,4,2);pixel(c,-2,-7,2,2);
  for(let i=0;i<4;i++){pixel('#f6c979',-len+3+i*3,-2+(i%2),1,1);}
  pixel('#f8e8ba',len-3,-2,2,2);pixel('#273b42',len-2,-2,1,2);
  pixel('#dd8055',0,1,3,2);
 }
 ctx.restore();
}
function oldBucket(t,p){
 let x=W-46,y=H-27+Math.sin(t*2)*.8,tilt=p<1?Math.sin(p*Math.PI):0;
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(-tilt*.8);
 pixel('#583b39',-21,-11,39,29);pixel('#a66136',-19,-10,35,26);
 for(let i=0;i<6;i++){pixel('#d48a45',-17+i*5,-8,3,23);pixel('#784634',-15+i*5,-8,1,23);}
 pixel('#46616a',-20,-4,38,3);pixel('#91abb0',-20,-4,38,1);
 pixel('#46616a',-18,11,34,3);ellipse('#583b39',-2,-12,22,6);
 ellipse('#5ecbd1',-2,-13,19,4);pixel('#b5efe0',-13,-14,10,1);
 if(held&&!(p>.3&&p<.9))fish(-1,-15,held,t,1,.8);
 pixel('#65433d',13,2,7,15);pixel('#d58b60',15,1,7,13);pixel('#efb37d',16,1,4,8);
 pixel('#307966',19,12,9,15);pixel('#68a879',20,12,3,15);
 ctx.restore();
}
function draw(now){
 requestAnimationFrame(draw);
 if(!visible||document.hidden||now-last<33)return;
 last=now;let t=now/1000;
 ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,W,H);hits=[];
 for(let i=0;i<18;i++){
  let x=(i*67+t*(3+i%3)+W)%W,y=145+(i*23)%115;
  pixel('#73d2ca',x,y,3+i%5,1);
 }
 rows.forEach(r=>{
  if(r.expires<=Date.now())return;
  let a=(Date.now()/1000)*( .20+(r.id%4)*.025)+r.id*2.399;
  let x=W*.5+Math.sin(a)*W*.37;
  let y=waterTop+(waterBottom-waterTop)*(.12+((r.id*31)%100)/125)+Math.sin(a*1.7+r.id)*Math.min(7,(waterBottom-waterTop)*.06);
  let dir=Math.cos(a)>=0?1:-1;
  let depth=.75+(y-waterTop)/Math.max(90,waterBottom-waterTop)*.5;
  let scale=.62*depth*(riverSizes.get(r.name)||1);
  ellipse('#177d91',x,y+4,11*scale,2);
  fish(x,y,r,t+r.id,dir,scale);hits.push({x,y,scale,r});
 });
 let p=release?(now-release.start)/2400:2;
 drawBucket(ctx,W,H,t,p,held,bucketBottom);
 if(release&&p>.28&&p<.7){
  let b=bucketPosition(W,H,bucketBottom),k=(p-.28)/.42,x=(W/2)*(1-k)+W*.53*k,y=(b.y+b.height*.26)*(1-k)+(waterTop+waterBottom)/2*k-Math.sin(k*Math.PI)*15;
  fish(x,y,release.species,t,1,.9);
 }
 if(release&&p>=.7&&p<1){
  let k=(p-.7)/.3,x=W*.53,y=(waterTop+waterBottom)/2;
  ellipse('#85ddd2',x,y,4+k*17,1+k*2);
  for(let i=0;i<8;i++){let a=i*.8;pixel('#b6f1df',x+Math.cos(a)*k*15,y-Math.sin(k*Math.PI)*(4+i),2,2);}
 }
 if(p>=1)release=null;
 frame++;
}
export function hitFish(x,y){
 let r=canvas.getBoundingClientRect(),px=(x-r.left)*W/r.width,py=(y-r.top)*H/r.height;
 return hits.find(h=>Math.abs(h.x-px)<33*h.scale&&Math.abs(h.y-py)<15*h.scale)?.r||null;
}
requestAnimationFrame(draw);
