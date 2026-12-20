const cache=new Map();
function rgb(hex){let n=parseInt(hex.slice(1),16);return [n>>16,(n>>8)&255,n&255];}
function mix(c,target,k){return 'rgb('+c.map((v,i)=>Math.round(v+(target[i]-v)*k)).join(',')+')';}
function sprite(s){
 let id=s.species_id||s.id||5,hex=/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#e8b34d',key=id+hex;
 if(cache.has(key))return cache.get(key);
 let body=document.createElement('canvas'),tail=document.createElement('canvas');
 body.width=64;body.height=40;tail.width=24;tail.height=30;
 let b=body.getContext('2d'),t=tail.getContext('2d'),c=rgb(hex);
 const ink='#24354c',dark=mix(c,[25,35,66],.55),mid=mix(c,[42,57,86],.23);
 const light=mix(c,[255,235,187],.44),shine=mix(c,[255,249,214],.78);
 function dot(g,col,x,y,w=1,h=1){g.fillStyle=col;g.fillRect(x,y,w,h);}
 if(id===3){
  for(let y=6;y<34;y++)for(let x=5;x<59;x++){
   let d=((x-29)/23)**2+((y-20)/14)**2;
   if(d<1)dot(b,d>.82?ink:d>.62?dark:(Math.floor(x/6)+Math.floor(y/6))%2?mid:light,x,y);
  }
  dot(b,dark,9,31,13,4);dot(b,mid,39,31,10,4);dot(b,light,53,16,9,9);dot(b,ink,59,17,3,3);
 }else{
  let height=id===1?8:id===4?15:12;
  for(let x=18;x<43;x++){
   let h=Math.round(Math.sin((x-18)/25*Math.PI)*(id===2?9:7));
   dot(b,ink,x,9-h,1,h+3);dot(b,mid,x,11-h,1,h+1);
   if(x%4===0)dot(b,light,x,11-h,1,h);
  }
  for(let x=22;x<40;x++){let h=Math.round(Math.sin((x-22)/18*Math.PI)*5);dot(b,dark,x,29,1,h);}
  for(let y=5;y<35;y++)for(let x=5;x<63;x++){
   let dx=(x-34)/(id===1?29:27),dy=(y-20)/height,d=dx*dx+dy*dy;
   if(d>1)continue;
   let col=d>.86?ink:d>.67?dark:y<17?mid:y>23?light:hex;
   if(d<.65&&x<48){
    if(id===2&&x%10<3)col=dark;
    else if(id===4&&(x+Math.floor(y/4))%17<5)col='#e57645';
    else if((x+2*y)%5===0)col=light;
   }
   dot(b,col,x,y);
  }
  dot(b,shine,19,25,24,1);
  dot(b,dark,48,14,2,11);dot(b,light,50,15,2,8);
  dot(b,ink,54,15,6,6);dot(b,shine,54,15,3,3);dot(b,'#172738',57,17,3,3);
  dot(b,mid,59,22,4,2);
  for(let i=0;i<8;i++){dot(b,dark,35-i,23+Math.floor(i/2),2,2);dot(b,light,35-i,22+Math.floor(i/2));}
  if(id===2){dot(b,light,60,24,4,1);dot(b,light,62,25,3,1);}
  for(let y=1;y<29;y++){
   let w=Math.max(2,Math.round(Math.abs(y-15)*.9));
   dot(t,ink,23-w,y,w+1);
   if(y>3&&y<27){dot(t,y%4===0?light:mid,24-w,y,w-1);if(y%4===0)dot(t,shine,25-w,y,2);}
  }
 }
 let art={body,tail,turtle:id===3};cache.set(key,art);return art;
}
export function drawFish(ctx,x,y,s,t,dir=1,scale=1){
 let a=sprite(s);
 ctx.save();ctx.translate(Math.round(x),Math.round(y+Math.sin(t*2.8)*1.2));ctx.scale(dir*scale*.64,scale*.64);
 ctx.imageSmoothingEnabled=false;
 if(!a.turtle){
  ctx.save();ctx.translate(-23,0);ctx.scale(.82+Math.sin(t*8)*.18,1);
  ctx.drawImage(a.tail,-22,-15);ctx.restore();
 }
 ctx.drawImage(a.body,-32,-20);ctx.restore();
}
