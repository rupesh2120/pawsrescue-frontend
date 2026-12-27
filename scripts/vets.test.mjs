import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const compile = source => ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const url = source => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const sdkSource = fs.readFileSync(new URL('../src/services/googlePlaces.ts', import.meta.url), 'utf8');
const serviceSource = fs.readFileSync(new URL('../src/services/vets.ts', import.meta.url), 'utf8');
const sdkUrl = url(compile(sdkSource.replace('import.meta.env.VITE_GOOGLE_MAPS_API_KEY', "'test-browser-key'")));
const { findVets } = await import(url(compile(serviceSource.replace("'./googlePlaces'", JSON.stringify(sdkUrl)))));
const location = { lat: 28.6, lon: 77.2, label: 'Delhi' };
let search;
globalThis.window = {
  setTimeout, clearTimeout,
  google: { maps: { importLibrary: async () => ({ Place: { searchNearby: request => search(request) }, SearchNearbyRankPreference: { DISTANCE: 'DISTANCE' } }) } },
};
globalThis.document = { createElement: () => ({}) };
const place = (id, name, lat) => ({ id, displayName: name, location: { lat: () => lat, lng: () => 77.2 }, nationalPhoneNumber: '0123456789' });

test('nearest first, duplicates removed, ownership is not guessed', async () => {
  search = async request => {
    assert.deepEqual(request.includedTypes, ['veterinary_care']);
    assert.equal(request.maxResultCount, 20);
    return { places: [place('far', 'Pet Care', 28.8), place('gov', 'Govt Veterinary Hospital', 28.61), place('gov', 'Govt Veterinary Hospital', 28.61)] };
  };
  const result = await findVets(location, new AbortController().signal);
  assert.equal(result.radius, 15);
  assert.deepEqual(result.vets.map(v => v.id), ['gov', 'far']);
  assert.equal(result.vets[0].category, 'Government');
  assert.equal(result.vets[1].category, 'Unspecified');
});

test('widen only after successful empty response', async () => {
  const radii = [];
  search = async request => { radii.push(request.locationRestriction.radius); return { places: radii.length === 1 ? [] : [place('vet', 'Vet Clinic', 28.7)] }; };
  assert.equal((await findVets(location, new AbortController().signal)).radius, 50);
  assert.deepEqual(radii, [15000, 50000]);
});

test('provider error is not retried or exposed as raw HTML', async () => {
  let calls = 0;
  search = async () => { calls++; throw new Error('<html>502</html>'); };
  await assert.rejects(findVets(location, new AbortController().signal), /Google Places is unavailable/);
  assert.equal(calls, 1);
});

test('cancellation stops waiting and prevents a wider search', async () => {
  const controller = new AbortController();
  search = async () => { controller.abort(); return { places: [] }; };
  await assert.rejects(findVets(location, controller.signal), { name: 'AbortError' });
});

test('missing key fails immediately with an actionable message', async () => {
  const sdk = await import(url(compile(sdkSource.replace('import.meta.env.VITE_GOOGLE_MAPS_API_KEY', "''"))));
  await assert.rejects(sdk.loadPlaces(), /not configured/);
});

test('hard deadline ends SDK wait', async () => {
  const sdk = await import(sdkUrl);
  const realTimer = globalThis.setTimeout;
  globalThis.setTimeout = callback => realTimer(callback, 1);
  try { await assert.rejects(sdk.bounded(new Promise(() => {}), new AbortController().signal), /took too long/); }
  finally { globalThis.setTimeout = realTimer; }
});
