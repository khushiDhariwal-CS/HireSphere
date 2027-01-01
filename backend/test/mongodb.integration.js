import assert from 'node:assert/strict';
import test, { before, after } from 'node:test';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import mongoose from 'mongoose';

// Explicit opt-in prevents this suite ever using the app's normal database.
const uri = process.env.HIRESPHERE_TEST_MONGODB_URI ?? '';
assert.match(uri, /^mongodb:\/\/127\.0\.0\.1:\d{1,5}\/hiresphere_demo$/, 'Supply an empty disposable loopback hiresphere_demo database');
const password = crypto.randomBytes(18).toString('hex');
const resetPassword = crypto.randomBytes(18).toString('hex');
Object.assign(process.env, {
  NODE_ENV: 'test',
  MONGODB_URI: uri,
  JWT_SECRET: crypto.randomBytes(32).toString('hex'),
  ENABLE_EXTERNAL_AI: 'false',
  GEMINI_API_KEY: '',
  SMTP_HOST: '',
  SMTP_USER: '',
  SMTP_PASS: '',
  SMTP_PORT: '',
  EMAIL_FROM: '',
  ALLOW_DEMO_SEED: 'false',
});
const { default: app } = await import('../src/app.js');
const { initSocket } = await import('../src/config/socket.js');
const { User } = await import('../src/models/User.js');
const { CandidateProfile } = await import('../src/models/CandidateProfile.js');
const { RecruiterProfile } = await import('../src/models/RecruiterProfile.js');
const { Job } = await import('../src/models/Job.js');
const { Application } = await import('../src/models/Application.js');
const { Resume } = await import('../src/models/Resume.js');
const { Interview } = await import('../src/models/Interview.js');
const { Notification } = await import('../src/models/Notification.js');
const { removeResume } = await import('../src/services/privateResumeService.js');

let server, io, base;
const storedFiles = new Set();
let admin, recruiter, candidate, otherCandidate, otherRecruiter, job, resume, application, interview;
const fixtureText = 'Synthetic resume fixture: Node.js, React, MongoDB and JavaScript. No real user data.';
const apiRoot = new URL('../', import.meta.url);
const dbOptions = { serverSelectionTimeoutMS: 5000 };
const seed = enabled => spawnSync(process.execPath, ['src/utils/seed.js'], {
  cwd: apiRoot,
  env: { ...process.env, ALLOW_DEMO_SEED: String(enabled), DEMO_PASSWORD: password },
  encoding: 'utf8',
  timeout: 30000,
});
const sameId = (a, b) => String(a) === String(b);
const bodyOf = data => JSON.stringify(data);

async function startHttp() {
  server = http.createServer(app);
  io = initSocket(server);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
}
async function stopHttp() {
  if (io) {
    await new Promise(resolve => io.close(resolve));
    io = null;
  } else if (server?.listening) {
    await new Promise(resolve => server.close(resolve));
  }
  server = null;
}
async function request(path, { method = 'GET', token, data, form } = {}) {
  return fetch(base + '/api' + path, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(data !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(form ? { body: form } : data !== undefined ? { body: bodyOf(data) } : {}),
    signal: AbortSignal.timeout(15000),
  });
}
async function json(path, expected, options = {}) {
  const res = await request(path, options);
  const body = await res.json();
  assert.equal(res.status, expected, `${options.method || 'GET'} ${path}: ${body.message || 'unexpected status'}`);
  if (expected < 400) assert.equal(body.success, true);
  return body.data;
}
async function login(email, p = password) {
  return json('/auth/login', 200, { method: 'POST', data: { email, password: p } });
}
async function register(name, email, role = 'candidate') {
  return json('/auth/register', 201, {
    method: 'POST',
    data: { name, email, password, role, ...(role === 'recruiter' ? { companyName: 'Synthetic Example Company' } : {}) },
  });
}
const as = session => ({ token: session.token });

before(async () => {
  await mongoose.connect(uri, dbOptions);
  // Refuse all preexisting documents. Never drop, wipe or migrate a supplied database.
  for (const collection of await mongoose.connection.db.listCollections({}, { nameOnly: true }).toArray()) {
    assert.equal(await mongoose.connection.db.collection(collection.name).countDocuments({}), 0, 'Test database must be empty');
  }
  await Promise.all(Object.values(mongoose.models).map(model => model.init()));
  await mongoose.disconnect();
  const refused = seed(false);
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /Demo seed requires/);
  const seeded = seed(true);
  assert.equal(seeded.status, 0, `Seed failed: ${seeded.error?.message || seeded.stderr}`);
  assert.match(seeded.stdout, /Seed complete!/);
  await mongoose.connect(uri, dbOptions);
  // Ensure the real compound unique index exists before testing concurrent applications.
  await Promise.all(Object.values(mongoose.models).map(model => model.init()));
  await startHttp();
});

