import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const dataDir = process.env.DATA_DIR || root;
mkdirSync(dataDir, {recursive:true});
const db = new DatabaseSync(resolve(dataDir,'river.sqlite'));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, hash TEXT NOT NULL, salt TEXT NOT NULL, coins INTEGER NOT NULL DEFAULT 0, admin INTEGER NOT NULL DEFAULT 0, public_name INTEGER NOT NULL DEFAULT 1, disabled INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER REFERENCES users(id), expires INTEGER);
CREATE TABLE IF NOT EXISTS species(id INTEGER PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL, color TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS inventory(user_id INTEGER REFERENCES users(id), species_id INTEGER REFERENCES species(id), qty INTEGER NOT NULL, PRIMARY KEY(user_id,species_id));
CREATE TABLE IF NOT EXISTS ledger(id INTEGER PRIMARY KEY, user_id INTEGER REFERENCES users(id), amount INTEGER NOT NULL, kind TEXT NOT NULL, detail TEXT NOT NULL, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS releases(id INTEGER PRIMARY KEY, user_id INTEGER REFERENCES users(id), species_id INTEGER REFERENCES species(id), wish TEXT NOT NULL, show_wish INTEGER NOT NULL, show_name INTEGER NOT NULL, hidden INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS daily_quests(user_id INTEGER REFERENCES users(id), day TEXT NOT NULL, wish TEXT NOT NULL, PRIMARY KEY(user_id,day));
`);
if(!db.prepare('PRAGMA table_info(species)').all().some(c=>c.name==='duration_minutes')){
 db.exec('ALTER TABLE species ADD COLUMN duration_minutes INTEGER NOT NULL DEFAULT 60 CHECK(duration_minutes BETWEEN 1 AND 10080)');
}
if (!db.prepare('SELECT id FROM species LIMIT 1').get()) {
 const insert=db.prepare('INSERT INTO species(name,price,color) VALUES(?,?,?)');
 for(const s of [['ปลาไหล',20,'#d6a15d'],['ปลาดุก',30,'#829bb8'],['เต่าน้ำ',50,'#79b86a'],['ปลาคาร์ป',40,'#f48b56'],['ปลาทอง',35,'#f7bc48']]) insert.run(...s);
}
for(const s of [['ม้าน้ำ',60,'#e5ad3e'],['ปลาดาว',45,'#ef7835'],['กุ้ง',25,'#ee7436']]){
 if(!db.prepare('SELECT id FROM species WHERE name=?').get(s[0]))
  db.prepare('INSERT INTO species(name,price,color,duration_minutes) VALUES(?,?,?,60)').run(...s);
}
const hash=(p,s)=>scryptSync(p,s,64);
function createUser(username,password,admin=0){
 const salt=randomBytes(16).toString('hex');
 const r=db.prepare('INSERT INTO users(username,hash,salt,coins,admin) VALUES(?,?,?,?,?)').run(username,hash(password,salt).toString('hex'),salt,200,admin);
 db.prepare('INSERT INTO ledger(user_id,amount,kind,detail,created) VALUES(?,?,?,?,?)').run(r.lastInsertRowid,200,'grant','เหรียญเริ่มต้น',Date.now());
 return Number(r.lastInsertRowid);
}
if(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD && !db.prepare('SELECT id FROM users WHERE username=?').get(process.env.ADMIN_USERNAME)) createUser(process.env.ADMIN_USERNAME,process.env.ADMIN_PASSWORD,1);
const clients=new Set();
const river=()=>db.prepare(`SELECT r.id,r.species_id,s.name,s.color,CASE WHEN r.show_wish=1 THEN r.wish ELSE '' END wish, CASE WHEN r.show_name=1 AND u.public_name=1 THEN u.username ELSE 'ไม่ระบุชื่อ' END owner,r.created,r.expires FROM releases r JOIN species s ON s.id=r.species_id JOIN users u ON u.id=r.user_id WHERE r.expires>? AND r.hidden=0 ORDER BY r.id DESC`).all(Date.now());
function broadcast(){const msg='data: '+JSON.stringify(river())+'\n\n'; for(const c of clients) c.write(msg);}
function transaction(fn){db.exec('BEGIN IMMEDIATE');try{const v=fn();db.exec('COMMIT');return v;}catch(e){db.exec('ROLLBACK');throw e;}}
function fail(message,status=400){throw Object.assign(new Error(message),{status});}
function userOf(req){const token=(req.headers.cookie||'').split('; ').find(x=>x.startsWith('river_session='))?.slice(14); if(!token)return null;return db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>? AND u.disabled=0').get(token,Date.now());}
function safe(u){return u?{id:u.id,username:u.username,coins:u.coins,admin:!!u.admin,public_name:!!u.public_name}:null;}
function session(res,id){const token=randomBytes(32).toString('hex'); db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(token,id,Date.now()+7*86400000);res.setHeader('Set-Cookie','river_session='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800'+(process.env.NODE_ENV==='production'?'; Secure':''));}
function ledger(id,amount,kind,detail){db.prepare('INSERT INTO ledger(user_id,amount,kind,detail,created) VALUES(?,?,?,?,?)').run(id,amount,kind,detail,Date.now());}
async function body(req){let s='';for await(const chunk of req){s+=chunk;if(s.length>20000)fail('ข้อมูลใหญ่เกินไป',413);}try{return JSON.parse(s||'{}')}catch{fail('ข้อมูลไม่ถูกต้อง')}}
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');const path=url.pathname;
 const json=(data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
 try{
 if(path==='/api/events' && req.method==='GET'){res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','Connection':'keep-alive'});res.write('data: '+JSON.stringify(river())+'\n\n');clients.add(res);req.on('close',()=>clients.delete(res));return;}
 if(path.startsWith('/api/')){
 if(req.method==='POST' && req.headers.origin && new URL(req.headers.origin).host!==req.headers.host)fail('Origin rejected',403);
 const u=userOf(req);
 if(path==='/api/river' && req.method==='GET')return json({river:river()});
 if(path==='/api/state' && req.method==='GET')return json({user:safe(u),species:db.prepare('SELECT * FROM species WHERE active=1 OR id IN (SELECT species_id FROM inventory WHERE user_id=? AND qty>0)').all(u?.id??null),inventory:u?db.prepare('SELECT species_id,qty FROM inventory WHERE user_id=? AND qty>0').all(u.id):[],river:river()});
 const b=req.method==='POST'?await body(req):{};
 if((path==='/api/register'||path==='/api/login') && req.method==='POST'){
  const name=String(b.username||'').trim(),pw=String(b.password||'');
  if(!/^[\p{L}\p{N}\p{M}_]{3,24}$/u.test(name)||pw.length<8||pw.length>128)fail('ชื่อ 3–24 ตัว และรหัสผ่านอย่างน้อย 8 ตัวอักษร');
  let account=db.prepare('SELECT * FROM users WHERE username=?').get(name);
  if(path==='/api/register'){if(account)fail('ชื่อผู้ใช้นี้ถูกใช้แล้ว'); const id=transaction(()=>createUser(name,pw));session(res,id);}
  else {if(!account||account.disabled||!timingSafeEqual(hash(pw,account.salt),Buffer.from(account.hash,'hex')))fail('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง',401);session(res,account.id);}
  return json({ok:true});
 }
 if(path==='/api/logout'&&req.method==='POST'){const token=(req.headers.cookie||'').split('; ').find(x=>x.startsWith('river_session='))?.slice(14);db.prepare('DELETE FROM sessions WHERE token=?').run(token||'');res.setHeader('Set-Cookie','river_session=; Path=/; Max-Age=0');return json({ok:true});}
 if(!u)fail('กรุณาเข้าสู่ระบบ',401);
 if(path==='/api/quest'&&req.method==='POST'){
  const day=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
  const resetAt=new Date(Date.parse(day+'T00:00:00+07:00')+86400000).toISOString();
  if(b.step==='status')return json({completed:!u.admin&&!!db.prepare('SELECT 1 FROM daily_quests WHERE user_id=? AND day=?').get(u.id,day),reset_at:resetAt});
  if(b.step!=='complete')fail('คำสั่งไม่ถูกต้อง');
  const wish=String(b.wish||'').trim();if(!wish||wish.length>280)fail('กรุณาเขียนคำอธิษฐาน 1–280 ตัวอักษร');
  transaction(()=>{
   if(!u.admin&&!db.prepare('INSERT OR IGNORE INTO daily_quests VALUES(?,?,?)').run(u.id,day,wish).changes)fail('รับรางวัลวันนี้แล้ว');
   db.prepare('UPDATE users SET coins=coins+100 WHERE id=?').run(u.id);
   ledger(u.id,100,'grant','เควสไหว้พระรายวัน');
  });return json({ok:true});
 }
 if(path==='/api/history'&&req.method==='GET')return json({ledger:db.prepare('SELECT * FROM ledger WHERE user_id=? ORDER BY id DESC LIMIT 200').all(u.id),releases:db.prepare('SELECT r.*,s.name FROM releases r JOIN species s ON s.id=r.species_id WHERE user_id=? ORDER BY r.id DESC LIMIT 200').all(u.id)});
 if(path==='/api/profile'&&req.method==='POST'){
  const name=String(b.username||u.username).trim();
  if(!/^[\p{L}\p{N}\p{M}_]{3,24}$/u.test(name))fail('ชื่อผู้ใช้ไม่ถูกต้อง');
  const existing=db.prepare('SELECT id FROM users WHERE username=?').get(name);
  if(existing && existing.id!==u.id)fail('ชื่อผู้ใช้นี้ถูกใช้แล้ว');
  db.prepare('UPDATE users SET username=?,public_name=? WHERE id=?').run(name,b.public_name?1:0,u.id);broadcast();return json({ok:true});
 }
 if(path==='/api/buy'&&req.method==='POST'){
  transaction(()=>{
   if(!Array.isArray(b.items)||!b.items.length||b.items.length>50)fail('ตะกร้าว่าง');
   let total=0;const items=[];
   for(const item of b.items){const q=Number(item.qty);if(!Number.isInteger(q)||q<1||q>50)fail('จำนวนไม่ถูกต้อง');const s=db.prepare('SELECT * FROM species WHERE id=? AND active=1').get(Number(item.id));if(!s)fail('ไม่พบสัตว์');total+=s.price*q;items.push([s,q]);}
   const changed=db.prepare('UPDATE users SET coins=coins-? WHERE id=? AND coins>=?').run(total,u.id,total);if(!changed.changes)fail('เหรียญไม่เพียงพอ');
   for(const [s,q] of items){db.prepare('INSERT INTO inventory VALUES(?,?,?) ON CONFLICT(user_id,species_id) DO UPDATE SET qty=qty+excluded.qty').run(u.id,s.id,q);ledger(u.id,-s.price*q,'purchase',s.name+' × '+q);}
  });return json({ok:true});
 }
 if(path==='/api/release'&&req.method==='POST'){
  const wish=String(b.wish||'').trim();if(wish.length>280)fail('คำอธิษฐานยาวเกิน 280 ตัวอักษร');
  transaction(()=>{const s=db.prepare('SELECT * FROM species WHERE id=?').get(Number(b.id));if(!s)fail('ไม่พบสัตว์');if(!db.prepare('UPDATE inventory SET qty=qty-1 WHERE user_id=? AND species_id=? AND qty>0').run(u.id,s.id).changes)fail('ไม่มีสัตว์ชนิดนี้ในกระเป๋า');const now=Date.now();db.prepare('INSERT INTO releases(user_id,species_id,wish,show_wish,show_name,created,expires) VALUES(?,?,?,?,?,?,?)').run(u.id,s.id,wish,b.show_wish?1:0,b.show_name?1:0,now,now+s.duration_minutes*60000);});broadcast();return json({ok:true});
 }
 if(path.startsWith('/api/admin')){
  if(!u.admin)fail('ไม่มีสิทธิ์',403);
  if(path==='/api/admin'&&req.method==='GET')return json({users:db.prepare('SELECT id,username,coins,admin,disabled FROM users').all(),species:db.prepare('SELECT * FROM species').all(),ledger:db.prepare('SELECT * FROM ledger ORDER BY id DESC LIMIT 200').all(),releases:db.prepare('SELECT * FROM releases ORDER BY id DESC LIMIT 200').all(),stats:{users:db.prepare('SELECT count(*) n FROM users').get().n,releases:db.prepare('SELECT count(*) n FROM releases').get().n,active:river().length}});
  if(path==='/api/admin'&&req.method==='POST'){
   if(b.action==='wallet'){const n=Number(b.amount);if(!Number.isSafeInteger(n)||!n||Math.abs(n)>1000000)fail('จำนวนไม่ถูกต้อง');transaction(()=>{if(!db.prepare('UPDATE users SET coins=coins+? WHERE id=? AND coins+?>=0').run(n,Number(b.id),n).changes)fail('ยอดไม่ถูกต้อง');ledger(Number(b.id),n,'admin','ปรับยอดโดยผู้ดูแล');});}
   else if(b.action==='species'){const price=Number(b.price),minutes=Number(b.duration_minutes??(b.id?db.prepare('SELECT duration_minutes FROM species WHERE id=?').get(Number(b.id))?.duration_minutes:60));if(!String(b.name||'').trim()||String(b.name).length>40||!Number.isSafeInteger(price)||price<1||price>100000||!Number.isSafeInteger(minutes)||minutes<1||minutes>10080||!/^#[0-9a-f]{6}$/i.test(b.color))fail('ข้อมูลสัตว์ไม่ถูกต้อง');if(b.id)db.prepare('UPDATE species SET name=?,price=?,color=?,active=?,duration_minutes=? WHERE id=?').run(b.name,price,b.color,b.active?1:0,minutes,Number(b.id));else db.prepare('INSERT INTO species(name,price,color,active,duration_minutes) VALUES(?,?,?,?,?)').run(b.name,price,b.color,b.active?1:0,minutes);}
   else if(b.action==='speciesDelete'){db.prepare('UPDATE species SET active=0 WHERE id=?').run(Number(b.id));}
   else if(b.action==='user'){if(Number(b.id)===u.id)fail('แก้ไขบัญชีตนเองไม่ได้');db.prepare('UPDATE users SET disabled=? WHERE id=?').run(b.disabled?1:0,Number(b.id));}
   else if(b.action==='wish'){db.prepare('UPDATE releases SET hidden=? WHERE id=?').run(b.hidden?1:0,Number(b.id));broadcast();}
   else fail('คำสั่งไม่ถูกต้อง');return json({ok:true});
  }
 }
 return json({error:'Not found'},404);
 }
 const file=path==='/'?'index.html':path.slice(1);
 if(!/^(?:[a-zA-Z0-9_.-]+|river-time\/\d{2}\.webp)$/.test(file))return json({error:'Not found'},404);
 const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.gif':'image/gif','.mp4':'video/mp4','.png':'image/png'};
 let content;try{content=readFileSync(resolve(root,'public',file));}catch{return json({error:'Not found'},404);}
 res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});res.end(content);
 }catch(e){json({error:e.status?e.message:'เกิดข้อผิดพลาด'},e.status||500);if(!e.status)console.error(e);}
});
setInterval(()=>{broadcast();for(const c of clients)c.write(': heartbeat\n\n');},30000).unref();
server.listen(Number(process.env.PORT||3000),process.env.HOST||'0.0.0.0',()=>console.log('RiverOfWishes listening on '+(process.env.PORT||3000)));
export { server };
