import {aquaticSprite} from './aquatic-art.js?v=20261223';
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
 let kind=String(s.name||'').trim();
 let key=id+col+kind;if(cache.has(key))return cache.get(key);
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
 let custom=true;
 if(kind==='ซาลาแมนเดอร์'){
  shape(b,[[1,24],[9,19],[17,18],[24,14],[36,13],[44,15],[49,19],[50,23],[46,26],[36,26],[26,24],[17,25],[7,28]],col);
  for(let x=19;x<39;x+=7){shape(b,[[x,22],[x+5,23],[x+3,29],[x-2,30]],mid);dot(b,lit,x,19,3,2);}
  for(let j=0;j<3;j++){let y=12+j*4;shape(b,[[37,19],[32,y],[29,y-2],[32,y-3],[40,17]],'#ef608e');}
  dot(b,ink,45,18,3,3);dot(b,glint,45,18);dot(b,dark,46,23,3,1);
 }else if(kind==='จระเข้'){
  shape(b,[[1,22],[10,15],[24,13],[36,14],[42,18],[51,19],[51,24],[39,25],[32,23],[18,25],[7,24]],col);
  for(let x=10;x<36;x+=4){shape(b,[[x,16],[x+2,12],[x+5,15],[x+4,18]],mid);dot(b,lit,x,19,2,1);}
  for(let x of [17,34])shape(b,[[x,21],[x+5,22],[x+4,28],[x-2,28],[x-3,26]],mid);
  dot(b,ink,42,17,3,2);dot(b,glint,42,17);dot(b,lit,40,22,10,1);
 }else if(kind==='ฉลาม'){
  shape(b,[[2,9],[11,16],[17,15],[24,11],[28,3],[32,13],[42,15],[51,19],[51,22],[43,25],[33,24],[31,32],[25,26],[15,22],[10,22],[2,29],[5,19]],col);
  shape(b,[[14,21],[30,20],[46,21],[50,21],[43,24],[33,23],[28,26]],'#b9d6de');
  dot(b,ink,45,17,3,2);dot(b,glint,45,17);for(let x=37;x<42;x+=2)dot(b,dark,x,18,1,4);
 }else if(kind==='โลมา'){
  shape(b,[[2,25],[8,23],[15,17],[23,12],[32,10],[36,5],[38,12],[44,14],[47,18],[51,19],[51,22],[44,23],[38,23],[33,28],[27,27],[30,22],[21,23],[13,27],[8,29],[3,33],[4,28],[0,27]],col);
  shape(b,[[15,23],[27,17],[39,17],[46,21],[38,22],[31,23],[23,22]],'#cce4e8');
  dot(b,ink,42,15,3,3);dot(b,glint,42,15);dot(b,dark,46,21,4,1);
 }else if(kind==='พญานาค'){
  const body=[[0,17],[4,22],[9,25],[14,25],[21,19],[26,17],[32,18],[36,15],[40,17],[39,23],[33,25],[27,23],[22,25],[17,30],[10,32],[5,29],[2,24]];
  shape(b,body,col);
  for(let y=18;y<31;y++)for(let x=3;x<36;x++){
   if(inside(x,y,body)&&inside(x-1,y,body)&&inside(x+1,y,body)&&inside(x,y-1,body)&&inside(x,y+1,body))
    dot(b,y>26?'#eac65d':(x+y)%4===0?lit:col,x,y);
  }
  for(let x=7;x<31;x+=4){let y=x<16?25:19;shape(b,[[x,y],[x+1,y-4],[x+4,y-1],[x+3,y+2]],'#eab84c');}
  shape(b,[[31,17],[30,11],[34,7],[35,1],[39,7],[42,4],[43,11],[48,12],[51,16],[50,20],[46,23],[39,22],[35,24]],'#eab84c');
  shape(b,[[35,14],[39,11],[44,12],[48,15],[51,16],[49,18],[44,19],[39,18],[36,20]],col);
  shape(b,[[40,20],[46,19],[50,19],[47,22],[42,23]],'#c05d43');
  dot(b,'#fff0a0',43,19,2,1);dot(b,'#fff0a0',47,19,2,1);
  dot(b,ink,41,13,4,3);dot(b,'#ffe39a',42,13,2,1);
 }else if(kind==='แองเกอร์ฟิช'){
  shape(b,[[1,11],[10,16],[16,13],[23,9],[33,10],[41,13],[46,17],[50,19],[49,27],[42,30],[31,30],[19,25],[10,23],[2,28],[4,20]],col);
  shape(b,[[22,13],[18,7],[22,3],[30,2],[36,6],[37,12],[34,12],[33,7],[29,5],[23,6],[21,9],[25,13]],mid);
  dot(b,'#61e6df',34,9,5,4);dot(b,'#d2fff0',35,9,2,2);
  shape(b,[[36,22],[48,19],[49,24],[43,27],[35,26]],ink);
  for(let x=37;x<48;x+=3)dot(b,'#e8d9ac',x,22,1,2);
  dot(b,ink,39,15,3,3);dot(b,glint,39,15);
 }else if(id===1){
  custom=false;
  const eel=[[1,23],[6,20],[13,16],[24,14],[35,15],[43,16],[49,17],[51,20],[49,23],[41,24],[30,22],[19,22],[10,25],[4,26]];
  shape(b,eel,col);
  for(let y=15;y<25;y++)for(let x=5;x<47;x++){
   if(inside(x,y,eel)&&inside(x-1,y,eel)&&inside(x+1,y,eel)&&inside(x,y-1,eel)&&inside(x,y+1,eel)){
    dot(b,y<18?mid:y>21?lit:(x+y)%5===0?lit:col,x,y);
   }
  }
  dot(b,ink,46,18,2,2);dot(b,glint,46,18);dot(b,dark,48,21,2,1);
 }else if(id===3){
  custom=false;
  shape(b,[[5,23],[11,16],[22,10],[36,10],[43,16],[48,16],[51,20],[50,25],[43,27],[36,25],[32,31],[24,33],[27,26],[14,27],[5,32],[1,31]],mid);
  shape(b,[[7,21],[12,14],[22,9],[34,9],[42,15],[39,22],[27,25],[13,25]],col);
  for(let y=13;y<22;y++)for(let x=13;x<36;x++)if(inside(x,y,[[13,17],[22,12],[32,13],[36,19],[26,22],[15,21]])&&(x+y*2)%7<2)dot(b,lit,x,y);
  dot(b,ink,46,18,2,2);dot(b,glint,45,17);
 }else{
  custom=false;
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
 let a={body,tail,noTail:custom||id===3||id===1,wave:custom||id===1};cache.set(key,a);return a;
}
export function drawFish(ctx,x,y,s,t,dir=1,scale=1){
 const sprite=aquaticSprite(String(s.name||'').trim());
 if(sprite){
  const name=s.name.trim(),upright=name==='ม้าน้ำ',star=name==='ปลาดาว';
  ctx.save();ctx.translate(Math.round(x),Math.round(y+Math.sin(t*3)*1.2));
  ctx.scale(dir*scale*.67,scale*.67);
  ctx.imageSmoothingEnabled=false;
  if(upright||star){
   ctx.rotate(Math.sin(t*2)*(star?.12:.055));
   ctx.drawImage(sprite,-32,-22);
  }else{
   // Catfish is drawn facing left. Mirror it to match the other species.
   if(name==='ปลาดุก')ctx.scale(-1,1);
   for(let u=0;u<64;u+=4){
    const bend=Math.round(Math.sin(t*6+u*.16)*2*(1-u/64));
    ctx.drawImage(sprite,u,0,4,44,u-32,-22+bend,4,44);
   }
  }
  ctx.restore();return;
 }
 let a=make(s);
 ctx.save();ctx.translate(Math.round(x),Math.round(y+Math.sin(t*3)*1.2));
 ctx.rotate(Math.sin(t*3)*.035);
 ctx.scale(dir*scale*.8,scale*.8*(1+Math.sin(t*5)*.025));
 ctx.imageSmoothingEnabled=false;
 if(!a.noTail){
  ctx.save();ctx.translate(-19,0);ctx.scale(.86+Math.sin(t*8)*.14,1);
  ctx.drawImage(a.tail,-16,-12);ctx.restore();
 }
 if(a.wave){
  for(let x=0;x<52;x+=4){
   const offset=Math.round(Math.sin(t*5+x*.19)*(1-x/52)*2);
   ctx.drawImage(a.body,x,0,4,34,x-26,-17+offset,4,34);
  }
 }else ctx.drawImage(a.body,-26,-17);
 ctx.restore();
}
export function paintFishPreview(canvas,s){
 const ctx=canvas.getContext('2d');
 if(!ctx||!s)return;
 ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.imageSmoothingEnabled=false;
 drawFish(ctx,canvas.width/2+3,canvas.height/2,s,0,1,1.8);
}
