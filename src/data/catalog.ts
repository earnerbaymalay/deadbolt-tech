import type {
  DeviceGrade,
  FaqEntry,
  GradeInfo,
  LaptopOption,
  NetworkOption,
  PhoneAddon,
  PhoneModel,
  RepairService,
} from '../types';

export const BRAND = {
  name: 'Deadbolt Tech',
  abn: '75 921 607 060',
  domain: 'deadbolttech.com.au',
  shortDomain: 'deadbolttech.au',
  email: 'bench@deadbolttech.com.au',
  intakeEmail: 'intake@deadbolttech.com.au',
  payId: 'pay@deadbolttech.com.au',
  tagline: 'Verifiable hardware. Zero blind trust.',
  subTagline: 'Verifiable Endpoints. Zero Telemetry.',
  repairPromise: 'Locked to you. Sealed in transit. Repaired without your passcode.',
  abnNote:
    '100% Australian Online Mail-In Privacy Hardware & Repair (AusPost Express Tamper-Sealed)',
} as const;

export const GRADES: Record<DeviceGrade, GradeInfo> = {
  'Open-Box': {
    grade: 'Open-Box',
    badgeVariant: 'success',
    warrantyMonths: 24,
    batteryMinimum: '98–100% original capacity',
    cosmeticSummary:
      'Zero marks; opened only for GrapheneOS flash & Titan M2 verification.',
    discountMultiplier: 1,
  },
  'A-Grade': {
    grade: 'A-Grade',
    badgeVariant: 'info',
    warrantyMonths: 24,
    batteryMinimum: '90%+ tested capacity',
    cosmeticSummary:
      'Mint chassis and OLED; hairline micro-marks invisible at 30 cm.',
    discountMultiplier: 0.88,
  },
  'B-Grade': {
    grade: 'B-Grade',
    badgeVariant: 'warning',
    warrantyMonths: 12,
    batteryMinimum: '85%+ tested capacity',
    cosmeticSummary:
      'Light frame scuffs; 100% tested OLED, Titan M2, and RF seals.',
    discountMultiplier: 0.78,
  },
};

export const PHONE_MODELS: PhoneModel[] = [
  {
    id: 'pixel-9-pro-256',
    name: 'Google Pixel 9 Pro (256 GB)',
    generation: 'Pixel 9',
    storage: '256 GB UFS 3.1',
    chipset: 'Tensor G4 + Titan M2',
    titanM2: true,
    openBoxAud: 1490,
    aGradeAud: 1290,
    bGradeAud: 1120,
    supportWindow: 'OS & security updates through Aug 2031',
    highlights: [
      'GrapheneOS pre-flashed with locked bootloader & verified boot hash receipt',
      'Hardware-backed Titan M2 keystore + duress PIN ready',
      'Ultrasonic fingerprint + 120 Hz LTPO OLED',
    ],
  },
  {
    id: 'pixel-9-128',
    name: 'Google Pixel 9 (128 GB)',
    generation: 'Pixel 9',
    storage: '128 GB UFS 3.1',
    chipset: 'Tensor G4 + Titan M2',
    titanM2: true,
    openBoxAud: 1190,
    aGradeAud: 1040,
    bGradeAud: 910,
    supportWindow: 'OS & security updates through Aug 2031',
    highlights: [
      'GrapheneOS verified boot + per-app network/sensor toggles',
      '12 GB RAM for isolated work & banking profiles',
      'AusPost Express tamper-evident seal from bench to door',
    ],
  },
  {
    id: 'pixel-8-pro-256',
    name: 'Google Pixel 8 Pro (256 GB)',
    generation: 'Pixel 8',
    storage: '256 GB UFS 3.1',
    chipset: 'Tensor G3 + Titan M2',
    titanM2: true,
    openBoxAud: 1090,
    aGradeAud: 940,
    bGradeAud: 820,
    supportWindow: 'OS & security updates through Oct 2030',
    highlights: [
      'Best value flagship with 7-year GrapheneOS support',
      'Hardware memory tagging (MTE) enabled by default',
      'Supports secondary eSIM + physical SIM compartmentalisation',
    ],
  },
  {
    id: 'pixel-8a-128',
    name: 'Google Pixel 8a (128 GB)',
    generation: 'Pixel 8',
    storage: '128 GB UFS 3.1',
    chipset: 'Tensor G3 + Titan M2',
    titanM2: true,
    openBoxAud: 790,
    aGradeAud: 690,
    bGradeAud: 590,
    supportWindow: 'OS & security updates through May 2031',
    highlights: [
      'Compact 6.1" daily driver with full MTE & Titan M2',
      'Ideal entry point for journalists, clinicians, and families',
      'Includes printed SHA-256 verified boot card',
    ],
  },
  {
    id: 'pixel-7-128',
    name: 'Google Pixel 7 (128 GB)',
    generation: 'Pixel 7',
    storage: '128 GB UFS 3.1',
    chipset: 'Tensor G2 + Titan M2',
    titanM2: true,
    openBoxAud: 640,
    aGradeAud: 540,
    bGradeAud: 460,
    supportWindow: 'OS & security updates through Oct 2027',
    highlights: [
      'Budget field handset with full GrapheneOS sandboxing',
      'Verified boot & locked bootloader out of the box',
      '12–24 month Australian Consumer Law warranty',
    ],
  },
];

