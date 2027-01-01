import assert from 'node:assert/strict';
import test, { before, after } from 'node:test';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import mongoose from 'mongoose';

// Synthetic credentials only. Never connect to the application's configured database.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
for (const key of Object.keys(process.env)) {
  if (/^(SMTP_|CLOUDINARY_|GEMINI_API_KEY|RESEND_API_KEY|EMAIL_ALLOWED_RECIPIENT)/.test(key)) process.env[key] = '';
}
const { default: app } = await import('../src/app.js');
const { initSocket } = await import('../src/config/socket.js');
const { User } = await import('../src/models/User.js');
const { Resume } = await import('../src/models/Resume.js');
const { Application } = await import('../src/models/Application.js');
const { generateAccessToken } = await import('../src/utils/jwt.js');
const { storeResume, removeResume } = await import('../src/services/privateResumeService.js');
const { updateJobSchema } = await import('../src/validators/jobValidator.js');
const { escapeRegex } = await import('../src/utils/escapeRegex.js');
const { io: socketClient } = createRequire(new URL('../../frontend/package.json', import.meta.url))('socket.io-client');

const ids = Object.fromEntries(['alice','bob','recruiter','admin','suspended','resume'].map(k=>[k,new mongoose.Types.ObjectId()]));
const records = new Map(Object.entries({alice:'candidate',bob:'candidate',recruiter:'recruiter',admin:'admin',suspended:'candidate'}).map(([k,role])=>[String(ids[k]),{_id:ids[k],role,tokenVersion:0,isSuspended:k==='suspended',email:k+'@example.test',name:k}]));
const token = (who, version=0)=>generateAccessToken({id:ids[who],role:records.get(String(ids[who])).role,version});
const query = value => ({ select: async()=>value, then: (resolve,reject)=>Promise.resolve(value).then(resolve,reject) });
let server, base, io, resumeStorageId;
const sockets=new Set();
let allowedRecruiter=false;

before(async()=>{
  User.findById=id=>query(records.get(String(id))||null);
  User.findOne=({email})=>query([...records.values()].find(x=>x.email===email)||null);
  Resume.findById=async id=>String(id)===String(ids.resume)?{ _id: ids.resume,candidate:ids.alice,publicId:resumeStorageId,fileName:'synthetic.txt' }:null;
  Application.exists=async()=>allowedRecruiter;
  User.updateOne=async ({_id})=>{records.get(String(_id)).tokenVersion++};
  resumeStorageId=await storeResume({mimetype:'text/plain',buffer:Buffer.from('Synthetic private resume fixture')});
  server=http.createServer(app);
  io=initSocket(server);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  base=`http://127.0.0.1:${server.address().port}`;
});
after(async()=>{
  for(const s of sockets)s.close();
  if(io) await new Promise(resolve=>io.close(resolve));
  if(resumeStorageId) await removeResume(resumeStorageId);
});
async function req(path,{jwt,method='GET',body,cookie}={}){
  return fetch(base+path,{method,headers:{...(jwt?{Authorization:`Bearer ${jwt}`}:{}),...(cookie?{Cookie:cookie}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
}
const connect=jwt=>new Promise((resolve,reject)=>{
  const socket=socketClient(base,{auth:{token:jwt},forceNew:true,reconnection:false,timeout:2000});
  sockets.add(socket);
  socket.once('connect',()=>resolve(socket));socket.once('connect_error',reject);
});

test('health route responds without external service calls',async()=>assert.equal((await req('/api/health')).status,200));
test('account registration rejects admin role and weak passwords',async()=>{
  for(const body of [{name:'Example',email:'x@example.test',password:'synthetic-password',role:'admin'},{name:'Example',email:'x@example.test',password:'short',role:'candidate'}]){
    assert.equal((await req('/api/auth/register',{method:'POST',body})).status,400);
  }
});
test('authentication is required and cookie alone does not authorize API requests',async()=>{
  assert.equal((await req('/api/auth/me')).status,401);
  assert.equal((await req('/api/auth/me',{cookie:'token='+token('alice')})).status,401);
});
test('role isolation denies candidate on admin endpoints',async()=>{
  assert.equal((await req('/api/admin/overview',{jwt:token('alice')})).status,403);
});
test('suspended and stale sessions are rejected',async()=>{
  assert.equal((await req('/api/auth/me',{jwt:token('suspended')})).status,403);
  assert.equal((await req('/api/auth/me',{jwt:token('alice',99)})).status,401);
  assert.equal((await req('/api/auth/me',{jwt:token('alice')})).status,200);
});
test('forgot password does not expose any reset credential when email is disabled',async()=>{
  const post=email=>req('/api/auth/forgot-password',{method:'POST',body:{email}});
  const a=await (await post('alice@example.test')).json();
  const b=await (await post('missing@example.test')).json();
  assert.deepEqual(a,b); assert.equal(a.data,null);
});
test('job search bounds pagination and escapes regex metacharacters',async()=>{
  assert.equal((await req('/api/jobs?limit=1000000')).status,400);
  assert.equal((await req('/api/jobs?search=a&search=b')).status,400);
  assert.equal(escapeRegex('a+b?'),'a\\+b\\?');
  assert.deepEqual(updateJobSchema.parse({title:'Updated title'}),{title:'Updated title'});
});
test('public uploads are disabled; resume files require authentication and ownership',async()=>{
  assert.equal((await req('/uploads/'+resumeStorageId)).status,404);
  const path='/api/resumes/'+ids.resume+'/download';
  assert.equal((await req(path)).status,401);
  assert.equal((await req(path,{jwt:token('bob')})).status,404);
  assert.equal((await req(path,{jwt:token('recruiter')})).status,404);
  const result=await req(path,{jwt:token('alice')});assert.equal(result.status,200);
  assert.equal(result.headers.get('cache-control'),'private, no-store');
  assert.equal(await result.text(),'Synthetic private resume fixture');
  allowedRecruiter=true;
  assert.equal((await req(path,{jwt:token('recruiter')})).status,200);
});
test('socket access requires identity and cannot join another user room',async()=>{
  await assert.rejects(connect(undefined));
  await assert.rejects(connect('invalid-token'));
  await assert.rejects(connect(token('suspended')));
  const alice=await connect(token('alice'));
  const b=await connect(token('bob'));
  alice.emit('join:user',String(ids.bob));
  await new Promise(resolve=>setTimeout(resolve,50));
  const serverSocket=io.sockets.sockets.get(alice.id);
  assert.ok(serverSocket.rooms.has('user:'+ids.alice));
  assert.ok(!serverSocket.rooms.has('user:'+ids.bob));
  alice.close();b.close();
});
test('logout revokes existing bearer token',async()=>{
  const jwt=token('alice');
  assert.equal((await req('/api/auth/logout',{jwt,method:'POST'})).status,200);
  assert.equal((await req('/api/auth/me',{jwt})).status,401);
});
test('missing JWT secret prevents startup',()=>{
  const env={...process.env,JWT_SECRET:''};
  const r=spawnSync(process.execPath,['--input-type=module','-e',"await import('./src/config/env.js')"],{cwd:new URL('../',import.meta.url),env,encoding:'utf8'});
  assert.notEqual(r.status,0);assert.match(r.stderr,/JWT_SECRET must be configured/);
});