after(async () => {
  await stopHttp();
  for (const id of storedFiles) await removeResume(id);
  await mongoose.disconnect();
  // This suite intentionally leaves the disposable DB records intact for inspection.
});

test('seed persists users and jobs, and a second seed refuses to overwrite them', async () => {
  assert.equal(await User.countDocuments(), 3);
  assert.ok(await Job.countDocuments() > 0);
  const repeated = seed(true);
  assert.notEqual(repeated.status, 0);
  assert.match(repeated.stderr, /Refusing to seed a nonempty database/);
  assert.equal(await User.countDocuments(), 3);
  const health = await json('/health', 200);
  // /health has no data wrapper; successful status was asserted above.
  assert.equal(health, undefined);
});

test('seeded roles log in, passwords are hashed and candidate cannot access admin routes', async () => {
  admin = await login('admin@example.test');
  recruiter = await login('recruiter@example.test');
  candidate = await login('candidate@example.test');
  assert.equal(admin.user.role, 'admin');
  assert.equal(recruiter.user.role, 'recruiter');
  assert.equal(candidate.user.role, 'candidate');
  const record = await User.findById(candidate.user._id).select('+password');
  assert.notEqual(record.password, password);
  assert.ok(await record.comparePassword(password));
  assert.equal((await json('/auth/me', 200, as(candidate))).user.password, undefined);
  await json('/admin/overview', 403, as(candidate));
  await json('/admin/overview', 200, as(admin));
});

test('signup creates isolated candidate and recruiter profiles; duplicate email is rejected', async () => {
  otherCandidate = await register('Synthetic Second Candidate', 'other-candidate@example.test');
  otherRecruiter = await register('Synthetic Second Recruiter', 'other-recruiter@example.test', 'recruiter');
  assert.ok(await CandidateProfile.exists({ user: otherCandidate.user._id }));
  assert.ok(await RecruiterProfile.exists({ user: otherRecruiter.user._id }));
  await json('/auth/register', 409, { method: 'POST', data: {
    name: 'Duplicate Candidate', email: 'other-candidate@example.test', password, role: 'candidate',
  } });
  await json('/auth/register', 400, { method: 'POST', data: {
    name: 'Invalid Admin', email: 'invalid-admin@example.test', password, role: 'admin',
  } });
});

test('job creation, search, partial update and recruiter ownership use actual persisted records', async () => {
  const data = {
    title: 'Synthetic Node.js Engineer', description: 'Synthetic role for a reproducible database-backed integration test.',
    skillsRequired: ['Node.js', 'React'], location: 'Remote', workMode: 'remote',
    employmentType: 'internship', experienceLevel: 'entry',
  };
  job = (await json('/jobs', 201, { ...as(recruiter), method: 'POST', data })).job;
  assert.ok(sameId(job.recruiter, recruiter.user._id));
  const matched = await json('/jobs?search=Synthetic%20Node.js', 200);
  assert.ok(matched.jobs.some(x => sameId(x._id, job._id)));
  await json('/jobs/' + job._id, 404, { ...as(otherRecruiter), method: 'PUT', data: { title: 'Foreign edit' } });
  const updated = (await json('/jobs/' + job._id, 200, {
    ...as(recruiter), method: 'PUT', data: { title: 'Synthetic Node.js Engineer Updated' },
  })).job;
  assert.equal(updated.workMode, 'remote');
  assert.equal(updated.employmentType, 'internship');
  assert.equal(updated.experienceLevel, 'entry');
  assert.equal(updated.title, 'Synthetic Node.js Engineer Updated');
});

test('resume upload stores bytes, denies foreign users and leaves public uploads inaccessible', async () => {
  const form = new FormData();
  form.append('title', 'Synthetic test resume');
  form.append('resume', new Blob([fixtureText], { type: 'text/plain' }), 'synthetic.txt');
  resume = (await json('/resumes/upload', 201, { ...as(candidate), method: 'POST', form })).resume;
  storedFiles.add(resume.publicId);
  assert.ok(sameId(resume.candidate, candidate.user._id));
  assert.equal(resume.extractedText, fixtureText);
  const path = '/resumes/' + resume._id + '/download';
  assert.equal((await request(path)).status, 401);
  assert.equal((await request(path, as(otherCandidate))).status, 404);
  assert.equal((await request(path, as(recruiter))).status, 404);
  assert.equal((await fetch(base + '/uploads/' + resume.publicId)).status, 404);
  const owner = await request(path, as(candidate));
  assert.equal(owner.status, 200);
  assert.match(owner.headers.get('cache-control'), /private, no-store/);
  assert.equal(await owner.text(), fixtureText);
});

