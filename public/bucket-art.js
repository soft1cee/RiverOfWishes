import {drawFish} from './fish-art.js?v=20261223';
const art=document.createElement('canvas');art.width=140;art.height=100;
const g=art.getContext('2d');
function poly(c,p){g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
function oval(c,x,y,rx,ry){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h);}
// Layered wooden staves and metal bands.
poly('#293449',[[28,29],[111,29],[103,77],[91,85],[47,85],[35,76]]);
poly('#9b512e',[[32,31],[107,31],[99,75],[89,81],[48,81],[39,74]]);
for(let i=0;i<9;i++){
 let x=34+i*8;
 poly(['#b46a36','#cf8743','#e2a458','#bd7138','#a45b30','#ca8140','#b87035','#9b542c','#77432c'][i],[[x,34],[x+7,34],[x+5,76],[x,79]]);
 rect('#f1b569',x+1,39,1,24);rect('#84482d',x+5,49,1,25);
}
poly('#294859',[[34,45],[104,45],[103,52],[36,52]]);
poly('#6c9aa6',[[35,46],[103,46],[103,48],[35,49]]);
poly('#294859',[[39,68],[100,68],[98,74],[41,74]]);
rect('#a3c5c8',44,69,50,2);
for(let x=42;x<100;x+=12){rect('#d0dcce',x,48,2,2);rect('#a4bec0',x,71,2,2);}
oval('#263c51',69,30,45,15);oval('#c99351',69,28,43,13);
oval('#f8cf80',69,26,39,11);oval('#31576b',69,28,38,10);
oval('#247ea5',69,29,35,8);oval('#5cc9d7',65,27,28,5);
rect('#c3f4e8',43,25,19,2);rect('#8be6df',74,31,17,1);
// Arched handle, shaded in three strokes.
for(let [color,width] of [['#34465a',5],['#86a6ac',3],['#d1ded2',1]]){
 g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(27,34);g.bezierCurveTo(24,-4,111,-4,112,34);g.stroke();
}
oval('#34536a',28,34,4,4);oval('#c1d6d3',28,33,2,2);
oval('#34536a',111,34,4,4);oval('#c1d6d3',111,33,2,2);
// Fingers curl around the right rim. The sleeve is drawn from the moving wrist.
poly('#754838',[[103,55],[114,49],[123,57],[124,68],[118,75],[108,68]]);
poly('#d68e59',[[106,55],[114,52],[121,58],[121,67],[116,71],[109,65]]);
poly('#754838',[[103,48],[110,44],[118,48],[123,60],[116,70],[106,68],[101,57]]);
poly('#d68e59',[[104,48],[111,46],[117,50],[121,59],[115,66],[107,64],[104,56]]);
rect('#f2b879',106,49,8,3);rect('#aa6845',110,56,8,2);
export function bucketPosition(w,h,bottom=h-33){
 let width=Math.min(66,Math.max(42,w*.15)),height=width*100/140;
 return {x:w/2-width/2,y:bottom-height,width,height};
}
export function drawBucket(ctx,w,h,t,progress,held,bottom=h-33){
 let b=bucketPosition(w,h,bottom),angle=progress<1?-Math.sin(progress*Math.PI)*.8:0;
 let cx=b.x+b.width/2,cy=b.y+b.height/2+Math.sin(t*2)*.6,scale=b.width/140;
 // Transform the wrist with the bucket so the sleeve stays attached during the pour.
 let dx=(117-70)*scale,dy=(70-50)*scale;
 let wristX=cx+dx*Math.cos(angle)-dy*Math.sin(angle),wristY=cy+dx*Math.sin(angle)+dy*Math.cos(angle);
 let cuff=12*scale,endX=wristX+Math.max(12,(h-wristY)*.45);
 let endWidth=Math.max(cuff*1.8,Math.min(cuff*2.6,(h-wristY)*.32));
 function sleeve(color,points){
  ctx.fillStyle=color;ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));
  ctx.closePath();ctx.fill();
 }
 sleeve('#213e50',[[wristX-cuff,wristY],[wristX+cuff,wristY-cuff/2],[endX+endWidth,h],[endX-endWidth,h]]);
 sleeve('#287b70',[[wristX-cuff*.8,wristY+1],[wristX+cuff*.8,wristY],[endX+endWidth*.8,h],[endX-endWidth*.8,h]]);
 sleeve('#58af92',[[wristX-cuff*.65,wristY+2],[wristX-cuff*.1,wristY+1],[endX-endWidth*.12,h],[endX-endWidth*.65,h]]);
 sleeve('#dbb66c',[[wristX-cuff,wristY],[wristX+cuff,wristY-cuff/2],[wristX+cuff,wristY+2],[wristX-cuff,wristY+4]]);
 ctx.save();ctx.translate(cx,cy);
 ctx.rotate(angle);ctx.scale(scale,scale);ctx.translate(-70,-50);
 ctx.imageSmoothingEnabled=false;ctx.drawImage(art,0,0);
 if(held&&!(progress>.3&&progress<.9)){
  ctx.save();ctx.beginPath();ctx.ellipse(69,29,34,8,0,0,Math.PI*2);ctx.clip();
  drawFish(ctx,69,28,held,t,1,.78);ctx.restore();
  // The front lip covers the water edge and the fish stays inside the opening.
  oval('#c99351',69,39,24,2);rect('#f8cf80',52,38,32,1);
 }
 ctx.restore();
}
