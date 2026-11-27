import { md5Hex, sha256Hex } from '../engines/linux/engine';

export function generateSecurePassword(options: {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}): string {
  const sets: string[] = [];
  if (options.uppercase) sets.push('ABCDEFGHJKLMNPQRSTUVWXYZ');
  if (options.lowercase) sets.push('abcdefghijkmnopqrstuvwxyz');
  if (options.numbers) sets.push('23456789');
  if (options.symbols) sets.push('!@#$%^&*()-_=+[]{}');
  if (sets.length === 0) sets.push('abcdefghijkmnopqrstuvwxyz23456789');

  const combined = sets.join('');
  const length = Math.min(64, Math.max(8, options.length));
  const randomBytes = new Uint32Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(randomBytes);
  } else {
    for (let i = 0; i < length; i++) randomBytes[i] = Math.floor(Math.random() * 0xffffffff);
  }

  const chars: string[] = [];
  for (let i = 0; i < length; i++) {
    chars.push(combined[randomBytes[i] % combined.length]);
  }
  return chars.join('');
}

export function evaluatePasswordStrength(password: string): {
  score: number;
  label: 'Very Weak' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  entropyBits: number;
  feedback: string[];
} {
  if (!password) {
    return { score: 0, label: 'Very Weak', entropyBits: 0, feedback: ['Enter a password to evaluate.'] };
  }
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32;

  const entropyBits = Math.round(password.length * Math.log2(Math.max(1, pool)));
  const feedback: string[] = [];
  if (password.length < 12) feedback.push('Use at least 12 characters.');
  if (!/[A-Z]/.test(password)) feedback.push('Add uppercase letters.');
  if (!/[a-z]/.test(password)) feedback.push('Add lowercase letters.');
  if (!/[0-9]/.test(password)) feedback.push('Include numbers.');
  if (!/[^a-zA-Z0-9]/.test(password)) feedback.push('Include special symbols.');
  if (/^(password|123456|qwerty|admin|india123)/i.test(password)) {
    feedback.push('Avoid common dictionary words or predictable sequences.');
  }

  let score = 0;
  if (entropyBits >= 28) score = 25;
  if (entropyBits >= 45) score = 50;
  if (entropyBits >= 65) score = 75;
  if (entropyBits >= 85 && feedback.length === 0) score = 100;
  else if (entropyBits >= 80) score = Math.max(score, 85);

  const label =
    score >= 90 ? 'Very Strong' : score >= 70 ? 'Strong' : score >= 45 ? 'Fair' : score >= 25 ? 'Weak' : 'Very Weak';

  return { score, label, entropyBits, feedback };
}

export function encodeBase64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return typeof btoa === 'function' ? btoa(bin) : Buffer.from(bytes).toString('base64');
}

export function decodeBase64(input: string): string {
  const cleaned = input.trim();
  const bin = typeof atob === 'function' ? atob(cleaned) : Buffer.from(cleaned, 'base64').toString('binary');
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function textToHex(input: string): string {
  return Array.from(new TextEncoder().encode(input))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join(' ');
}

export function hexToText(hex: string): string {
  const cleaned = hex.replace(/[^0-9a-fA-F]/g, '');
  if (cleaned.length % 2 !== 0) throw new Error('Hex input must have an even number of hex digits.');
  const bytes = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < cleaned.length; i += 2) {
    bytes[i / 2] = parseInt(cleaned.slice(i, i + 2), 16);
  }
  return new TextDecoder().decode(bytes);
}

export function textToBinary(input: string): string {
  return Array.from(new TextEncoder().encode(input))
    .map((b) => b.toString(2).padStart(8, '0'))
    .join(' ');
}

export function binaryToText(binary: string): string {
  const groups = binary.trim().split(/\s+/).filter(Boolean);
  const bytes = new Uint8Array(groups.length);
  for (let i = 0; i < groups.length; i++) {
    if (!/^[01]{1,8}$/.test(groups[i])) throw new Error(`Invalid binary byte: "${groups[i]}"`);
    bytes[i] = parseInt(groups[i], 2);
  }
  return new TextDecoder().decode(bytes);
}

export function textToAsciiCodes(input: string): string {
  return Array.from(input).map((ch) => ch.charCodeAt(0)).join(' ');
}

export function asciiCodesToText(codes: string): string {
  return codes
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((n) => {
      const code = Number(n);
      if (Number.isNaN(code) || code < 0 || code > 1114111) throw new Error(`Invalid code: ${n}`);
      return String.fromCharCode(code);
    })
    .join('');
}

export function caesarCipher(text: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26;
  return text.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
  });
}

export function rot13(text: string): string {
  return caesarCipher(text, 13);
}

const MORSE_MAP: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
  K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
  U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  ' ': '/',
};
const MORSE_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_MAP).map(([k, v]) => [v, k])
);

export function textToMorse(input: string): string {
  return input
    .toUpperCase()
    .split('')
    .map((ch) => MORSE_MAP[ch] || '')
    .filter(Boolean)
    .join(' ');
}

export function morseToText(morse: string): string {
  return morse
    .trim()
    .split(/\s+/)
    .map((token) => (token === '/' ? ' ' : MORSE_REVERSE[token] || '?'))
    .join('');
}

