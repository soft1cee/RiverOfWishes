// Small original pixel sprites. Each species has its own silhouette and markings.
const cache=new Map();
function shade(hex,amount){
 let n=parseInt(hex.replace('#',''),16);
 if(!Number.isFinite(n))n=0xe8b34d;
 let a=[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v+(amount>0?255-v:v)*amount))));
 return 'rgb('+a.join(',')+')';
}
function sprite(s){
 let id=s.species_id||s.id||5,c=/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#e8b34d',key=id+':'+c;
 if(cache.has(key))return cache.get(key);
 let body=document.createElement('canvas'),tail=document.createElement('canvas');
 body.width=32;body.height=22;tail.width=13;tail.height=18;
 let b=body.getContext('2d'),t=tail.getContext('2d');
 const dot=(g,col,x,y,w=1,h=1)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
 const ink='#273e52',dark=shade(c,-.46),mid=shade(c,-.18),light=shade(c,.32),shine=shade(c,.63);
 if(id===3){
  for(let y=5;y<18;y++)for(let x=4;x<29;x++){
   let shell=((x-15)/11)**2+((y-11)/7)**2;
   if(shell<1)dot(b,shell>.76?ink:((x+2*y)%6<2?light:mid),x,y);
  }
  dot(b,dark,4,16,6,3);dot(b,mid,19,16,5,3);dot(b,light,26,9,5,4);dot(b,ink,29,9,2,2);
 }else{
  let slim=id===1,ry=slim?4:id===4?7:6;
  // Dorsal and ventral fins.
  for(let i=0;i<7;i++){dot(b,ink,10+i,5-Math.floor(Math.sin(i/6*Math.PI)*4),2,3);dot(b,mid,11+i,6-Math.floor(Math.sin(i/6*Math.PI)*3),1,2);}
  for(let i=0;i<5;i++){dot(b,dark,12+i,16+Math.floor(i/2),2,2);}
  for(let y=3;y<20;y++)for(let x=2;x<31;x++){
   let dx=(x-16)/(slim?15:14),dy=(y-11)/ry;
   let d=dx*dx+dy*dy;
   if(d>1)continue;
   let col=d>.78?dark:y<9?mid:y>13?light:c;
   if(d<.75&&y>8&&y<14){
    if(id===2&&x%6<2)col=dark;
    else if(id===4&&((x+Math.floor(y/3))%9<3))col='#e36c40';
    else if((x+y)%3===0)col=light;
   }
   dot(b,col,x,y);
  }
  dot(b,shine,8,14,13,1);dot(b,ink,25,8,4,4);dot(b,shine,25,8,2,2);dot(b,'#172e42',27,9,2,2);
  dot(b,mid,29,12,2,1);
  if(id===2){dot(b,light,29,13,3,1);dot(b,light,30,14,2,1);}
  for(let y=1;y<17;y++){
   let width=Math.max(1,Math.round(Math.abs(y-9)*.85));
   dot(t,ink,11-width,y,width+2,1);
   if(y>2&&y<15)dot(t,y%3===0?light:c,12-width,y,width,1);
  }
 }
 let out={body,tail,turtle:id===3};cache.set(key,out);return out;
}
export function drawFish(ctx,x,y,s,t,dir=1,scale=1){
 let art=sprite(s);
 ctx.save();ctx.translate(Math.round(x),Math.round(y+Math.sin(t*2.8)*1.1));ctx.scale(dir*scale,scale);
 ctx.imageSmoothingEnabled=false;
 if(!art.turtle){
  ctx.save();ctx.translate(-12,0);ctx.scale(.78+Math.sin(t*8)*.2,1);
  ctx.drawImage(art.tail,-11,-9);ctx.restore();
 }
 ctx.drawImage(art.body,-16,-11);
 ctx.restore();
}
