export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  domain?: string;
  error?: string;
  code?: 'EMPTY' | 'SYNTAX' | 'SCHEME' | 'PRIVATE_HOST' | 'CREDENTIALS';
}

const PRIVATE_HOSTNAME_PATTERNS = [
  /^localhost$/i,
  /\.localhost$/i,
  /\.local$/i,
  /\.internal$/i,
  /^0\.0\.0\.0$/,
  /^::1$/,
  /^\[::1\]$/,
  /^fe80:/i,
  /^fc00:/i,
  /^fd[0-9a-f]{2}:/i,
  /^metadata\.google\.internal$/i,
];

function isPrivateIPv4(hostname: string): boolean {
  const match = hostname.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!match) return false;
  const octets = match.slice(1).map((part) => Number(part));
  if (octets.some((o) => o < 0 || o > 255)) return false;

  const [a, b] = octets;
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // loopback
  if (a === 0) return true; // current network
  if (a === 169 && b === 254) return true; // link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  return false;
}

export function validateScanUrl(rawInput: string): UrlValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      code: 'EMPTY',
      error: 'Enter a public website URL starting with https:// or http://.',
    };
  }

  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate)) {
    if (/^[a-zA-Z]+:/.test(candidate)) {
      return {
        valid: false,
        code: 'SCHEME',
        error: 'Only public http:// and https:// web pages are supported for scanning.',
      };
    }
    candidate = `https://${candidate}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      valid: false,
      code: 'SYNTAX',
      error: 'That does not look like a valid website URL. Example: https://example.org',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      code: 'SCHEME',
      error: `Unsupported protocol "${parsed.protocol}". Use http:// or https://.`,
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      code: 'CREDENTIALS',
      error: 'URLs with embedded usernames or passwords are rejected for security.',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname.includes('.') || hostname.startsWith('.') || hostname.endsWith('.')) {
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') {
      return {
        valid: false,
        code: 'PRIVATE_HOST',
        error: 'Local and private network addresses cannot be scanned for security reasons.',
      };
    }
    return {
      valid: false,
      code: 'SYNTAX',
      error: 'Enter a complete public domain name such as https://example.org.',
    };
  }

  if (
    PRIVATE_HOSTNAME_PATTERNS.some((pattern) => pattern.test(hostname)) ||
    isPrivateIPv4(hostname)
  ) {
    return {
      valid: false,
      code: 'PRIVATE_HOST',
      error: 'Private, loopback, and internal network addresses are blocked to prevent SSRF.',
    };
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString().replace(/\/$/, parsed.pathname === '/' && !parsed.search && !parsed.hash ? '' : '/'),
    domain: hostname.replace(/^www\./, ''),
  };
}
