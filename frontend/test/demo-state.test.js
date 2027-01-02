import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoState, demoReducer, filterDemoJobs, getDemoJob, matchingSkills } from '../src/features/demo/demoState.js';

const act = (state, type, jobId = 'frontend', slotId) => demoReducer(state, { type, jobId, slotId });
test('search supports skill, company, location, mixed case and empty states', () => {
  assert.deepEqual(filterDemoJobs(' REACT ').map(job => job.id), ['frontend']);
  assert.deepEqual(filterDemoJobs('sample works').map(job => job.id), ['backend']);
  assert.equal(filterDemoJobs('Remote').length, 2);
  assert.equal(filterDemoJobs('').length, 3);
  assert.equal(filterDemoJobs('no results').length, 0);
});
test('search combines all terms across job attributes regardless of order or whitespace', () => {
  assert.deepEqual(filterDemoJobs('React Remote').map(job => job.id), ['frontend']);
  assert.deepEqual(filterDemoJobs(' REMOTE   react ').map(job => job.id), ['frontend']);
  assert.deepEqual(filterDemoJobs('MongoDB Hybrid').map(job => job.id), ['backend']);
  assert.deepEqual(filterDemoJobs('Figma Internship Remote').map(job => job.id), ['design']);
  assert.deepEqual(filterDemoJobs('React Hybrid'), []);
  assert.deepEqual(filterDemoJobs('React unknown'), []);
  assert.equal(filterDemoJobs('   ').length, 3);
});
test('applying creates an immutable application and prevents duplicates', () => {
  const initial = createDemoState();
  const applied = act(initial, 'apply');
  assert.deepEqual(initial.applications, {});
  assert.deepEqual(applied.applications.frontend, { status: 'applied', history: ['applied'], slotId: null });
  assert.strictEqual(act(applied, 'apply'), applied);
});
test('a review, shortlist and interview share a single ordered candidate timeline', () => {
  let state = act(createDemoState(), 'apply');
  state = act(state, 'review');
  state = act(state, 'shortlist');
  state = act(state, 'interview', 'frontend', 'morning');
  assert.deepEqual(state.applications.frontend, { status: 'interview', history: ['applied', 'reviewing', 'shortlisted', 'interview'], slotId: 'morning' });
  assert.strictEqual(act(state, 'interview', 'frontend', 'afternoon'), state);
});
test('invalid transitions, unknown roles and nonexistent interview slots are rejected', () => {
  let state = createDemoState();
  assert.strictEqual(act(state, 'apply', 'nonexistent'), state);
  assert.strictEqual(act(state, 'review'), state);
  state = act(state, 'apply');
  assert.strictEqual(act(state, 'shortlist'), state);
  assert.strictEqual(act(state, 'interview', 'frontend', 'morning'), state);
  state = act(act(state, 'review'), 'shortlist');
  assert.strictEqual(act(state, 'interview', 'frontend', 'invalid'), state);
  assert.strictEqual(act(state, 'interview'), state);
});
test('multiple sample applications remain independent and reset clears them all', () => {
  let state = act(act(createDemoState(), 'apply', 'frontend'), 'apply', 'backend');
  state = act(state, 'review', 'backend');
  assert.equal(state.applications.frontend.status, 'applied');
  assert.equal(state.applications.backend.status, 'reviewing');
  assert.deepEqual(act(state, 'reset'), createDemoState());
  assert.deepEqual(createDemoState().applications, {});
});
test('skill match is an explicit literal overlap, not an AI inference', () => {
  assert.deepEqual(matchingSkills(getDemoJob('frontend')), ['React', 'TypeScript', 'CSS']);
  assert.deepEqual(matchingSkills(getDemoJob('design')), []);
});
