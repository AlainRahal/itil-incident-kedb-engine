/**
 * ITIL v4 Incident Priority, KEDB Matching & Plain-Language Summary Engine.
 * Zero external dependencies; purely deterministic local operations.
 */

const PRIORITY_MATRIX = {
  high: { high: 'P1', medium: 'P2', low: 'P3' },
  medium: { high: 'P2', medium: 'P3', low: 'P4' },
  low: { high: 'P3', medium: 'P4', low: 'P4' }
};

const SLA_MINUTES = {
  P1: { responseMinutes: 15, targetResolutionHours: 4, escalation: 'Major Incident Lead & Infrastructure On-Call' },
  P2: { responseMinutes: 30, targetResolutionHours: 8, escalation: 'Service Desk L2 / Network Engineering' },
  P3: { responseMinutes: 120, targetResolutionHours: 24, escalation: 'Standard Operational Queue' },
  P4: { responseMinutes: 480, targetResolutionHours: 72, escalation: 'Scheduled Maintenance Window' }
};

export const DEFAULT_KEDB = [
  {
    id: 'KEDB-001',
    domain: 'Windows & UEFI',
    keywords: ['0xc000000f', 'inaccessible_boot_device', 'bitlocker', 'bcd', 'efi'],
    rootCause: 'Corrupted EFI Boot Configuration Data (BCD) or SATA controller mode mismatch (AHCI vs RAID).',
    workaround: 'Verify BIOS storage mode matches install, mount EFI partition via diskpart, and run bcdboot C:\\Windows /s S: /f UEFI.',
    plainSummary: 'The computer lost its startup map after a configuration or firmware change. Rebuilding the startup map restores normal boot without wiping user files.'
  },
  {
    id: 'KEDB-002',
    domain: 'Network & L2/L3',
    keywords: ['802.1x', 'stp', 'tcn', 'crc', 'port flap', 'dhcp'],
    rootCause: 'Layer 1 transceiver/cable CRC errors, missing Edge PortFast/BPDU Guard, or stale RADIUS authentication session.',
    workaround: 'Check physical link CRC counters, trace STP topology change port, and reset 802.1X authentication session cleanly.',
    plainSummary: 'A network port was resetting or blocking traffic to protect against loops. Checking the cable/port and refreshing the connection restores stable access.'
  },
  {
    id: 'KEDB-003',
    domain: 'Web, DNS & TLS',
    keywords: ['502', '504', 'err_cert_authority_invalid', 'tls', 'dns', 'nxdomain'],
    rootCause: 'Missing intermediate TLS certificate chain, reverse-proxy timeout mismatch, or stale DNS TTL cache.',
    workaround: 'Deploy fullchain TLS bundle, align proxy keepalive below upstream timeout, and verify authoritative DNS with dig +trace.',
    plainSummary: 'Visitors could not reach the site securely because the server was missing part of its security certificate or waiting too long on a backend step.'
  },
  {
    id: 'KEDB-004',
    domain: 'Tunnel & Routing',
    keywords: ['mtu', 'vpn', 'blackhole', 'ssh hang', 'tls stall', 'fragmentation'],
    rootCause: 'Encapsulation overhead reduced Path MTU below 1500 bytes while intermediate ICMP Fragmentation Needed packets were dropped.',
    workaround: 'Measure max unfragmented payload and clamp TCP MSS (1360 bytes) on the tunnel interface.',
    plainSummary: 'Small health checks worked, but larger secure pages froze because data packets were slightly too big for the encrypted tunnel.'
  }
];

/**
 * Computes ITIL v4 priority (P1-P4) and SLA targets from normalized impact & urgency.
 */
export function classifyIncidentPriority({ impact = 'medium', urgency = 'medium' } = {}) {
  const imp = String(impact).toLowerCase();
  const urg = String(urgency).toLowerCase();
  if (!PRIORITY_MATRIX[imp] || !PRIORITY_MATRIX[imp][urg]) {
    throw new RangeError('impact and urgency must be one of: low, medium, high');
  }
  const priority = PRIORITY_MATRIX[imp][urg];
  return {
    impact: imp,
    urgency: urg,
    priority,
    ...SLA_MINUTES[priority]
  };
}

/**
 * Matches a symptom string against Known Error Database (KEDB) entries deterministically.
 */
export function matchKnownError(symptomText, kedbEntries = DEFAULT_KEDB) {
  const text = String(symptomText || '').toLowerCase();
  if (!text.trim()) return [];
  return kedbEntries
    .map((entry) => {
      const matchedKeywords = entry.keywords.filter((kw) => text.includes(kw.toLowerCase()));
      return { entry, score: matchedKeywords.length, matchedKeywords };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
}

/**
 * Builds both a structured ITIL record and a calm, plain-language stakeholder update.
 */
export function generateStakeholderUpdate({ title, impact = 'medium', urgency = 'medium', symptom = '', verifiedFix = false } = {}) {
  const sla = classifyIncidentPriority({ impact, urgency });
  const matches = matchKnownError(symptom);
  const topMatch = matches[0]?.entry || null;

  const statusLabel = verifiedFix ? 'Resolved & Verified' : 'Investigating / Mitigating';
  const plainExplanation = topMatch
    ? topMatch.plainSummary
    : 'Our engineering team has isolated the affected component and is applying a verified, step-by-step fix.';

  const plainUpdate = [
    `Status: ${statusLabel} (${sla.priority})`,
    `Summary: ${title || 'Service Incident Update'}`,
    `What happened (in plain language): ${plainExplanation}`,
    verifiedFix
      ? 'Verification: Normal service behavior has been confirmed with health checks and rollback safeguards in place.'
      : `Next milestone: Targeted response within ${sla.responseMinutes} minutes (${sla.escalation}).`
  ].join('\n');

  return {
    itil: {
      title: title || 'Service Incident Update',
      status: statusLabel,
      ...sla,
      matchedKedbId: topMatch ? topMatch.id : null,
      rootCause: topMatch ? topMatch.rootCause : 'Under active deterministic isolation',
      workaround: topMatch ? topMatch.workaround : 'Follow standard L1-L3 triage runbook'
    },
    plainUpdate
  };
}
