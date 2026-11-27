import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzePhishingEmail,
  analyzeUrlRiskIndicators,
  binaryToText,
  caesarCipher,
  decodeBase64,
  decodeJwtUnverified,
  encodeBase64,
  evaluatePasswordStrength,
  generateSecurePassword,
  hexToText,
  morseToText,
  rot13,
  textToBinary,
  textToHex,
  textToMorse,
} from './cyberTools';

test('encoding and decoding utilities round-trip cleanly', () => {
  assert.equal(decodeBase64(encodeBase64('Cybersmart India 2026')), 'Cybersmart India 2026');
  assert.equal(hexToText(textToHex('CSI{hex}')), 'CSI{hex}');
  assert.equal(binaryToText(textToBinary('ABC')), 'ABC');
  assert.equal(rot13(rot13('Cybersmart')), 'Cybersmart');
  assert.equal(caesarCipher('FBEHUVPDUW', -3), 'CYBERSMART');
  assert.equal(morseToText(textToMorse('SOS INDIA')), 'SOS INDIA');
});

test('password generator and strength evaluator work reliably', () => {
  const pwd = generateSecurePassword({ length: 18, uppercase: true, lowercase: true, numbers: true, symbols: true });
  assert.equal(pwd.length, 18);
  const weak = evaluatePasswordStrength('123456');
  assert.ok(weak.score < 30);
  const strong = evaluatePasswordStrength('Cyb3r#Sm@rt!Ind1a99');
  assert.ok(strong.score >= 85);
});

test('JWT decoder parses unverified claims and heuristic analyzers flag phishing indicators', () => {
  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjoiYWFyYXYiLCJyb2xlIjoic3R1ZGVudCJ9.sig';
  const decoded = decodeJwtUnverified(token);
  assert.equal(decoded.payload.role, 'student');

  const urlRisk = analyzeUrlRiskIndicators('http://192.0.2.10/bank-kyc-urgent-login');
  assert.equal(urlRisk.level, 'High Indicator');

  const emailRisk = analyzePhishingEmail('From: alerts@bank.example\nReply-To: scam@bad.invalid\nSPF: fail\nShare OTP immediately');
  assert.equal(emailRisk.level, 'High Indicator');
});
