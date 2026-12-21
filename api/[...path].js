export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  const action = new URL(req.url,'https://localhost').pathname.split('/').pop();
  const getActions = ['state','river','history','admin'];
  const postActions = ['register','login','logout','profile','buy','release','admin','quest'];
  if (!(req.method==='GET'?getActions: req.method==='POST'?postActions:[]).includes(action)) return res.status(404).json({error:'Not found'});
  if (req.method==='POST' && req.headers.origin) {
    try { if(new URL(req.headers.origin).host!==req.headers.host) return res.status(403).json({error:'Forbidden'}); }
    catch { return res.status(403).json({error:'Forbidden'}); }
  }
  const token=(req.headers.cookie||'').split('; ').find(x=>x.startsWith('river_session='))?.slice(14)||'';
  try {
    const r=await fetch('https://aaasfbwhwutywkjyofob.supabase.co/functions/v1/river-api',{
      method:'POST',headers:{'Content-Type':'application/json'},
      signal:AbortSignal.timeout(12000),
      body:JSON.stringify({action:action==='quest'?'profile':action==='river'?'state':action,payload: action==='river'?{river_only:true}:action==='quest'?{daily_quest:req.body?.step,wish:req.body?.wish}:action==='admin' && req.method==='GET'?{read:true}:req.body||{},token})
    });
    const data=await r.json();
    if (!r.ok) return res.status(r.status).json(data);
    if (data.token) {res.setHeader('Set-Cookie','river_session='+data.token+'; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=604800');delete data.token;}
    if (action==='logout') res.setHeader('Set-Cookie','river_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0');
    return res.status(200).json(data);
  } catch {return res.status(502).json({error:'เชื่อมต่อฐานข้อมูลไม่ได้'});}
}
