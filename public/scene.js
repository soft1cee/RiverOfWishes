const canvas=document.querySelector('#river'),ctx=canvas.getContext('2d');
const bg=document.createElement('canvas'),g=bg.getContext('2d');
const W=960,H=400;canvas.width=bg.width=W;canvas.height=bg.height=H;
let seed=913;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function poly(c,p){g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
function mountain(base,amp,col,step){let p=[[0,base+25]];for(let x=0;x<=W+step;x+=step)p.push([x,Math.round(base-rand()*amp)]);p.push([W,base+30]);poly(col,p)}
function tree(x,y,s){
 rect('#674b37',x-2*s,y-15*s,4*s,16*s);
 for(let j=0;j<4;j++){let yy=y-(13+j*8)*s,ww=(18-j*3)*s;
 poly(['#236749','#287b4b','#3a9150','#5ba658'][j],[[x-ww,yy],[x-ww*.55,yy-7*s],[x-ww*.25,yy-7*s],[x,yy-15*s],[x+ww*.65,yy-7*s],[x+ww,yy]]);
 rect('#78b65b',x-ww*.4,yy-7*s,ww*.55,2*s);
 }
}
function bankY(x,side){let t=x/W;return side===0?170+Math.sin(t*8)*12+Math.sin(t*19)*5:342+Math.sin(t*6+1)*17+Math.sin(t*13)*6}
function landscape(){
 seed=913;
 ['#66b9ce','#73c6d4','#89d2d8','#a9dfd8','#c7e9d7','#e2edc9'].forEach((c,i)=>rect(c,0,i*25,W,26));
 // Sun and stepped clouds
 rect('#f7df92',748,29,38,38);rect('#f7df92',740,37,54,22);rect('#fff0aa',750,32,30,28);
 for(let i=0;i<24;i++){let x=rand()*W,y=15+rand()*79,w=18+rand()*54;rect('#b2dfe0',x,y+5,w,4);rect('#d3ebdf',x+5,y,w*.75,5);rect('#e6f0db',x+12,y-3,w*.35,4)}
 mountain(141,53,'#77aeb0',27);mountain(153,44,'#548e93',20);mountain(163,34,'#407c77',16);
 for(let x=0;x<W;x+=5){let y=161+rand()*9;tree(x,y,.24+rand()*.26)}
 rect('#49aeb6',0,173,W,H-173);
 for(let y=175;y<H;y+=3){let c=['#53b5bb','#4caeb7','#5dbcc0','#42a6b1','#69c5c4'][Math.floor(rand()*5)];rect(c,0,y,W,3)}
 // water flecks and current lines
 for(let i=0;i<4400;i++){let y=174+rand()*226,x=rand()*W;let d=(y-170)/230;let c=['#83d1ca','#3698a7','#72c8c7','#a1dbcc','#4babb4'][Math.floor(rand()*5)];rect(c,x,y,2+rand()*(5+24*d),1+Math.floor(rand()*2*d))}
 for(let side=0;side<2;side++){
 let edge=[];for(let x=0;x<=W;x+=4)edge.push([x,Math.round(bankY(x,side)/2)*2]);
 let border=side===0?[[0,140],[W,140],...edge.slice().reverse()]:[...edge,[W,H],[0,H]];
 poly('#316e57',border);
 let inner=edge.map(([x,y])=>[x,y+(side===0?-7:9)]);
 poly('#86b861',side===0?[[0,140],[W,140],...inner.slice().reverse()]:[...inner,[W,H],[0,H]]);
 // grass texture clipped to banks
 g.save();g.beginPath();border.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
 for(let i=0;i<2600;i++){let x=rand()*W,y=side===0?140+rand()*50:310+rand()*90;let c=['#a1c66a','#65a452','#47944f','#b5ce70','#78b657'][Math.floor(rand()*5)];rect(c,x,y,2+rand()*7,1+rand()*3)}
 g.restore();
 for(let x=0;x<W;x+=side===0?14:48){let y=bankY(x,side)-(side===0?9:0);if(side===1)y+=34+rand()*45;tree(x,y,side===0?.45+rand()*.7:.7+rand()*1.1)}
 for(let i=0;i<150;i++){let x=rand()*W,y=bankY(x,side)+(side===0?-8-rand()*11:8+rand()*45);let c=['#f5d668','#f495ad','#e8e8a4','#c1a4e5'][Math.floor(rand()*4)];rect('#40844a',x,y,2,5);rect(c,x-2,y-2,6,3);rect(c,x,y-4,2,6);rect('#e9b64d',x,y-1,2,2)}
 for(let x=0;x<W;x+=6){let y=bankY(x,side);rect('#b3dba0',x,y+(side===0?2:-3),3+rand()*7,1)}
 }
 // foreground bank below view
}
landscape();
function shape(c,p){ctx.fillStyle=c;ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));ctx.closePath();ctx.fill()}
function box(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
function fish(x,y,color,scale,t,kind=0){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale,scale);
 let wave=Math.round(Math.sin(t)*3);
 box('#257e8b',-20,8,42,3);
 if(kind===2){shape('#345f43',[[-18,0],[-9,-10],[9,-10],[19,-2],[24,1],[12,7],[-12,7]]);box(color,-12,-7,24,11);box('#a4c777',-7,-6,4,8);box('#a4c777',3,-6,4,8);box('#374d36',18,-2,3,3);}
 else if(kind===0){
 shape('#78523b',[[-31,3+wave],[-19,-4],[-8,-5],[4,-10],[19,-8],[26,-2],[25,4],[12,7],[-2,1],[-17,3],[-30,8+wave]]);
 shape(color,[[-29,4+wave],[-16,-2],[-5,-3],[6,-8],[19,-6],[24,-1],[21,3],[12,4],[0,-1],[-15,1],[-29,6+wave]]);
 box('#ffe1a0',7,-6,10,2);box('#30483d',19,-5,3,3);
 } else {shape('#315955',[[-28,wave-8],[-15,-4],[-7,-10],[11,-9],[22,-3],[26,2],[17,8],[-7,9],[-16,4],[-28,wave+8]]);
 shape(color,[[-25,wave-6],[-13,-2],[-5,-7],[10,-7],[21,-2],[23,2],[15,5],[-6,6],[-15,2],[-25,wave+6]]);
 box('#ffe0a0',-8,3,21,2);shape(color,[[-7,-7],[-1,-14],[7,-8]]);box('#244c4b',15,-3,4,4);box('#fff2c5',16,-3,1,1);box('#ffffff70',-6,-5,12,2);
 if(kind===1){box('#d7ddbc',22,1,9,1);box('#d7ddbc',23,4,7,1);} if(kind===3||kind===4){box('#e46f42',-4,-5,5,7);box('#e46f42',5,-4,4,5);}
 }
 ctx.restore();
}
let releases=[],selectedFish=[],start=0,releaseKind=0,hit=[];
export function setRiver(rows,species){releases=rows;selectedFish=species;}
export function animateRelease(species){releaseKind=species;start=performance.now();}
export function hitFish(x,y){return hit.find(h=>Math.abs(h.x-x)<h.s*28&&Math.abs(h.y-y)<h.s*14)?.r}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ms){
 let t=reduced?0:ms/1000;ctx.imageSmoothingEnabled=false;ctx.drawImage(bg,0,0);hit=[];
 // drifting glints
 for(let i=0;i<35;i++){let x=(i*137+t*(4+i%4))%W,y=183+(i*29)%210; if(y>bankY(x,0)+4&&y<bankY(x,1)-4)box('#b0e3d0',x,y,5+i%8,1)}
 // ambient wildlife is scenery
 for(let i=0;i<10;i++){let x=(i*113+t*(9+i%3*3))%1020-30,y=188+(i*17)%140;if(y>bankY(x,0)+9&&y<bankY(x,1)-8)fish(x,y,['#edac56','#85c4bd','#ef9163'][i%3],.35+(y-180)/130,t*3+i,i%5)}
 releases.filter(r=>r.expires>Date.now()).forEach((r,i)=>{let x=((r.id*137+t*(12+r.id%7))%(W+70))-35;let y=190+(r.id*19%145);y=Math.min(bankY(x,1)-10,Math.max(bankY(x,0)+10,y));let s=.5+(y-175)/110;fish(x,y,r.color,s,t*4+i,r.species_id-1);hit.push({x,y,s,r})});
 // first-person hand and wooden pail, kept low in frame
 let progress=start?(ms-start)/2400:2;let tilt=progress<1?Math.sin(Math.min(1,progress)*Math.PI)*.82:0;
 ctx.save();ctx.translate(733,397);ctx.rotate(-tilt);ctx.translate(-733,-397);
 shape('#754a39',[[586,400],[599,376],[622,356],[637,356],[650,372],[639,385],[628,400]]);
 shape('#c5895e',[[591,400],[605,377],[624,362],[638,361],[644,372],[630,387],[621,400]]);
 shape('#e0a577',[[608,380],[626,362],[638,363],[635,370],[619,380]]);
 shape('#754a39',[[750,400],[728,376],[702,367],[675,374],[659,400]]);
 shape('#c5895e',[[754,400],[724,376],[700,372],[678,381],[670,400]]);
 shape('#e0a577',[[738,389],[715,376],[697,378],[685,386],[707,384]]);
 shape('#553f33',[[620,327],[728,326],[716,389],[699,400],[641,398],[625,378]]);
 shape('#a66a3e',[[626,331],[721,331],[708,385],[698,394],[645,391],[631,375]]);
 for(let i=0;i<6;i++)box('#784b35',635+i*14,337,2,43);
 shape('#d09253',[[628,333],[720,333],[713,344],[634,345]]);
 box('#56746b',630,362,84,5);box('#749188',632,361,80,2);
 shape('#4c4536',[[615,322],[632,312],[705,311],[730,320],[730,333],[708,341],[635,340],[615,333]]);
 shape('#89c9be',[[622,322],[638,316],[703,315],[722,322],[707,332],[637,332]]);
 if(progress<.45||progress>.85)fish(674,322,releaseKind?.color||'#f6b94d',.7,t*3,releaseKind?.id-1||0);
 ctx.restore();
 if(progress>.27&&progress<.72){let p=(progress-.27)/.45;fish(645-p*115,310-p*80,'#f6b94d',.8,t*5,releaseKind?.id-1||0)}
 if(progress>.55&&progress<.9){let p=(progress-.55)/.35;for(let i=0;i<14;i++)box('#c1eee0',525+Math.cos(i*2.4)*p*35,247-Math.sin(p*Math.PI)*(10+i*2),3,3)}
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
