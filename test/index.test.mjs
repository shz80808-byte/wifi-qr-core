import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildWifiPayload,
  createQrMatrix,
  escapeWifiValue,
  normalizeEncryption,
  qrSvg,
  validateWifiInput,
  wifiQrSvg
} from '../src/index.js';

test('escapes WiFi payload metacharacters', () => {
  assert.equal(escapeWifiValue('a;b:c,d"e\\f'), 'a\\;b\\:c\\,d\\"e\\\\f');
});

test('builds a standard WPA WiFi payload', () => {
  assert.equal(
    buildWifiPayload({ ssid: 'Cafe Guest WiFi', password: 'espresso2026', encryption: 'WPA' }),
    'WIFI:T:WPA;S:Cafe Guest WiFi;P:espresso2026;;'
  );
});

test('escapes SSID and password inside payload', () => {
  assert.equal(
    buildWifiPayload({ ssid: 'Office;5G', password: 'pa:ss,word"1\\', encryption: 'WPA' }),
    'WIFI:T:WPA;S:Office\\;5G;P:pa\\:ss\\,word\\"1\\\\;;'
  );
});

test('hidden network adds H:true', () => {
  assert.equal(
    buildWifiPayload({ ssid: 'HiddenNet', password: 'secret', encryption: 'WPA', hidden: true }),
    'WIFI:T:WPA;S:HiddenNet;P:secret;H:true;;'
  );
});

test('open network omits password', () => {
  assert.equal(
    buildWifiPayload({ ssid: 'OpenNet', password: 'ignored', encryption: 'nopass' }),
    'WIFI:T:nopass;S:OpenNet;;'
  );
});

test('WPA3-only emits SAE only when base encryption is WPA', () => {
  assert.equal(normalizeEncryption('WPA', { wpa3Only: true }), 'SAE');
  assert.equal(normalizeEncryption('WEP', { wpa3Only: true }), 'WEP');
  assert.equal(
    buildWifiPayload({ ssid: 'WPA3Net', password: 'secret', encryption: 'WPA', wpa3only: true }),
    'WIFI:T:SAE;S:WPA3Net;P:secret;;'
  );
});

test('unknown encryption falls back to WPA and missing SSID returns empty payload', () => {
  assert.equal(normalizeEncryption('unexpected'), 'WPA');
  assert.equal(buildWifiPayload({ ssid: ' ', password: 'secret' }), '');
});

test('validation requires SSID and password for encrypted networks', () => {
  assert.deepEqual(validateWifiInput({ ssid: '', password: '' }).ok, false);
  assert.deepEqual(validateWifiInput({ ssid: 'OpenNet', encryption: 'nopass' }).ok, true);
  assert.deepEqual(validateWifiInput({ ssid: 'Net', encryption: 'WPA' }).errors.password, 'Password is required unless the network is open.');
});

test('QR matrix is square and non-empty', () => {
  const matrix = createQrMatrix('WIFI:T:WPA;S:Cafe;P:test;;');
  assert.ok(matrix.length >= 21);
  assert.equal(matrix.every((row) => row.length === matrix.length), true);
  assert.equal(matrix.flat().some(Boolean), true);
});

test('renders standalone SVG', () => {
  const svg = qrSvg('hello', { size: 256, margin: 4, title: 'Test QR' });
  assert.match(svg, /^<svg /);
  assert.match(svg, /width="256"/);
  assert.match(svg, /<title>Test QR<\/title>/);
  assert.match(svg, /<path d="M/);
});

test('renders WiFi QR SVG and rejects missing SSID', () => {
  const svg = wifiQrSvg({ ssid: 'Cafe', password: 'secret' });
  assert.match(svg, /^<svg /);
  assert.throws(() => wifiQrSvg({ ssid: '', password: 'secret' }), /without an SSID/);
});