test('concurrent duplicate application is rejected; another candidate increments the count once', async () => {
  const data = { jobId: job._id, resumeId: resume._id, coverLetter: 'Synthetic application.' };
  await json('/applications', 404, { ...as(otherCandidate), method: 'POST', data });
  const responses = await Promise.all([
    request('/applications', { ...as(candidate), method: 'POST', data }),
    request('/applications', { ...as(candidate), method: 'POST', data }),
    request('/applications', { ...as(otherCandidate), method: 'POST', data: { jobId: job._id, coverLetter: 'Second synthetic application.' } }),
  ]);
  assert.deepEqual(responses.slice(0, 2).map(r => r.status).sort(), [201, 409]);
  assert.equal(responses[2].status, 201);
  application = (await responses.find((r, i) => i < 2 && r.status === 201).json()).data.application;
  assert.ok(sameId(application.candidate, candidate.user._id));
  assert.equal(await Application.countDocuments({ job: job._id, candidate: candidate.user._id }), 1);
  assert.equal(await Application.countDocuments({ job: job._id }), 2);
  assert.equal((await Job.findById(job._id)).applicantsCount, 2);
});

test('only the actual recruiter sees and downloads submitted resumes; interview and notification persist', async () => {
  const path = '/resumes/' + resume._id + '/download';
  assert.equal((await request(path, as(recruiter))).status, 200);
  assert.equal((await request(path, as(otherRecruiter))).status, 404);
  const applicantList = await json('/applications/recruiter?jobId=' + job._id, 200, as(recruiter));
  assert.equal(applicantList.applications.length, 2);
  assert.equal((await json('/applications/recruiter?jobId=' + job._id, 200, as(otherRecruiter))).applications.length, 0);
  await json('/applications/' + application._id + '/status', 404, { ...as(otherRecruiter), method: 'PATCH', data: { status: 'shortlisted' } });
  await json('/applications/' + application._id + '/status', 200, { ...as(recruiter), method: 'PATCH', data: { status: 'shortlisted' } });
  const scheduled = { applicationId: application._id, scheduledAt: new Date(Date.now() + 24 * 3600000).toISOString() };
  await json('/interviews', 404, { ...as(otherRecruiter), method: 'POST', data: scheduled });
  interview = (await json('/interviews', 201, { ...as(recruiter), method: 'POST', data: scheduled })).interview;
  assert.ok(await Interview.exists({ _id: interview._id, candidate: candidate.user._id }));
  assert.equal((await Application.findById(application._id)).status, 'interview');
  assert.ok(await Notification.exists({ recipient: candidate.user._id, type: 'interview_scheduled' }));
});

test('withdrawal revokes recruiter resume content and cannot be reversed by a recruiter', async () => {
  await json('/applications/' + application._id + '/withdraw', 404, { ...as(otherCandidate), method: 'PATCH' });
  await json('/applications/' + application._id + '/withdraw', 200, { ...as(candidate), method: 'PATCH' });
  assert.equal((await request('/resumes/' + resume._id + '/download', as(recruiter))).status, 404);
  const list = await json('/applications/recruiter?jobId=' + job._id, 200, as(recruiter));
  const withdrawn = list.applications.find(a => sameId(a._id, application._id));
  assert.equal(withdrawn.status, 'withdrawn');
  assert.equal(withdrawn.resume, null);
  assert.equal(withdrawn.candidateProfile, null);
  assert.equal(withdrawn.coverLetter, '');
  assert.equal(withdrawn.aiEvaluation, null);
  assert.equal(withdrawn.candidate?.email, undefined);
  await json('/applications/' + application._id + '/ai-evaluate', 404, { ...as(recruiter), method: 'POST' });
  await json('/applications/' + application._id + '/status', 404, { ...as(recruiter), method: 'PATCH', data: { status: 'applied' } });
  await json('/interviews', 404, { ...as(recruiter), method: 'POST', data: {
    applicationId: application._id, scheduledAt: new Date(Date.now()+86400000).toISOString(),
  } });
  assert.equal((await Application.findById(application._id)).status, 'withdrawn');
});

