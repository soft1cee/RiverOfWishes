export const SCENE_HEIGHT=270;
const sizes=new Map([
 ['ปลาไหล',.95],['ปลาดุก',.9],['เต่าน้ำ',.85],['ปลาคาร์ป',1],['ปลาทอง',.65],
 ['ซาลาแมนเดอร์',.7],['จระเข้',1.65],['ฉลาม',1.8],['โลมา',1.5],
 ['พญานาค',2],['แองเกอร์ฟิช',.85],['ม้าน้ำ',.55],['ปลาดาว',.6],['กุ้ง',.5]
]);
export function riverLayout(width,height,dockTop){
 const h=SCENE_HEIGHT,w=Math.max(180,Math.min(900,Math.round(h*width/height)));
 const cover=Math.max(width/1920,height/1080),offset=(1080*cover-height)/2;
 let waterTop=Math.max(24,(1080*.56*cover-offset)/height*h);
 let waterBottom=Math.min(h-36,(1080*.84*cover-offset)/height*h);
 if(waterBottom<waterTop+15){waterTop=h*.56;waterBottom=h*.82}
 return {w,h,waterTop,waterBottom,bucketBottom:Math.max(85,Math.min(h-5,dockTop*h/height-3))};
}
export function fishPose(row,layout,seconds){
 const {w,waterTop,waterBottom}=layout;
 const a=seconds*(.20+(row.id%4)*.025)+row.id*2.399;
 const x=w*.5+Math.sin(a)*w*.37;
 const y=waterTop+(waterBottom-waterTop)*(.12+((row.id*31)%100)/125)+Math.sin(a*1.7+row.id)*Math.min(7,(waterBottom-waterTop)*.06);
 const velocity=Math.cos(a),dir=velocity>=0?1:-1;
 const depth=.75+(y-waterTop)/Math.max(90,waterBottom-waterTop)*.5;
 return {x,y,dir,turn:.78+.22*Math.abs(velocity),scale:.62*depth*(sizes.get(row.name)||1)};
}
