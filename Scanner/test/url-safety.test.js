import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePublicUrl } from '../src/url-safety.js';

test('rejects loopback and private network addresses', async () => {
  await assert.rejects(validatePublicUrl('http://127.0.0.1/'), /Private and reserved/);
  await assert.rejects(validatePublicUrl('http://192.168.1.10/'), /Private and reserved/);
  await assert.rejects(validatePublicUrl('http://[::1]/'), /Private and reserved/);
  await assert.rejects(validatePublicUrl('http://localhost/'), /complete public domain/);
});

test('rejects unsupported protocols, credentials, and nonstandard ports', async () => {
  await assert.rejects(validatePublicUrl('ftp://example.org/'), /Only http/);
  await assert.rejects(validatePublicUrl('https://user:password@example.org/'), /usernames/);
  await assert.rejects(validatePublicUrl('https://example.org:8443/'), /standard/);
});
