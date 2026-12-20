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
// Gloved sleeve and fingers holding the rim.
poly('#204952',[[111,65],[123,59],[139,71],[139,99],[109,99],[100,81]]);
poly('#258374',[[111,67],[124,64],[139,77],[139,98],[116,98],[105,80]]);
poly('#62b596',[[116,69],[125,68],[138,81],[138,86],[119,75]]);
poly('#754838',[[103,48],[110,44],[118,48],[123,60],[116,70],[106,68],[101,57]]);
poly('#d68e59',[[104,48],[111,46],[117,50],[121,59],[115,66],[107,64],[104,56]]);
rect('#f2b879',106,49,8,3);rect('#aa6845',110,56,8,2);
export function bucketPosition(w,h){
 let width=Math.min(146,Math.max(78,w*.30)),height=width*100/140;
 return {x:w/2-width/2,y:h-33-height,width,height};
}
export function drawBucket(ctx,w,h,t,progress,held,drawFish){
 let b=bucketPosition(w,h),tilt=progress<1?Math.sin(progress*Math.PI):0;
 // Continue the sleeve from the gripping hand to the viewport edge.
 let wristX=b.x+b.width*.83,wristY=b.y+b.height*.66+Math.sin(t*2)*.6;
 function sleeve(color,points){
  ctx.fillStyle=color;ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));
  ctx.closePath();ctx.fill();
 }
 sleeve('#213e50',[[wristX-7,wristY],[wristX+7,wristY-3],[wristX+25,h],[wristX-10,h]]);
 sleeve('#287b70',[[wristX-5,wristY+2],[wristX+6,wristY],[wristX+21,h],[wristX-7,h]]);
 sleeve('#58af92',[[wristX-4,wristY+3],[wristX+1,wristY+1],[wristX+6,h],[wristX-4,h]]);
 sleeve('#dbb66c',[[wristX-6,wristY],[wristX+6,wristY-3],[wristX+8,wristY+2],[wristX-6,wristY+5]]);
 ctx.save();ctx.translate(b.x+b.width/2,b.y+b.height/2+Math.sin(t*2)*.6);
 ctx.rotate(-tilt*.8);ctx.scale(b.width/140,b.height/100);ctx.translate(-70,-50);
 ctx.imageSmoothingEnabled=false;ctx.drawImage(art,0,0);
 if(held&&!(progress>.3&&progress<.9))drawFish(ctx,66,26,held,t,1,.42);
 ctx.restore();
}