export function decodeJwtUnverified(token: string): {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signaturePresent: boolean;
  expired: boolean | null;
} {
  const parts = token.trim().split('.');
  if (parts.length < 2) throw new Error('A JWT must contain at least header.payload segments separated by dots.');
  const decodePart = (segment: string) => {
    const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
    const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
    return JSON.parse(decodeBase64(normalized + pad)) as Record<string, unknown>;
  };
  const header = decodePart(parts[0]);
  const payload = decodePart(parts[1]);
  let expired: boolean | null = null;
  if (typeof payload.exp === 'number') {
    expired = Date.now() / 1000 > payload.exp;
  }
  return {
    header,
    payload,
    signaturePresent: Boolean(parts[2] && parts[2].length > 0),
    expired,
  };
}

export function analyzeUrlRiskIndicators(rawUrl: string): {
  riskScore: number;
  level: 'Low Indicator' | 'Medium Indicator' | 'High Indicator';
  indicators: string[];
  disclaimer: string;
} {
  const indicators: string[] = [];
  let riskScore = 0;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') {
      riskScore += 25;
      indicators.push(`Uses insecure protocol (${parsed.protocol}) instead of HTTPS.`);
    }
    if (/^\d+\.\d+\.\d+\.\d+$/.test(parsed.hostname)) {
      riskScore += 30;
      indicators.push('Uses a raw IPv4 address instead of a registered domain name.');
    }
    if (parsed.hostname.includes('xn--')) {
      riskScore += 30;
      indicators.push('Contains Punycode (xn--) which can indicate homograph spoofing.');
    }
    if (parsed.username || rawUrl.includes('@')) {
      riskScore += 25;
      indicators.push('Contains "@" credential syntax in URL authority, often abused in phishing.');
    }
    if (parsed.hostname.split('.').length >= 4) {
      riskScore += 15;
      indicators.push('Contains excessive subdomains that may disguise the true registrable domain.');
    }
    if (/(login|verify|kyc|upi|bank|update|urgent|reward)/i.test(parsed.href)) {
      riskScore += 20;
      indicators.push('Contains high-urgency credential/banking keywords commonly seen in phishing lures.');
    }
    if (rawUrl.length > 90) {
      riskScore += 10;
      indicators.push('Unusually long URL string (> 90 characters).');
    }
  } catch {
    return {
      riskScore: 100,
      level: 'High Indicator',
      indicators: ['Malformed URL syntax.'],
      disclaimer: 'Heuristic inspection only — not a guaranteed safety verdict.',
    };
  }
  if (indicators.length === 0) {
    indicators.push('No obvious structural phishing heuristics triggered. Always verify domain authenticity independently.');
  }
  const capped = Math.min(100, riskScore);
  return {
    riskScore: capped,
    level: capped >= 55 ? 'High Indicator' : capped >= 25 ? 'Medium Indicator' : 'Low Indicator',
    indicators,
    disclaimer: 'Heuristic inspection only — never rely solely on automated indicators as a guaranteed safety verdict.',
  };
}

export function analyzePhishingEmail(rawEmail: string): {
  riskScore: number;
  level: 'Low Indicator' | 'Medium Indicator' | 'High Indicator';
  findings: string[];
  disclaimer: string;
} {
  const findings: string[] = [];
  let score = 0;
  const fromMatch = rawEmail.match(/^From:.*@([a-zA-Z0-9.-]+)/im);
  const replyMatch = rawEmail.match(/^Reply-To:.*@([a-zA-Z0-9.-]+)/im);
  if (fromMatch && replyMatch && fromMatch[1].toLowerCase() !== replyMatch[1].toLowerCase()) {
    score += 35;
    findings.push(`Domain mismatch: From (@${fromMatch[1]}) differs from Reply-To (@${replyMatch[1]}).`);
  }
  if (/SPF:\s*fail|DKIM:\s*fail/i.test(rawEmail)) {
    score += 35;
    findings.push('Authentication header reports SPF or DKIM failure.');
  }
  if (/(immediately|account suspended|kyc expired|within 24 hours|click below to verify|share otp|upi pin)/i.test(rawEmail)) {
    score += 25;
    findings.push('Urgency or credential/OTP/UPI harvesting phrasing detected.');
  }
  if (/http:\/\/[^\s]+/i.test(rawEmail)) {
    score += 15;
    findings.push('Contains unencrypted http:// link.');
  }
  if (/\.(exe|scr|js|vbs|bat|zip|iso)\b/i.test(rawEmail)) {
    score += 20;
    findings.push('Mentions high-risk executable or archive attachment extension.');
  }
  if (findings.length === 0) {
    findings.push('No high-risk heuristic indicators matched. Confirm sender identity out-of-band before acting.');
  }
  const capped = Math.min(100, score);
  return {
    riskScore: capped,
    level: capped >= 55 ? 'High Indicator' : capped >= 25 ? 'Medium Indicator' : 'Low Indicator',
    findings,
    disclaimer: 'Heuristic indicators only — not a guaranteed verdict. Never share OTPs, UPI PINs, or passwords over email.',
  };
}

export async function sha512HexAsync(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-512', bytes);
    return Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return sha256Hex(input) + sha256Hex(input + ':512');
}

export { sha256Hex, md5Hex };