test('HTTP restart retains jobs, applications, interviews, and private resume ownership', async () => {
  await stopHttp();
  await mongoose.disconnect();
  await mongoose.connect(uri, dbOptions);
  await startHttp();
  const result = await json('/jobs/' + job._id, 200, as(candidate));
  assert.equal(result.job.title, 'Synthetic Node.js Engineer Updated');
  assert.equal(result.hasApplied, true);
  const mine = await json('/applications/mine', 200, as(candidate));
  assert.ok(mine.applications.some(a => sameId(a._id, application._id) && a.status === 'withdrawn'));
  const views = await json('/interviews', 200, as(candidate));
  assert.ok(views.interviews.some(i => sameId(i._id, interview._id)));
  assert.equal(await (await request('/resumes/' + resume._id + '/download', as(candidate))).text(), fixtureText);
});

test('all seven career tool endpoints return usable local fallback responses', async () => {
  const post = async (path, data) => json('/ai/' + path, 200, { ...as(candidate), method: 'POST', data });
  const { analysis } = await post('resume-analyze', { resumeId: resume._id, targetRole: 'Software Engineer' });
  assert.equal(analysis.aiProvider, 'heuristic-fallback');
  assert.ok(Number.isFinite(analysis.overallScore));
  const { match } = await post('job-match', { resumeId: resume._id, jobId: job._id });
  assert.equal(match.aiProvider, 'heuristic-fallback');
  assert.ok(Number.isFinite(match.matchScore));
  const questions = await post('mock-interview/questions', { role: 'Software Engineer', count: 10, skills: ['React'] });
  assert.equal(questions.aiProvider, 'heuristic-fallback');
  assert.equal(questions.questions.length, 10);
  const { evaluation } = await post('mock-interview/evaluate', {
    role: 'Software Engineer', question: questions.questions[0].question,
    answer: 'I reproduced the issue using a synthetic fixture and verified the result with tests.',
  });
  assert.ok(Number.isFinite(evaluation.score));
  const letter = await post('cover-letter', { resumeId: resume._id, jobId: job._id });
  assert.ok(letter.coverLetter.includes('Hiring Team'));
  const gap = await post('skill-gap', { resumeId: resume._id, targetRole: 'Software Engineer', jobDescription: 'React and TypeScript' });
  assert.ok(Number.isFinite(gap.analysis.readinessScore));
  const { roadmap } = await post('career-roadmap', { targetRole: 'Software Engineer', timeframeWeeks: 12 });
  assert.equal(roadmap.phases.length, 3);
  await json('/ai/career-roadmap', 403, { ...as(recruiter), method: 'POST', data: { targetRole: 'Software Engineer' } });
});

test('Gemini demo only accepts known sample names and never forwards user input', async () => {
  for (const tool of ['resume','match','questions','evaluation','cover','gap','roadmap']) {
    const result = await json('/ai/demo/' + tool, 200, { ...as(candidate), method: 'POST',
      data: { resumeText: 'SENSITIVE-FAKE-MARKER', candidateName: 'PRIVATE-TEST-MARKER' } });
    assert.equal(result.fictionalDemo, true);
    assert.equal(result.aiProvider, 'heuristic-fallback');
    assert.doesNotMatch(JSON.stringify(result), /SENSITIVE-FAKE-MARKER|PRIVATE-TEST-MARKER/);
  }
  await json('/ai/demo/unknown', 404, { ...as(candidate), method: 'POST' });
  await json('/ai/demo/resume', 403, { ...as(recruiter), method: 'POST' });
});

test('password reset revokes old token and password, logout invalidates new session', async () => {
  const old = candidate.token;
  const raw = crypto.randomBytes(32).toString('hex');
  await User.updateOne({ _id: candidate.user._id }, { $set: {
    resetPasswordToken: crypto.createHash('sha256').update(raw).digest('hex'),
    resetPasswordExpires: new Date(Date.now()+600000),
  } });
  await json('/auth/reset-password', 200, { method: 'POST', data: { token: raw, password: resetPassword } });
  await json('/auth/me', 401, { token: old });
  await json('/auth/login', 401, { method: 'POST', data: { email: 'candidate@example.test', password } });
  candidate = await login('candidate@example.test', resetPassword);
  await json('/auth/reset-password', 400, { method: 'POST', data: { token: raw, password } });
  await json('/auth/logout', 200, { ...as(candidate), method: 'POST' });
  await json('/auth/me', 401, as(candidate));
});
