export type WifiEncryption = 'WPA' | 'WEP' | 'nopass' | 'SAE';
export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export interface WifiQrInput {
  ssid?: string;
  password?: string;
  encryption?: string;
  hidden?: boolean | number | string;
  wpa3Only?: boolean | number | string;
  wpa3only?: boolean | number | string;
}

export interface WifiValidationResult {
  ok: boolean;
  errors: Record<string, string>;
  encryption: string;
}

export interface QrRenderOptions {
  size?: number;
  margin?: number;
  foreground?: string;
  background?: string;
  errorCorrection?: ErrorCorrectionLevel;
  title?: string;
}

export function truthy(value: unknown): boolean;
export function escapeWifiValue(value: unknown): string;
export function normalizeEncryption(encryption?: string, options?: { wpa3Only?: boolean | number | string }): string;
export function buildWifiPayload(input?: WifiQrInput): string;
export function validateWifiInput(input?: WifiQrInput): WifiValidationResult;
export function createQrMatrix(text: string, options?: { errorCorrection?: ErrorCorrectionLevel }): boolean[][];
export function qrSvg(text: string, options?: QrRenderOptions): string;
export function wifiQrSvg(wifiOptions: WifiQrInput, renderOptions?: QrRenderOptions): string;
