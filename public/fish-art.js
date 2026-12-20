// Hand-shaped pixel silhouettes with alternating scale highlights.
const cache=new Map();
const ink='#233248';
function inside(x,y,p){
 let c=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  let [a,b]=p[i],[d,e]=p[j];
  if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c;
 }
 return c;
}
function blend(hex,to,k){
 let n=parseInt(hex.slice(1),16),v=[n>>16,(n>>8)&255,n&255];
 return 'rgb('+v.map((c,i)=>Math.round(c+(to[i]-c)*k)).join(',')+')';
}
function make(s){
 let id=s.species_id||s.id||5,col=/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#edab45';
 let key=id+col;if(cache.has(key))return cache.get(key);
 let body=document.createElement('canvas'),tail=document.createElement('canvas');
 body.width=52;body.height=34;tail.width=18;tail.height=24;
 let b=body.getContext('2d'),t=tail.getContext('2d');
 const dark=blend(col,[22,32,63],.54),mid=blend(col,[44,52,85],.25);
 const lit=blend(col,[255,224,155],.44),glint=blend(col,[255,246,209],.76);
 function dot(g,c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(x,y,w,h);}
 function shape(g,p,color){
  for(let y=0;y<g.canvas.height;y++)for(let x=0;x<g.canvas.width;x++){
   if(!inside(x+.5,y+.5,p))continue;
   let edge=!inside(x-.5,y+.5,p)||!inside(x+1.5,y+.5,p)||!inside(x+.5,y-.5,p)||!inside(x+.5,y+1.5,p);
   dot(g,edge?ink:color,x,y);
  }
 }
 if(id===1){
  const eel=[[1,23],[6,20],[13,16],[24,14],[35,15],[43,16],[49,17],[51,20],[49,23],[41,24],[30,22],[19,22],[10,25],[4,26]];
  shape(b,eel,col);
  for(let y=15;y<25;y++)for(let x=5;x<47;x++){
   if(inside(x,y,eel)&&inside(x-1,y,eel)&&inside(x+1,y,eel)&&inside(x,y-1,eel)&&inside(x,y+1,eel)){
    dot(b,y<18?mid:y>21?lit:(x+y)%5===0?lit:col,x,y);
   }
  }
  dot(b,ink,46,18,2,2);dot(b,glint,46,18);dot(b,dark,48,21,2,1);
 }else if(id===3){
  shape(b,[[5,23],[11,16],[22,10],[36,10],[43,16],[48,16],[51,20],[50,25],[43,27],[36,25],[32,31],[24,33],[27,26],[14,27],[5,32],[1,31]],mid);
  shape(b,[[7,21],[12,14],[22,9],[34,9],[42,15],[39,22],[27,25],[13,25]],col);
  for(let y=13;y<22;y++)for(let x=13;x<36;x++)if(inside(x,y,[[13,17],[22,12],[32,13],[36,19],[26,22],[15,21]])&&(x+y*2)%7<2)dot(b,lit,x,y);
  dot(b,ink,46,18,2,2);dot(b,glint,45,17);
 }else{
  let slim=id===1,deep=id===4,bodyShape=slim?
   [[6,17],[16,13],[30,12],[43,14],[50,18],[51,21],[44,23],[25,22],[12,21]]:
   [[6,17],[14,11],[25,deep?6:8],[37,9],[46,13],[51,18],[51,21],[45,25],[34,28],[19,26],[10,21]];
  shape(b,[[13,14],[19,6],[25,3],[33,5],[39,11],[31,14]],mid);
  shape(b,[[20,24],[26,31],[33,32],[36,26],[31,23]],dark);
  shape(b,bodyShape,col);
  for(let y=9;y<27;y++)for(let x=10;x<47;x++){
   if(!inside(x,y,bodyShape))continue;
   if(!inside(x-1,y,bodyShape)||!inside(x+1,y,bodyShape)||!inside(x,y-1,bodyShape)||!inside(x,y+1,bodyShape))continue;
   let stripe=id===2&&x%8<3 || id===4&&((x+Math.floor(y/3))%13<3);
   let base=stripe?dark:y<15?mid:y>22?lit:col;
   dot(b,(x+y)%3===0?lit:base,x,y);
   if((x+y)%4===0&&y>14&&y<23)dot(b,stripe?mid:dark,x,y);
  }
  shape(b,[[29,19],[35,20],[31,25],[24,27],[27,22]],mid);
  dot(b,lit,31,20,3,1);
  dot(b,dark,40,14,1,9);dot(b,lit,41,15,1,7);
  dot(b,ink,45,15,4,4);dot(b,glint,45,15,2,2);dot(b,ink,47,17,2,2);
  dot(b,dark,48,22,3,1);
  if(id===2){dot(b,lit,48,24,4,1);dot(b,lit,50,25,2,2);}
  if(id===2){
   dot(b,ink,48,22,3,1);dot(b,ink,49,23,2,1);
   dot(b,lit,47,23,2,1);dot(b,lit,48,24,2,1);
  }
  shape(t,[[17,8],[10,5],[2,1],[4,8],[8,12],[4,16],[2,22],[10,19],[17,15]],col);
  for(let y=5;y<20;y++)if(y%3===0)dot(t,lit,7+Math.abs(y-12)/3|0,y,5,1);
 }
 let a={body,tail,noTail:id===3||id===1};cache.set(key,a);return a;
}
export function drawFish(ctx,x,y,s,t,dir=1,scale=1){
 let a=make(s);
 ctx.save();ctx.translate(Math.round(x),Math.round(y+Math.sin(t*3)*1.2));ctx.scale(dir*scale*.8,scale*.8);
 ctx.imageSmoothingEnabled=false;
 if(!a.noTail){
  ctx.save();ctx.translate(-19,0);ctx.scale(.86+Math.sin(t*8)*.14,1);
  ctx.drawImage(a.tail,-16,-12);ctx.restore();
 }
 ctx.drawImage(a.body,-26,-17);ctx.restore();
}
export function paintFishPreview(canvas,s){
 const ctx=canvas.getContext('2d');
 if(!ctx||!s)return;
 ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.imageSmoothingEnabled=false;
 drawFish(ctx,canvas.width/2+3,canvas.height/2,s,0,1,1.8);
}
