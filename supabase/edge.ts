Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return new Response('Method not allowed', {status:405});
  try {
    const body = await req.json();
    const allowed = ['state','register','login','logout','profile','buy','release','history','admin'];
    if (!allowed.includes(body.action)) return Response.json({error:'ไม่พบคำสั่ง'}, {status:400});
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const response = await fetch(Deno.env.get('SUPABASE_URL') + '/rest/v1/rpc/river_request', {
      method:'POST', headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({action:body.action,payload:body.payload || {},session_token:body.token || ''})
    });
    const data = await response.json();
    if (!response.ok) return Response.json({error: data.code==='23505'?'ชื่อผู้ใช้นี้ถูกใช้แล้ว':data.code==='P0001'?data.message:'เกิดข้อผิดพลาด'}, {status:400});
    return Response.json(data);
  } catch { return Response.json({error:'เกิดข้อผิดพลาด'}, {status:500}); }
});
