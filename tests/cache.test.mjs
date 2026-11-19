import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { cachedValue, clearCache, invalidateCache, readCached, subscribeCache } from '../src/cache.ts';

beforeEach(clearCache);

// Concurrent screens must share a request instead of duplicating slow API calls.
test('concurrent reads share one request', async () => {
  let calls = 0;
  const load = async () => { calls++; return ['book']; };
  await Promise.all([readCached('/library', load), readCached('/library', load)]);
  assert.equal(calls, 1);
});

// Returning to a loaded page must show cached content while stale data refreshes.
test('stale content stays visible until refreshed', async () => {
  const unsubscribe = subscribeCache('/library', () => {});
  await readCached('/library', async () => ['old']);
  unsubscribe();
  invalidateCache();
  const watch = subscribeCache('/library', () => {});
  let finish;
  const next = new Promise((resolve) => { finish = resolve; });
  assert.deepEqual(await readCached('/library', () => next), ['old']);
  finish(['new']);
  await next;
  await Promise.resolve();
  assert.deepEqual(cachedValue('/library'), ['new']);
  watch();
});

// A response started before an edit must never replace the updated shelf.
test('edits refresh subscribed pages and discard older responses', async () => {
  let finish;
  let calls = 0;
  const load = () => ++calls === 1 ? new Promise((resolve) => { finish = resolve; }) : Promise.resolve(['new']);
  const unsubscribe = subscribeCache('/library', () => {});
  const old = readCached('/library', load);
  invalidateCache();
  finish(['old']);
  await old;
  assert.deepEqual(cachedValue('/library'), ['new']);
  unsubscribe();
});

// Signing out must remove private data and reject responses from the previous account.
test('account changes reject old responses', async () => {
  let finish;
  await readCached('/library', async () => ['private']);
  const old = readCached('/book', () => new Promise((resolve) => { finish = resolve; }));
  clearCache();
  finish('private');
  await assert.rejects(old, /account changed/);
  assert.equal(cachedValue('/library'), undefined);
  assert.equal(cachedValue('/book'), undefined);
});

// Scan polling must reach the API even when a previous status is cached.
test('live reads bypass cached status', async () => {
  const unsubscribe = subscribeCache('/scan', () => {});
  await readCached('/scan', async () => 'queued', 0);
  assert.equal(await readCached('/scan', async () => 'ready', 0), 'ready');
  unsubscribe();
});
