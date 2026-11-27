// SERVER-ONLY MODULE: Never import this file from React client components!
// Protected CTF flags and quiz answer keys stay strictly on the Express backend.

export const PROTECTED_CTF_FLAGS: Record<string, { flag: string; points: number; difficulty: 'Easy' | 'Medium' | 'Hard' }> = {
  'welcome-banner': { flag: 'CSI{welcome_to_cybersmart_india}', points: 50, difficulty: 'Easy' },
  'base64-dispatch': { flag: 'CSI{base64_is_encoding_not_encryption}', points: 50, difficulty: 'Easy' },
  'caesar-shift-13': { flag: 'CSI{rot13_classic_substitution}', points: 50, difficulty: 'Easy' },
  'hex-beacon': { flag: 'CSI{hexadecimal_bytes_decoded}', points: 50, difficulty: 'Easy' },
  'hidden-dotfile': { flag: 'CSI{ls_la_reveals_hidden_files}', points: 50, difficulty: 'Easy' },
  'grep-audit-trail': { flag: 'CSI{grep_filters_security_logs}', points: 50, difficulty: 'Easy' },
  'http-header-clue': { flag: 'CSI{inspect_response_headers_always}', points: 50, difficulty: 'Easy' },
  'robots-txt-map': { flag: 'CSI{robots_txt_is_public_metadata}', points: 50, difficulty: 'Easy' },
  'dns-txt-record': { flag: 'CSI{dns_txt_records_carry_spf_and_flags}', points: 50, difficulty: 'Easy' },
  'morse-sos-signal': { flag: 'CSI{morse_code_decoded_cleanly}', points: 50, difficulty: 'Easy' },
  'binary-message': { flag: 'CSI{eight_bits_make_one_byte}', points: 50, difficulty: 'Easy' },
  'url-encoded-query': { flag: 'CSI{percent_encoding_decoded}', points: 50, difficulty: 'Easy' },
  'jwt-payload-peek': { flag: 'CSI{jwt_payloads_are_base64url_visible}', points: 100, difficulty: 'Medium' },
  'chmod-permission-audit': { flag: 'CSI{chmod_600_protects_private_keys}', points: 100, difficulty: 'Medium' },
  'sha256-tamper-check': { flag: 'CSI{sha256_detects_single_bit_change}', points: 100, difficulty: 'Medium' },
  'auth-log-bruteforce': { flag: 'CSI{203_0_113_45_ssh_bruteforce}', points: 100, difficulty: 'Medium' },
  'subnet-broadcast-calc': { flag: 'CSI{192_168_42_127_broadcast_addr}', points: 100, difficulty: 'Medium' },
  'magic-bytes-png': { flag: 'CSI{89504e47_is_png_file_signature}', points: 100, difficulty: 'Medium' },
  'cookie-flag-review': { flag: 'CSI{httponly_secure_samesite_cookies}', points: 100, difficulty: 'Medium' },
  'exif-gps-fictional': { flag: 'CSI{jaipur_observatory_metadata_clue}', points: 100, difficulty: 'Medium' },
  'layered-onion-encoding': { flag: 'CSI{multi_layer_hex_b64_rot13_solved}', points: 200, difficulty: 'Hard' },
  'firewall-acl-trace': { flag: 'CSI{implicit_deny_blocks_port_4444}', points: 200, difficulty: 'Hard' },
  'phishing-spf-dkim': { flag: 'CSI{spoofed_reply_to_domain_detected}', points: 200, difficulty: 'Hard' },
  'forensic-timeline-pivot': { flag: 'CSI{cron_persistence_at_0214_utc}', points: 200, difficulty: 'Hard' },
  'idor-api-audit': { flag: 'CSI{enforce_server_side_ownership_check}', points: 200, difficulty: 'Hard' },
};

export function normalizeFlag(input: string): string {
  return input.trim();
}
