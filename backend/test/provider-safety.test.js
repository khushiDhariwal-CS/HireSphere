import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
process.env.NODE_ENV='test';
process.env.JWT_SECRET='synthetic-key-not-a-secret-for-testing-only';
process.env.ENABLE_EXTERNAL_AI='true';
process.env.GEMINI_API_KEY='fictional-provider-credential';
process.env.RESEND_API_KEY='fictional-provider-credential';
process.env.EMAIL_ALLOWED_RECIPIENT='allowed@example.test';
const { analyzeResumeWithAI } = await import('../src/services/geminiService.js');
const { sendEmail } = await import('../src/services/emailService.js');
const { isAddressDeliveryEnabled } = await import('../src/config/mailer.js');
test('normal resume tool never makes an external request even with the Gemini flag', async () => {
  const original=globalThis.fetch;
  let calls=0;
  globalThis.fetch=async()=>{calls++;throw new Error('Unexpected HTTP call')};
  try {
    const result=await analyzeResumeWithAI({resumeText:'Private fictional test marker. React and Node.js',targetRole:'Developer'});
    assert.equal(result.aiProvider,'heuristic-fallback');
    assert.equal(calls,0);
  } finally {globalThis.fetch=original;}
});
test('email delivery is restricted to the configured owner-approved test address', async () => {
  assert.equal(isAddressDeliveryEnabled('allowed@example.test'),true);
  assert.equal(isAddressDeliveryEnabled('other@example.test'),false);
  assert.equal(isAddressDeliveryEnabled(['allowed@example.test','other@example.test']),false);
  const original=globalThis.fetch;
  let calls=0;
  globalThis.fetch=async()=>{calls++;throw new Error('Unexpected HTTP call')};
  try {
    const result=await sendEmail({to:'other@example.test',subject:'Synthetic',html:'<p>Test</p>'});
    assert.equal(result.sent,false);assert.equal(calls,0);
  } finally {globalThis.fetch=original;}
});
test('allowed synthetic model call parses structured output and truthfully identifies the provider', async () => {
  const normal=await analyzeResumeWithAI({resumeText:'Fictional React and Node.js sample',targetRole:'Developer'});
  delete normal.aiProvider;
  let called=0;
  const original=globalThis.fetch;
  globalThis.fetch=async(url,options)=>{
    called++;
    assert.match(String(url),/generativelanguage.googleapis.com/);
    const payload=JSON.parse(options.body);
    assert.match(JSON.stringify(payload),/Fictional React and Node.js sample/);
    return new Response(JSON.stringify({candidates:[{content:{role:'model',parts:[{text:JSON.stringify(normal)}]},finishReason:'STOP'}]}),{status:200,headers:{'Content-Type':'application/json'}});
  };
  try{
    const result=await analyzeResumeWithAI({resumeText:'Fictional React and Node.js sample',targetRole:'Developer',allowExternal:true});
    assert.equal(result.aiProvider,'google-gemini');assert.equal(called,1);
  }finally{globalThis.fetch=original;}
});
test('configured test sender routes mail only to allowlisted address and handles provider failure', async () => {
  const actualDb = mongoose.connection.db; const originalFetch = globalThis.fetch;
  let sent = 0;
  mongoose.connection.db = {collection: () => ({findOneAndUpdate: async() => ({count:1})})};
  globalThis.fetch = async(url,options) => {
    assert.equal(url,'https://api.resend.com/emails');
    const body=JSON.parse(options.body);
    assert.deepEqual(body.to,['allowed@example.test']);
    assert.equal(body.subject,'Fictional test');
    sent++;
    return new Response(JSON.stringify({id:'synthetic-mail-id'}),{status:200,headers:{'Content-Type':'application/json'}});
  };
  try {
    const result = await sendEmail({to:'allowed@example.test',subject:'Fictional test',html:'<p>Test</p>'});
    assert.equal(result.sent,true); assert.equal(sent,1);
    globalThis.fetch=async()=>new Response('{}',{status:429});
    assert.equal((await sendEmail({to:'allowed@example.test',subject:'Fictional test',html:'<p>Test</p>'})).sent,false);
    mongoose.connection.db={collection:()=>({findOneAndUpdate:async()=>null})};
    globalThis.fetch=async()=>{throw Error('Quota should prevent request')};
    assert.equal((await sendEmail({to:'allowed@example.test',subject:'Fictional test',html:'<p>Test</p>'})).sent,false);
  } finally {mongoose.connection.db=actualDb;globalThis.fetch=originalFetch;}
});