export const PHONE_ADDONS: PhoneAddon[] = [
  {
    id: 'faraday-pouch',
    label: 'Signal-Shielded Faraday Pouch',
    description:
      'Dual-layer RF attenuation sleeve for travel & sensitive meetings.',
    priceAud: 35,
  },
  {
    id: 'banking-profile',
    label: 'Sandboxed Play Banking Profile',
    description:
      'Pre-configured isolated user profile for AU banking & myGov apps.',
    priceAud: 0,
  },
  {
    id: 'yubikey-5-nfc',
    label: 'YubiKey 5 NFC Hardware Key',
    description: 'FIDO2 / WebAuthn USB-C + NFC second factor, sealed retail pack.',
    priceAud: 105,
  },
];

export const LAPTOP_OPTIONS: LaptopOption[] = [
  {
    id: 'laptop-byo-hardening',
    title: 'BYO Laptop Hardening (Mail-In)',
    mode: 'BYO Mail-In',
    specs:
      'ThinkPad / Framework / Intel Mac — AusPost Express return kit included',
    priceAud: 249,
    turnaroundDays: '3–4 business days',
    checks: [
      'LUKS2 / FileVault full-disk encryption with TPM 2.0 + PIN',
      'UEFI / BIOS supervisor lock & Intel ME / boot-order hardening',
      'Firewall, DNS-over-TLS, & MAC randomisation profile',
    ],
  },
  {
    id: 'laptop-thinkpad-t14',
    title: 'Turnkey Hardened ThinkPad T14 Gen 3',
    mode: 'Turnkey Refurb',
    specs:
      'AMD Ryzen 7 Pro · 32 GB RAM · 1 TB NVMe · Fedora / Debian / Qubes-ready',
    priceAud: 1290,
    turnaroundDays: '2–3 business days',
    checks: [
      'A-Grade corporate refurb with 24-month ACL hardware warranty',
      'Hardware camera/mic kill-switch verified + TPM2 LUKS2 sealed',
      'Signed checksum manifest & tamper-evident chassis seal',
    ],
  },
  {
    id: 'laptop-thinkpad-x1',
    title: 'Turnkey Hardened ThinkPad X1 Carbon Gen 10',
    mode: 'Turnkey Refurb',
    specs:
      'Intel i7 vPro · 16 GB RAM · 512 GB NVMe · Coreboot / Linux Hardened',
    priceAud: 1490,
    turnaroundDays: '2–3 business days',
    checks: [
      'Ultralight 1.12 kg carbon chassis, 92%+ battery health',
      'LUKS2 + FIDO2 YubiKey unlock pre-tested',
      'AusPost Express insured & tamper-sealed dispatch',
    ],
  },
];

export const NETWORK_OPTIONS: NetworkOption[] = [
  {
    id: 'net-glinet-beryl',
    title: 'GL.iNet Beryl AX Travel Router (Hardened)',
    tier: 'Travel',
    hardware: 'Wi-Fi 6 · Dual 2.5G/1G Ethernet · USB-C PD',
    priceAud: 229,
    features: [
      'WireGuard kill-switch pre-configured (zero DNS/IPv6 leaks)',
      'MAC spoofing + captive-portal isolation for hotel/airport Wi-Fi',
      'Physical toggle switch mapped to VPN tunnel state',
    ],
  },
  {
    id: 'net-openwrt-home',
    title: 'OpenWrt Sovereign Home Gateway',
    tier: 'Home',
    hardware: 'Quad-Core ARM · Wi-Fi 6 · SQM Cake QoS',
    priceAud: 389,
    features: [
      'Separate Trusted, IoT, and Guest VLANs out of the box',
      'Encrypted DNS (NextDNS / Quad9 DoH) + Ad/Tracker blocklists',
      'NBN FTTP / HFC / Starlink plug-and-play WAN profiles',
    ],
  },
  {
    id: 'net-opnsense-soho',
    title: 'OPNsense SOHO Hardware Firewall',
    tier: 'SOHO',
    hardware: 'Fanless Intel N100 · 4× 2.5GbE Intel i226-V · 16 GB RAM',
    priceAud: 690,
    features: [
      'Multi-VLAN segmentation, WireGuard site-to-site & road-warrior VPN',
      'Suricata IDS/IPS + Unbound DNS over TLS',
      '24-month ACL hardware warranty + offline recovery USB',
    ],
  },
];

