export interface SubnetResult {
  valid: boolean;
  error?: string;
  ip: string;
  cidr: number;
  subnetMask: string;
  wildcardMask: string;
  networkAddress: string;
  broadcastAddress: string;
  firstUsable: string;
  lastUsable: string;
  totalHosts: number;
  usableHosts: number;
  ipClass: string;
  isPrivate: boolean;
}

export function isValidIPv4(ip: string): boolean {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return false;
  return parts.every((p) => /^\d+$/.test(p) && Number(p) >= 0 && Number(p) <= 255 && String(Number(p)) === p);
}

export function isValidIPv6(ip: string): boolean {
  const trimmed = ip.trim();
  if (!trimmed || trimmed.includes(':::')) return false;
  const doubleColons = trimmed.split('::');
  if (doubleColons.length > 2) return false;
  const groups = trimmed.split(':').filter((g) => g.length > 0);
  if (doubleColons.length === 1 && groups.length !== 8) return false;
  if (doubleColons.length === 2 && groups.length > 7) return false;
  return groups.every((g) => /^[0-9a-fA-F]{1,4}$/.test(g));
}

export function ipv4ToInt(ip: string): number {
  const parts = ip.split('.').map(Number);
  return (((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3]) >>> 0;
}

export function intToIpv4(num: number): string {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
}

export function calculateSubnet(ip: string, cidr: number): SubnetResult {
  const cleanIp = ip.trim();
  if (!isValidIPv4(cleanIp)) {
    return {
      valid: false,
      error: 'Enter a valid IPv4 address (e.g., 192.168.42.10).',
      ip: cleanIp,
      cidr,
      subnetMask: '',
      wildcardMask: '',
      networkAddress: '',
      broadcastAddress: '',
      firstUsable: '',
      lastUsable: '',
      totalHosts: 0,
      usableHosts: 0,
      ipClass: '-',
      isPrivate: false,
    };
  }
  if (!Number.isInteger(cidr) || cidr < 0 || cidr > 32) {
    return {
      valid: false,
      error: 'CIDR prefix must be an integer between 0 and 32.',
      ip: cleanIp,
      cidr,
      subnetMask: '',
      wildcardMask: '',
      networkAddress: '',
      broadcastAddress: '',
      firstUsable: '',
      lastUsable: '',
      totalHosts: 0,
      usableHosts: 0,
      ipClass: '-',
      isPrivate: false,
    };
  }

  const ipInt = ipv4ToInt(cleanIp);
  const maskInt = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;
  const totalHosts = Math.pow(2, 32 - cidr);
  const usableHosts = cidr >= 31 ? totalHosts : Math.max(0, totalHosts - 2);
  const firstUsable = cidr >= 31 ? intToIpv4(networkInt) : intToIpv4((networkInt + 1) >>> 0);
  const lastUsable = cidr >= 31 ? intToIpv4(broadcastInt) : intToIpv4((broadcastInt - 1) >>> 0);

  const firstOctet = (ipInt >>> 24) & 255;
  const secondOctet = (ipInt >>> 16) & 255;
  const ipClass =
    firstOctet < 128 ? 'A' : firstOctet < 192 ? 'B' : firstOctet < 224 ? 'C' : firstOctet < 240 ? 'D (Multicast)' : 'E (Reserved)';
  const isPrivate =
    firstOctet === 10 ||
    (firstOctet === 172 && secondOctet >= 16 && secondOctet <= 31) ||
    (firstOctet === 192 && secondOctet === 168);

  return {
    valid: true,
    ip: cleanIp,
    cidr,
    subnetMask: intToIpv4(maskInt),
    wildcardMask: intToIpv4(wildcardInt),
    networkAddress: intToIpv4(networkInt),
    broadcastAddress: intToIpv4(broadcastInt),
    firstUsable,
    lastUsable,
    totalHosts,
    usableHosts,
    ipClass,
    isPrivate,
  };
}

export interface VirtualDevice {
  id: string;
  label: string;
  role: 'workstation' | 'switch' | 'router' | 'firewall' | 'server' | 'dns';
  ip: string;
  cidr: number;
  gateway: string;
  dns: string;
  x: number;
  y: number;
  openPorts: number[];
}

export interface FirewallRule {
  id: string;
  action: 'ALLOW' | 'DENY';
  protocol: 'TCP' | 'UDP' | 'ICMP';
  port: number | 'ANY';
  sourceSubnet: string;
  description: string;
}

export interface PacketSimulationResult {
  delivered: boolean;
  hops: string[];
  verdict: string;
  explanation: string;
}

export const DEFAULT_VIRTUAL_DEVICES: VirtualDevice[] = [
  { id: 'pc-1', label: 'Student PC', role: 'workstation', ip: '192.168.10.15', cidr: 24, gateway: '192.168.10.1', dns: '192.168.20.53', x: 90, y: 160, openPorts: [] },
  { id: 'sw-1', label: 'LAN Switch', role: 'switch', ip: '192.168.10.2', cidr: 24, gateway: '192.168.10.1', dns: '192.168.20.53', x: 250, y: 160, openPorts: [] },
  { id: 'rtr-1', label: 'Core Router', role: 'router', ip: '192.168.10.1', cidr: 24, gateway: '192.168.20.1', dns: '192.168.20.53', x: 420, y: 160, openPorts: [22] },
  { id: 'fw-1', label: 'Perimeter Firewall', role: 'firewall', ip: '192.168.20.1', cidr: 24, gateway: '192.168.20.1', dns: '192.168.20.53', x: 590, y: 160, openPorts: [] },
  { id: 'srv-web', label: 'Intranet Web Server', role: 'server', ip: '192.168.20.80', cidr: 24, gateway: '192.168.20.1', dns: '192.168.20.53', x: 760, y: 90, openPorts: [80, 443] },
  { id: 'srv-dns', label: 'Internal DNS Server', role: 'dns', ip: '192.168.20.53', cidr: 24, gateway: '192.168.20.1', dns: '192.168.20.53', x: 760, y: 230, openPorts: [53] },
];

export const DEFAULT_FIREWALL_RULES: FirewallRule[] = [
  { id: 'r1', action: 'ALLOW', protocol: 'TCP', port: 443, sourceSubnet: '192.168.10.0/24', description: 'Permit HTTPS from student VLAN' },
  { id: 'r2', action: 'ALLOW', protocol: 'UDP', port: 53, sourceSubnet: '192.168.10.0/24', description: 'Permit DNS lookups' },
  { id: 'r3', action: 'ALLOW', protocol: 'ICMP', port: 'ANY', sourceSubnet: '192.168.10.0/24', description: 'Permit diagnostic ping' },
  { id: 'r4', action: 'DENY', protocol: 'TCP', port: 4444, sourceSubnet: '0.0.0.0/0', description: 'Block suspicious reverse-shell port' },
];

function ipInSubnet(ip: string, subnetCidr: string): boolean {
  const [netIp, prefixStr] = subnetCidr.split('/');
  const prefix = Number(prefixStr);
  if (!isValidIPv4(ip) || !isValidIPv4(netIp) || Number.isNaN(prefix)) return false;
  if (prefix === 0) return true;
  const mask = (0xffffffff << (32 - prefix)) >>> 0;
  return ((ipv4ToInt(ip) & mask) >>> 0) === ((ipv4ToInt(netIp) & mask) >>> 0);
}

export function simulatePacketFlow(params: {
  source: VirtualDevice;
  destination: VirtualDevice;
  protocol: 'TCP' | 'UDP' | 'ICMP';
  port: number;
  routerIp: string;
  firewallRules: FirewallRule[];
}): PacketSimulationResult {
  const { source, destination, protocol, port, routerIp, firewallRules } = params;
  const hops: string[] = [source.id];

  if (!isValidIPv4(source.ip) || !isValidIPv4(destination.ip)) {
    return {
      delivered: false,
      hops,
      verdict: 'INVALID IP CONFIGURATION',
      explanation: 'Source or destination device has an invalid IPv4 address.',
    };
  }

  const srcSubnet = calculateSubnet(source.ip, source.cidr);
  const dstSubnet = calculateSubnet(destination.ip, destination.cidr);

  if (srcSubnet.networkAddress === dstSubnet.networkAddress && source.cidr === destination.cidr) {
    hops.push('sw-1', destination.id);
    return {
      delivered: true,
      hops,
      verdict: 'DELIVERED (LOCAL LAN)',
      explanation: `Both hosts share subnet ${srcSubnet.networkAddress}/${source.cidr}; switched directly at Layer 2.`,
    };
  }

  // Cross-subnet requires valid default gateway matching router IP
  if (source.gateway !== routerIp) {
    hops.push('sw-1');
    return {
      delivered: false,
      hops,
      verdict: 'ROUTING FAILED (BAD GATEWAY)',
      explanation: `${source.label} gateway (${source.gateway}) does not match Core Router IP (${routerIp}). Update Default Gateway to ${routerIp}.`,
    };
  }

  hops.push('sw-1', 'rtr-1', 'fw-1');

  // Evaluate ordered firewall rules (first match wins, implicit deny at end)
  for (const rule of firewallRules) {
    const protoMatch = rule.protocol === protocol;
    const portMatch = rule.port === 'ANY' || rule.port === port;
    const srcMatch = ipInSubnet(source.ip, rule.sourceSubnet);
    if (protoMatch && portMatch && srcMatch) {
      if (rule.action === 'DENY') {
        return {
          delivered: false,
          hops,
          verdict: `BLOCKED BY FIREWALL (${rule.id.toUpperCase()})`,
          explanation: `Matched rule "${rule.description}" — packet dropped at Perimeter Firewall.`,
        };
      }
      hops.push(destination.id);
      if (protocol !== 'ICMP' && !destination.openPorts.includes(port)) {
        return {
          delivered: false,
          hops,
          verdict: `CONNECTION REFUSED (PORT ${port} CLOSED)`,
          explanation: `Packet passed firewall (${rule.id.toUpperCase()}), but ${destination.label} is not listening on ${protocol}/${port}.`,
        };
      }
      return {
        delivered: true,
        hops,
        verdict: `DELIVERED (${protocol}/${port} ALLOWED)`,
        explanation: `Routed via ${routerIp}, permitted by firewall rule "${rule.description}", and accepted by ${destination.label}.`,
      };
    }
  }

  return {
    delivered: false,
    hops,
    verdict: 'BLOCKED (IMPLICIT DENY)',
    explanation: `No firewall ALLOW rule matched ${protocol}/${port} from ${source.ip}. Add an explicit ALLOW rule or use an allowed service port.`,
  };
}
