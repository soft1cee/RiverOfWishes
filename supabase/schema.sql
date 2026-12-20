create extension if not exists pgcrypto with schema extensions;
create schema if not exists river;
revoke all on schema river from public, anon, authenticated;
create table river.users(id bigint generated always as identity primary key, username text unique not null, hash text not null, coins bigint not null default 200 check(coins>=0), admin boolean not null default false, public_name boolean not null default true, disabled boolean not null default false);
create table river.sessions(token text primary key,user_id bigint references river.users,expires bigint not null);
create table river.species(id bigint generated always as identity primary key,name text not null,price integer not null check(price>0),color text not null,active boolean not null default true,duration_minutes integer not null default 60 check(duration_minutes between 1 and 10080));
create table river.inventory(user_id bigint references river.users,species_id bigint references river.species,qty integer not null check(qty>=0),primary key(user_id,species_id));
create table river.ledger(id bigint generated always as identity primary key,user_id bigint references river.users,amount bigint not null,kind text not null,detail text not null,created bigint not null);
create table river.releases(id bigint generated always as identity primary key,user_id bigint references river.users,species_id bigint references river.species,wish text not null,show_wish boolean not null,show_name boolean not null,hidden boolean not null default false,created bigint not null,expires bigint not null);
create index on river.releases(expires);
insert into river.species(name,price,color) values ('ปลาไหล',20,'#d6a15d'),('ปลาดุก',30,'#829bb8'),('เต่าน้ำ',50,'#79b86a'),('ปลาคาร์ป',40,'#f48b56'),('ปลาทอง',35,'#f7bc48');
create function public.river_request(action text, payload jsonb, session_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
 u river.users; s river.species; item jsonb; q integer; total bigint:=0; uid bigint;
 ms bigint:=(extract(epoch from clock_timestamp())*1000)::bigint;
 token text; uname text; pw text; result jsonb; rr jsonb; n bigint; a text;
begin
 select x.* into u from river.users x join river.sessions z on z.user_id=x.id where z.token=session_token and z.expires>ms and not x.disabled;
 if action in ('register','login') then
  uname:=btrim(coalesce(payload->>'username',''));pw:=coalesce(payload->>'password','');
  if char_length(uname) not between 3 and 24 or uname !~ '^[[:alnum:]_ก-๙]+$' or char_length(pw) not between 8 and 72 then raise exception 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง'; end if;
  if action='register' then
   insert into river.users(username,hash) values(uname,extensions.crypt(pw,extensions.gen_salt('bf'))) returning * into u;
   insert into river.ledger(user_id,amount,kind,detail,created) values(u.id,200,'grant','เหรียญเริ่มต้น',ms);
  else
   select * into u from river.users where username=uname and not disabled;
   if u.id is null or extensions.crypt(pw,u.hash)<>u.hash then raise exception 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง'; end if;
  end if;
  token:=encode(extensions.gen_random_bytes(32),'hex');
  insert into river.sessions values(token,u.id,ms+604800000);
  return jsonb_build_object('ok',true,'token',token);
 end if;
 if action='logout' then delete from river.sessions where sessions.token=session_token; return '{"ok":true}'::jsonb; end if;
 if action='state' then
  select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'species_id',r.species_id,'name',f.name,'color',f.color,'wish',case when r.show_wish then r.wish else '' end,'owner',case when r.show_name and x.public_name then x.username else 'ไม่ระบุชื่อ' end,'created',r.created,'expires',r.expires) order by r.id desc),'[]') into rr
  from river.releases r join river.species f on f.id=r.species_id join river.users x on x.id=r.user_id where r.expires>ms and not r.hidden;
  return jsonb_build_object('user',case when u.id is null then null else jsonb_build_object('id',u.id,'username',u.username,'coins',u.coins,'admin',u.admin,'public_name',u.public_name) end,
  'species',(select coalesce(jsonb_agg(to_jsonb(f) order by f.id),'[]') from river.species f where f.active or exists (select 1 from river.inventory i where i.species_id=f.id and i.user_id=u.id and i.qty>0)),
  'inventory',(select coalesce(jsonb_agg(jsonb_build_object('species_id',i.species_id,'qty',i.qty)),'[]') from river.inventory i where i.user_id=u.id and i.qty>0),'river',rr,'transport','poll');
 end if;
 if u.id is null then raise exception 'กรุณาเข้าสู่ระบบ'; end if;
 if action='profile' then
  uname:=btrim(coalesce(payload->>'username',u.username));
  if char_length(uname) not between 3 and 24 or uname !~ '^[[:alnum:]_ก-๙]+$' then raise exception 'ชื่อผู้ใช้ไม่ถูกต้อง'; end if;
  update river.users set username=uname,public_name=coalesce((payload->>'public_name')::boolean,false) where id=u.id;
 elsif action='buy' then
  if jsonb_typeof(payload->'items') is distinct from 'array' or jsonb_array_length(payload->'items') not between 1 and 50 then raise exception 'ตะกร้าไม่ถูกต้อง'; end if;
  for item in select * from jsonb_array_elements(payload->'items') loop
   q:=(item->>'qty')::integer;
   if q is null or q not between 1 and 50 then raise exception 'จำนวนไม่ถูกต้อง'; end if;
   select * into s from river.species where id=(item->>'id')::bigint and active;
   if s.id is null then raise exception 'ไม่พบสัตว์'; end if;
   total:=total+s.price*q;
  end loop;
  update river.users set coins=coins-total where id=u.id and coins>=total;
  if not found then raise exception 'เหรียญไม่เพียงพอ'; end if;
  for item in select * from jsonb_array_elements(payload->'items') loop
   q:=(item->>'qty')::integer;select * into s from river.species where id=(item->>'id')::bigint;
   insert into river.inventory values(u.id,s.id,q) on conflict(user_id,species_id) do update set qty=river.inventory.qty+excluded.qty;
   insert into river.ledger(user_id,amount,kind,detail,created) values(u.id,-s.price*q,'purchase',s.name||' × '||q,ms);
  end loop;
 elsif action='release' then
  if char_length(coalesce(payload->>'wish',''))>280 then raise exception 'คำอธิษฐานยาวเกินไป'; end if;
  select * into s from river.species where id=(payload->>'id')::bigint;
  if s.id is null then raise exception 'ไม่พบสัตว์'; end if;
  update river.inventory set qty=qty-1 where user_id=u.id and species_id=s.id and qty>0;
  if not found then raise exception 'ไม่มีสัตว์ชนิดนี้'; end if;
  insert into river.releases(user_id,species_id,wish,show_wish,show_name,created,expires) values(u.id,s.id,coalesce(payload->>'wish',''),coalesce((payload->>'show_wish')::boolean,false),coalesce((payload->>'show_name')::boolean,false),ms,ms+s.duration_minutes::bigint*60000);
 elsif action='history' then
  return jsonb_build_object('ledger',(select coalesce(jsonb_agg(to_jsonb(t) order by t.id desc),'[]') from (select * from river.ledger where user_id=u.id order by id desc limit 200)t),
  'releases',(select coalesce(jsonb_agg(to_jsonb(t) order by t.id desc),'[]') from (select r.*,f.name from river.releases r join river.species f on f.id=r.species_id where r.user_id=u.id order by r.id desc limit 200)t));
 elsif action='admin' then
  if not u.admin then raise exception 'ไม่มีสิทธิ์'; end if;
  if payload ? 'read' then
   return jsonb_build_object('users',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'username',username,'coins',coins,'admin',admin,'disabled',disabled)),'[]') from river.users),
   'species',(select coalesce(jsonb_agg(to_jsonb(f)),'[]') from river.species f),
   'ledger',(select coalesce(jsonb_agg(to_jsonb(t)),'[]') from (select * from river.ledger order by id desc limit 200)t),
   'releases',(select coalesce(jsonb_agg(to_jsonb(t)),'[]') from (select * from river.releases order by id desc limit 200)t),
   'stats',jsonb_build_object('users',(select count(*) from river.users),'releases',(select count(*) from river.releases),'active',(select count(*) from river.releases where expires>ms and not hidden)));
  end if;
  a:=payload->>'action';uid:=(payload->>'id')::bigint;
  if a='wallet' then
   n:=(payload->>'amount')::bigint;if n is null or n=0 or abs(n)>1000000 then raise exception 'จำนวนไม่ถูกต้อง'; end if;
   update river.users set coins=coins+n where id=uid and coins+n>=0;
   if not found then raise exception 'ยอดไม่ถูกต้อง'; end if;
   insert into river.ledger(user_id,amount,kind,detail,created) values(uid,n,'admin','ปรับยอดโดยผู้ดูแล',ms);
  elsif a='species' then
   q:=(payload->>'price')::integer;
   n:=coalesce((payload->>'duration_minutes')::integer,(select duration_minutes from river.species where id=uid),60);
   if q not between 1 and 100000 or q is null or n not between 1 and 10080 or char_length(btrim(coalesce(payload->>'name',''))) not between 1 and 40 or coalesce(payload->>'color','') !~ '^#[0-9a-fA-F]{6}$' then raise exception 'ข้อมูลสัตว์ไม่ถูกต้อง'; end if;
   if uid is null then insert into river.species(name,price,color,active,duration_minutes) values(payload->>'name',q,payload->>'color',coalesce((payload->>'active')::boolean,true),n::integer);
   else update river.species set name=payload->>'name',price=q,color=payload->>'color',active=coalesce((payload->>'active')::boolean,true),duration_minutes=n::integer where id=uid; end if;
  elsif a='speciesDelete' then update river.species set active=false where id=uid;
  elsif a='user' then
   if uid=u.id then raise exception 'แก้ไขบัญชีตนเองไม่ได้'; end if;
   update river.users set disabled=coalesce((payload->>'disabled')::boolean,false) where id=uid;
  elsif a='wish' then update river.releases set hidden=coalesce((payload->>'hidden')::boolean,false) where id=uid;
  else raise exception 'คำสั่งไม่ถูกต้อง'; end if;
 else raise exception 'ไม่พบคำสั่ง'; end if;
 return '{"ok":true}'::jsonb;
end $$;
revoke all on function public.river_request(text,jsonb,text) from public,anon,authenticated;
grant execute on function public.river_request(text,jsonb,text) to service_role;
