# wifi-qr-core

Small MIT-licensed JavaScript helpers for creating WiFi QR payloads and rendering them as SVG. This is the narrow frontend core extracted from [MyWiFiQR](https://mywifiqr.com/) so other projects can generate compatible WiFi QR codes without copying site markup, analytics, ads, or deployment code.

## Scope

Included:

- WiFi QR payload encoding (`WIFI:T:...`) with the escaping rules scanners expect
- WPA/WPA2/WPA3 transition handling, legacy WEP, open networks, hidden networks, and WPA3-only/SAE output
- Input validation helpers
- Dependency-light QR matrix and SVG rendering helpers

Deliberately excluded:

- MyWiFiQR site HTML/CSS templates and visual design
- Analytics, advertising, consent, tracking, domain, and deployment configuration
- Any private keys, tokens, or operational configuration
- Account/server-side functionality (there is none in this package)

## Install

```bash
npm install github:shz80808-byte/wifi-qr-core
```

(The package is source-first; no npm registry publish is required for the initial MIT release.)

For local development:

```bash
npm install
npm test
```

## Quick start

```js
import { buildWifiPayload, wifiQrSvg } from 'wifi-qr-core';

const payload = buildWifiPayload({
  ssid: 'Cafe Guest WiFi',
  password: 'espresso2026',
  encryption: 'WPA'
});
// WIFI:T:WPA;S:Cafe Guest WiFi;P:espresso2026;;

const svg = wifiQrSvg({
  ssid: 'Cafe Guest WiFi',
  password: 'espresso2026',
  encryption: 'WPA'
}, {
  size: 512,
  margin: 4,
  errorCorrection: 'M'
});
```

Write the SVG string directly into a page, an `.svg` file, or convert it to PNG in the browser with a canvas.

## API

### `buildWifiPayload(input)`

Returns a WiFi QR payload string, or an empty string when `ssid` is missing.

```js
buildWifiPayload({
  ssid: 'Office;5G',
  password: 'pa:ss,word"1\\',
  encryption: 'WPA',
  hidden: true
});
// WIFI:T:WPA;S:Office\;5G;P:pa\:ss\,word\"1\\;H:true;;
```

Inputs:

| Field | Notes |
|---|---|
| `ssid` | Required. Leading/trailing whitespace is trimmed. |
| `password` | Required by scanners for encrypted networks. Omitted entirely for `encryption: 'nopass'`. |
| `encryption` | `'WPA'` (default), `'WEP'`, or `'nopass'`. Unknown values safely fall back to WPA. |
| `hidden` | Adds `H:true;` when truthy. |
| `wpa3Only` / `wpa3only` | When WPA is selected, emits `T:SAE` for WPA3-only networks. Use only for true WPA3-only routers; mixed WPA2/WPA3 networks should stay `WPA` for broader iPhone/Android compatibility. |

The encoder escapes `\`, `;`, `,`, `:`, and `"` inside SSIDs and passwords.

### `validateWifiInput(input)`

Returns `{ ok, errors, encryption }` with basic frontend validation. It requires a password unless encryption is `nopass`.

### `createQrMatrix(text, options)`

Returns a boolean QR module matrix using [`qrcode-generator`](https://www.npmjs.com/package/qrcode-generator) (MIT). Options: `{ errorCorrection: 'L' | 'M' | 'Q' | 'H' }`, default `M`.

### `qrSvg(text, options)`

Returns a standalone SVG string. Options include `size`, `margin`, `foreground`, `background`, `errorCorrection`, and `title`.

### `wifiQrSvg(wifiOptions, renderOptions)`

Convenience wrapper combining `buildWifiPayload` and `qrSvg`.

## Security and privacy note

WiFi QR codes store credentials in plain text. Anyone who can scan the printed code can read the network name and password. Use a guest network password, not your primary router or administrator password. This package performs local encoding/rendering only; it does not transmit anything.

## Learn more

- [Free WiFi QR code generator](https://mywifiqr.com/wifi-qr-code-generator/)
- [How WiFi QR codes work](https://mywifiqr.com/how-wifi-qr-code-works/)
- [Printable WiFi sign generator](https://mywifiqr.com/wifi-sign-generator/)
- [MyWiFiQR home](https://mywifiqr.com/)

## License

MIT. See [LICENSE](./LICENSE).
