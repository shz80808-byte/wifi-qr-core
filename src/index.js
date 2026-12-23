import QRCode from 'qrcode-generator';

const WIFI_ENCRYPTION_TYPES = new Set(['WPA', 'WEP', 'nopass']);
const QR_ERROR_CORRECTION_LEVELS = new Set(['L', 'M', 'Q', 'H']);

export function truthy(value) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  return ['true', 'on', 'yes', '1'].includes(String(value ?? '').trim().toLowerCase());
}

export function escapeWifiValue(value) {
  return String(value ?? '').replace(/([\\;,:"])/g, '\\$1');
}

export function normalizeEncryption(encryption = 'WPA', { wpa3Only = false } = {}) {
  let type = WIFI_ENCRYPTION_TYPES.has(encryption) ? encryption : 'WPA';
  if (type === 'WPA' && truthy(wpa3Only)) type = 'SAE';
  return type;
}

export function buildWifiPayload({
  ssid,
  password = '',
  encryption = 'WPA',
  hidden = false,
  wpa3Only = false,
  wpa3only
} = {}) {
  const cleanSsid = String(ssid ?? '').trim();
  if (!cleanSsid) return '';

  const type = normalizeEncryption(encryption, {
    wpa3Only: wpa3only !== undefined ? wpa3only : wpa3Only
  });

  let payload = `WIFI:T:${type};S:${escapeWifiValue(cleanSsid)};`;
  if (type !== 'nopass') payload += `P:${escapeWifiValue(String(password ?? ''))};`;
  if (truthy(hidden)) payload += 'H:true;';
  return `${payload};`;
}

export function validateWifiInput(input = {}) {
  const errors = {};
  const ssid = String(input.ssid ?? '').trim();
  const encryption = normalizeEncryption(input.encryption ?? 'WPA', {
    wpa3Only: input.wpa3only !== undefined ? input.wpa3only : input.wpa3Only
  });

  if (!ssid) errors.ssid = 'Network name (SSID) is required.';
  if (encryption !== 'nopass' && !String(input.password ?? '')) {
    errors.password = 'Password is required unless the network is open.';
  }

  return {
    ok: Object.keys(errors).length === 0,
    errors,
    encryption
  };
}

export function createQrMatrix(text, { errorCorrection = 'M' } = {}) {
  const value = String(text ?? '');
  if (!value) throw new Error('QR content must not be empty.');
  const level = QR_ERROR_CORRECTION_LEVELS.has(errorCorrection) ? errorCorrection : 'M';
  const qr = QRCode(0, level);
  qr.addData(value);
  qr.make();

  const size = qr.getModuleCount();
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => qr.isDark(row, column))
  );
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function qrSvg(text, {
  size = 512,
  margin = 4,
  foreground = '#000000',
  background = '#ffffff',
  errorCorrection = 'M',
  title = 'QR code'
} = {}) {
  const matrix = createQrMatrix(text, { errorCorrection });
  const modules = matrix.length;
  const quietZone = Math.max(0, Number.isFinite(Number(margin)) ? Number(margin) : 4);
  const viewSize = modules + quietZone * 2;
  const dimension = Number.isFinite(Number(size)) && Number(size) > 0 ? Number(size) : 512;
  const path = [];

  for (let row = 0; row < modules; row += 1) {
    for (let column = 0; column < modules; column += 1) {
      if (matrix[row][column]) {
        path.push(`M${column + quietZone},${row + quietZone}h1v1h-1z`);
      }
    }
  }

  const backgroundRect = background && background !== 'transparent'
    ? `<rect width="100%" height="100%" fill="${escapeXml(background)}"/>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${dimension}" height="${dimension}" viewBox="0 0 ${viewSize} ${viewSize}" role="img" aria-label="${escapeXml(title)}"><title>${escapeXml(title)}</title>${backgroundRect}<path d="${path.join('')}" fill="${escapeXml(foreground)}"/></svg>`;
}

export function wifiQrSvg(wifiOptions, renderOptions = {}) {
  const payload = buildWifiPayload(wifiOptions);
  if (!payload) throw new Error('Cannot render a WiFi QR code without an SSID.');
  return qrSvg(payload, renderOptions);
}
