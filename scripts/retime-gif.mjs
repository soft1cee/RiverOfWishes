import {readFileSync,writeFileSync} from 'node:fs';
const [input,output]=process.argv.slice(2);
if(!input||!output)throw Error('Provide input and output GIF paths');
const b=readFileSync(input),delays=[];
let p=13;
if(b[10]&128)p+=3*(2**((b[10]&7)+1));
function blocks(){while(p<b.length){let n=b[p++];if(!n)return;p+=n;}throw Error('Truncated GIF');}
while(p<b.length){
 let tag=b[p++];
 if(tag===0x3b)break;
 if(tag===0x21){
  let type=b[p++];
  if(type===0xf9){let n=b[p++];if(n!==4)throw Error('Invalid control block');delays.push(p+1);p+=4;if(b[p++]!==0)throw Error('Invalid block');}
  else blocks();
 }else if(tag===0x2c){
  let packed=b[p+8];p+=9;
  if(packed&128)p+=3*(2**((packed&7)+1));
  p++;blocks();
 }else throw Error('Unexpected GIF block '+tag);
}
if(!delays.length)throw Error('No frame delays');
let weights=delays.map(i=>Math.max(1,b.readUInt16LE(i))),total=weights.reduce((a,b)=>a+b,0);
let accumulated=0,assigned=0;
delays.forEach((offset,i)=>{
 accumulated+=weights[i]/total*18000;
 let delay=Math.max(1,Math.round(accumulated)-assigned);
 b.writeUInt16LE(Math.min(65535,delay),offset);assigned+=delay;
});
writeFileSync(output,b);
console.log(JSON.stringify({frames:delays.length,originalSeconds:total/100,seconds:assigned/100,bytes:b.length}));
