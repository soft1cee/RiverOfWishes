import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('account, purchase, release, privacy and wallet flow',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'river-test-'));
 const port=31000+Math.floor(Math.random()*15000);
 const child=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:String(port),DATA_DIR:dir,HOST:'127.0.0.1',NODE_ENV:'test',ADMIN_USERNAME:'testadmin',ADMIN_PASSWORD:'testpassword123'}});
 try{
  await new Promise((resolve,reject)=>{child.stdout.on('data',d=>{if(String(d).includes('listening'))resolve()});child.on('error',reject);child.on('exit',n=>reject(Error('Server exited '+n)));});
  let cookie='';
  async function request(path,data){let r=await fetch('http://127.0.0.1:'+port+'/api/'+path,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json',Cookie:cookie},body:data===undefined?undefined:JSON.stringify(data)});if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return [r.status,await r.json()];}
  assert.equal((await request('register',{username:'ผู้ใช้ทดสอบ',password:'password123'}))[0],200);
  let [,state]=await request('state');assert.equal(state.user.coins,200);
  assert.equal((await request('buy',{items:[{id:1,qty:50}]}))[0],400);
  assert.equal((await request('buy',{items:[{id:1,qty:2}]}))[0],200);
  assert.equal((await request('release',{id:1,wish:'สุขภาพแข็งแรง',show_wish:false,show_name:false}))[0],200);
  [,state]=await request('state');assert.equal(state.user.coins,160);assert.equal(state.inventory[0].qty,1);assert.equal(state.river[0].wish,'');assert.equal(state.river[0].owner,'ไม่ระบุชื่อ');assert.equal(state.river[0].expires-state.river[0].created,3600000);
  let [,history]=await request('history');assert.equal(history.releases.length,1);assert.equal(history.ledger.length,2);
  assert.equal((await request('admin'))[0],403);
  assert.equal((await request('logout',{}))[0],200);assert.equal((await request('history'))[0],401);
  assert.equal((await request('login',{username:'ผู้ใช้ทดสอบ',password:'password123'}))[0],200);
  assert.equal((await request('login',{username:'testadmin',password:'testpassword123'}))[0],200);
  let species={action:'species',id:1,name:'ปลาไหล',price:20,color:'#d6a15d',active:true,duration_minutes:15};
  assert.equal((await request('admin',species))[0],200);
  assert.equal((await request('admin',{...species,duration_minutes:0}))[0],400);
  assert.equal((await request('login',{username:'ผู้ใช้ทดสอบ',password:'password123'}))[0],200);
  assert.equal((await request('release',{id:1,wish:'',show_wish:false,show_name:false}))[0],200);
  [,state]=await request('state');assert.equal(state.species[0].duration_minutes,15);
  assert.equal(state.river[0].expires-state.river[0].created,900000);
  assert.equal(state.river[1].expires-state.river[1].created,3600000);
  let [,feed]=await request('river');assert.equal(feed.river.length,2);assert.equal(feed.user,undefined);
  let [,quest]=await request('quest',{step:'status'});assert.equal(quest.completed,false);
  assert.equal((await request('quest',{step:'complete',wish:'ขอให้สุขภาพดี'}))[0],200);
  [,quest]=await request('quest',{step:'status'});assert.equal(quest.completed,true);
  assert.equal((await request('quest',{step:'complete',wish:'ขอพรอีกครั้ง'}))[0],400);
  assert.equal((await request('login',{username:'testadmin',password:'testpassword123'}))[0],200);
  assert.equal((await request('quest',{step:'complete',wish:'ทดสอบหนึ่ง'}))[0],200);
  assert.equal((await request('quest',{step:'complete',wish:'ทดสอบสอง'}))[0],200);
  [,quest]=await request('quest',{step:'status'});assert.equal(quest.completed,false);
  assert.equal((await fetch('http://127.0.0.1:'+port+'/river-time/00.webp')).status,200);
 }finally{child.kill();await new Promise(resolve=>child.once('exit',resolve));rmSync(dir,{recursive:true,force:true});}
});
