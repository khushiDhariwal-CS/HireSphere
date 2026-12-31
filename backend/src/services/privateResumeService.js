import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ApiError } from '../utils/ApiError.js';

const root = fileURLToPath(new URL('../../uploads/', import.meta.url));
const storageId = /^[a-f0-9]{64}$/;

export function validateResumeFile(file) {
  if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
    throw new ApiError(400, 'Please upload a nonempty PDF or TXT resume.');
  }
  if (file.mimetype === 'application/pdf' && file.buffer.subarray(0, 5).toString() === '%PDF-') return;
  if (file.mimetype === 'text/plain' && !file.buffer.includes(0)) {
    try { new TextDecoder('utf-8', { fatal: true }).decode(file.buffer); return; } catch { /* invalid text */ }
  }
  throw new ApiError(400, 'Only valid PDF and UTF-8 TXT resumes are supported.');
}

export async function storeResume(file) {
  validateResumeFile(file);
  await fs.mkdir(root, { recursive: true, mode: 0o700 });
  const id = crypto.randomBytes(32).toString('hex');
  await fs.writeFile(path.join(root, id), file.buffer, { mode: 0o600, flag: 'wx' });
  return id;
}

export function getResumePath(id) {
  if (typeof id !== 'string' || !storageId.test(id)) throw new ApiError(404, 'Resume file unavailable.');
  return path.join(root, id);
}

export async function removeResume(id) {
  const file = getResumePath(id);
  try { await fs.unlink(file); } catch (error) { if (error.code !== 'ENOENT') throw error; }
}