export const REPAIR_SERVICES: RepairService[] = [
  {
    id: 'repair-pixel-screen',
    deviceCategory: 'Google Pixel',
    fault: 'OEM OLED Display Replacement (Pixel 7 / 8 / 9)',
    estimateAud: 289,
    turnaround: '2–3 business days',
    zeroAccessSupported: true,
  },
  {
    id: 'repair-pixel-battery',
    deviceCategory: 'Google Pixel',
    fault: 'OEM Battery & IP68 Gasket Reseal',
    estimateAud: 139,
    turnaround: '1–2 business days',
    zeroAccessSupported: true,
  },
  {
    id: 'repair-iphone-screen',
    deviceCategory: 'iPhone',
    fault: 'OEM Display / Battery (Apple Repair Mode — No Passcode)',
    estimateAud: 269,
    turnaround: '2–3 business days',
    zeroAccessSupported: true,
  },
  {
    id: 'repair-laptop-nvme',
    deviceCategory: 'ThinkPad / Laptop',
    fault: 'Battery, Keyboard, or NVMe Upgrade (Encrypted Drive Retained)',
    estimateAud: 199,
    turnaround: '2–4 business days',
    zeroAccessSupported: true,
  },
];

export const TRUST_FAQS: FaqEntry[] = [
  {
    id: 'faq-legal',
    question:
      'Is selling GrapheneOS phones and privacy routers legal in Australia?',
    answer:
      'Yes. Installing open-source operating systems (GrapheneOS, Linux, OpenWrt, OPNsense) on hardware you own and providing privacy-preserving repair is 100% lawful in Australia under the Privacy Act 1988 (OAIC APP principles) and Australian Consumer Law. Every Pixel ships with standard commercial IMEIs and stock carrier compatibility.',
  },
  {
    id: 'faq-passcode',
    question:
      'Why do you never ask for my phone PIN or laptop password during repair?',
    answer:
      'Standard repair shops demand your passcode, exposing photos, banking, and 2FA tokens. Deadbolt Tech uses Android Repair Mode, iOS Repair State, GrapheneOS isolated maintenance, or external test rigs — so your encrypted user partition stays locked at all times.',
  },
  {
    id: 'faq-verify',
    question:
      'How do I verify my Pixel was not tampered with in transit?',
    answer:
      'Every parcel ships inside a plain unbranded AusPost Express box sealed with a numbered void-evident strip (DBT-AU-YYYYMMDD-XXXX) matching your dispatch manifest. On first boot, GrapheneOS displays the yellow verified boot key fingerprint, which you cross-check against our signed build card and grapheneos.org.',
  },
  {
    id: 'faq-banking',
    question: 'Do Australian banking apps and myGov work on GrapheneOS?',
    answer:
      'Most major Australian banks (CommBank, ANZ, NAB, Westpac, Up, Macquarie) and myGov run reliably inside an isolated GrapheneOS secondary profile with Sandboxed Google Play Services. Enable our free +A$0 Sandboxed Play Banking Profile option or inspect the compatibility notes on our Trust Center.',
  },
  {
    id: 'faq-warranty',
    question: 'What warranty and return rights apply?',
    answer:
      'All Open-Box and A-Grade hardware (including turnkey ThinkPads and Home/SOHO gateways) carry a 24-month Australian Consumer Law (ACL) hardware warranty; B-Grade Pixels, Travel Routers, BYO hardening workmanship, and Zero-Access OEM repairs carry 12 months. Unmodified, unsealed hardware also qualifies for a 14-day change-of-mind return.',
  },
];

export const DEADBOLT_TOKEN_MAP = [
  {
    token: '--color-background-body',
    value: '#080C12',
    role: 'Navy-Noir forensic lab canvas & SVG cutout ground',
  },
  {
    token: '--color-background-surface',
    value: '#0E141E',
    role: 'Deep Slate TopNav, footer & recessed bands',
  },
  {
    token: '--color-background-card',
    value: '#141A24',
    role: 'Milled Graphite hardware card & drawer surface',
  },
  {
    token: '--color-background-muted',
    value: '#1B2331',
    role: 'Recessed SHA-256 fingerprint & telemetry well',
  },
  {
    token: '--color-text-primary',
    value: '#DCE3EC',
    role: 'Cold Titanium primary foreground (15.16:1 on canvas)',
  },
  {
    token: '--color-text-secondary',
    value: '#94A3B8',
    role: 'Telemetry Slate metadata & specs (7.64:1 on canvas)',
  },
  {
    token: '--color-accent',
    value: '#2563EB',
    role: 'Forensic Cobalt primary CTA & V2-C bolt shaft',
  },
  {
    token: '--color-text-accent',
    value: '#60A5FA',
    role: 'High-legibility Cobalt text & 2px keyboard focus ring',
  },
  {
    token: '--color-info',
    value: '#06B6D4',
    role: 'Electric Cyan telemetry tags & V2-C engagement tip',
  },
  {
    token: '--color-success',
    value: '#10B981',
    role: 'Signal Emerald (strictly Verified Boot & intact seal pass)',
  },
  {
    token: '--color-border',
    value: '#243044',
    role: 'Hairline 1px steel divider & favicon tile border',
  },
  {
    token: '--color-border-emphasized',
    value: '#475569',
    role: 'Neutral Steel (keeps unchecked switch/progress tracks muted)',
  },
  {
    token: '--radius-element',
    value: '0.25rem',
    role: 'Machined button & input corners (4px)',
  },
  {
    token: '--radius-container',
    value: '0.375rem',
    role: 'Machined card & dialog geometry (6px)',
  },
] as const;
