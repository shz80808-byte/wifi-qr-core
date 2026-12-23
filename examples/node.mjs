import { writeFile } from 'node:fs/promises';
import { buildWifiPayload, wifiQrSvg } from '../src/index.js';

const input = {
  ssid: 'Cafe Guest WiFi',
  password: 'espresso2026',
  encryption: 'WPA'
};

console.log(buildWifiPayload(input));
await writeFile(new URL('./wifi-qr.svg', import.meta.url), wifiQrSvg(input, {
  size: 512,
  margin: 4,
  errorCorrection: 'M',
  title: 'Cafe Guest WiFi QR code'
}));
console.log('Wrote examples/wifi-qr.svg');
