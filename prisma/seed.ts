import "dotenv/config";
import { prisma } from "@/lib/db";
import { Prisma, Retailer, Condition } from "@prisma/client";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type OfferInput = {
  retailer: Retailer;
  url: string;
  price: number;
  condition?: Condition;
  isPrimary?: boolean;
};

type ProductInput = {
  slug: string;
  name: string;
  manufacturer?: string;
  categorySlug: string;
  subcategorySlug: string;
  description?: string;
  specs?: Record<string, unknown>;
  resources?: {
    provides?: Partial<Record<"powerW" | "rackU" | "driveBays" | "pcieSlots" | "netPorts", number>>;
    consumes?: Partial<Record<"powerW" | "rackU" | "driveBays" | "pcieSlots", number>>;
  };
  offers: OfferInput[];
};

// ---------------------------------------------------------------------------
// Taxonomy
// ---------------------------------------------------------------------------

const CATEGORIES = [
  { slug: "compute", name: "Compute", icon: "cpu", sortOrder: 0 },
  { slug: "storage", name: "Storage", icon: "hard-drive", sortOrder: 1 },
  { slug: "networking", name: "Networking", icon: "network", sortOrder: 2 },
  { slug: "power", name: "Power", icon: "zap", sortOrder: 3 },
  { slug: "rack-physical", name: "Rack & Physical", icon: "server", sortOrder: 4 },
] as const;

const SUBCATEGORIES: {
  categorySlug: string;
  slug: string;
  name: string;
  sortOrder: number;
}[] = [
  // Compute
  { categorySlug: "compute", slug: "rack-servers", name: "Rack Servers", sortOrder: 0 },
  { categorySlug: "compute", slug: "mini-pcs", name: "Mini PCs", sortOrder: 1 },
  { categorySlug: "compute", slug: "single-board-computers", name: "Single Board Computers", sortOrder: 2 },
  // Storage
  { categorySlug: "storage", slug: "nas-enclosures", name: "NAS Enclosures", sortOrder: 0 },
  { categorySlug: "storage", slug: "hard-drives", name: "Hard Drives", sortOrder: 1 },
  { categorySlug: "storage", slug: "ssds", name: "SSDs", sortOrder: 2 },
  { categorySlug: "storage", slug: "hbas", name: "HBAs / Disk Controllers", sortOrder: 3 },
  // Networking
  { categorySlug: "networking", slug: "managed-switches", name: "Managed Switches", sortOrder: 0 },
  { categorySlug: "networking", slug: "nics", name: "Network Cards (NICs)", sortOrder: 1 },
  { categorySlug: "networking", slug: "firewalls", name: "Firewalls & Routers", sortOrder: 2 },
  // Power
  { categorySlug: "power", slug: "ups", name: "UPS", sortOrder: 0 },
  { categorySlug: "power", slug: "pdus", name: "PDUs", sortOrder: 1 },
  // Rack & Physical
  { categorySlug: "rack-physical", slug: "racks", name: "Racks & Enclosures", sortOrder: 0 },
  { categorySlug: "rack-physical", slug: "patch-panels", name: "Patch Panels", sortOrder: 1 },
  { categorySlug: "rack-physical", slug: "cable-management", name: "Cable Management", sortOrder: 2 },
];

// ---------------------------------------------------------------------------
// Products
// `resources.provides` = what this part gives the build (capacity)
// `resources.consumes` = what this part draws from the build
// Units: powerW = watts, rackU = rack units, driveBays = count, pcieSlots = count, netPorts = count
// ---------------------------------------------------------------------------

const PRODUCTS: ProductInput[] = [
  // ── COMPUTE / RACK SERVERS ─────────────────────────────────────────────────

  {
    slug: "dell-poweredge-r720",
    name: "Dell PowerEdge R720",
    manufacturer: "Dell",
    categorySlug: "compute",
    subcategorySlug: "rack-servers",
    description:
      "Workhorse 2U enterprise server. Dual LGA2011 sockets (E5-2600v2), up to 768 GB DDR3 ECC, 8× 3.5″ hot-swap bays, 7× PCIe slots. A top pick for homelab Proxmox/ESXi clusters off eBay.",
    specs: {
      formFactor: "2U",
      cpuSockets: 2,
      maxRam: "768 GB DDR3 ECC",
      driveBays: "8× 3.5\" hot-swap",
      pciSlots: 7,
      networking: "4× GbE (iDRAC9)",
      powerSupply: "750W redundant",
    },
    resources: {
      consumes: { powerW: 300, rackU: 2 },
      provides: { driveBays: 8, pcieSlots: 7, netPorts: 4 },
    },
    offers: [
      { retailer: "EBAY", url: "https://www.ebay.com/sch/i.html?_nkw=dell+poweredge+r720", price: 180, condition: "USED", isPrimary: true },
    ],
  },

  {
    slug: "hpe-proliant-dl380-gen9",
    name: "HPE ProLiant DL380 Gen9",
    manufacturer: "HPE",
    categorySlug: "compute",
    subcategorySlug: "rack-servers",
    description:
      "2U enterprise workhorse with dual LGA2011v3 sockets (E5-2600v4), up to 768 GB DDR4 ECC, and 8× 2.5″ SFF bays. iLO4 remote management, redundant PSUs. Dense and power-efficient.",
    specs: {
      formFactor: "2U",
      cpuSockets: 2,
      maxRam: "768 GB DDR4 ECC",
      driveBays: "8× 2.5\" SFF hot-swap",
      pciSlots: 6,
      networking: "4× GbE (iLO4)",
      powerSupply: "800W redundant",
    },
    resources: {
      consumes: { powerW: 290, rackU: 2 },
      provides: { driveBays: 8, pcieSlots: 6, netPorts: 4 },
    },
    offers: [
      { retailer: "EBAY", url: "https://www.ebay.com/sch/i.html?_nkw=hpe+proliant+dl380+gen9", price: 200, condition: "USED", isPrimary: true },
    ],
  },

  {
    slug: "dell-poweredge-r730xd",
    name: "Dell PowerEdge R730xd",
    manufacturer: "Dell",
    categorySlug: "compute",
    subcategorySlug: "rack-servers",
    description:
      "2U storage-dense server: 12× 3.5″ front bays + 2× 2.5″ rear, dual LGA2011v3, up to 768 GB DDR4 ECC. Great for combined compute+storage roles (TrueNAS, Ceph).",
    specs: {
      formFactor: "2U",
      cpuSockets: 2,
      maxRam: "768 GB DDR4 ECC",
      driveBays: "12× 3.5\" + 2× 2.5\" rear",
      pciSlots: 7,
      networking: "4× GbE (iDRAC9)",
      powerSupply: "1100W redundant",
    },
    resources: {
      consumes: { powerW: 350, rackU: 2 },
      provides: { driveBays: 14, pcieSlots: 7, netPorts: 4 },
    },
    offers: [
      { retailer: "EBAY", url: "https://www.ebay.com/sch/i.html?_nkw=dell+poweredge+r730xd", price: 250, condition: "USED", isPrimary: true },
    ],
  },

  // ── COMPUTE / MINI-PCS ────────────────────────────────────────────────────

  {
    slug: "beelink-eq12-pro",
    name: "Beelink EQ12 Pro",
    manufacturer: "Beelink",
    categorySlug: "compute",
    subcategorySlug: "mini-pcs",
    description:
      "Fanless-capable mini PC with Intel N100 (efficient, 6W TDP). 16 GB DDR5, 500 GB NVMe. Dual 2.5 GbE makes it popular as a low-power router/NAS/Proxmox node.",
    specs: {
      cpu: "Intel N100 (4C/4T, 6W TDP)",
      ram: "16 GB DDR5 (max 32 GB)",
      storage: "500 GB NVMe + SATA slot",
      networking: "2.5 GbE × 2",
      ports: "USB-A 3.0 × 2, HDMI × 2",
    },
    resources: {
      consumes: { powerW: 15 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=beelink+eq12+pro", price: 179, condition: "NEW", isPrimary: true },
    ],
  },

  {
    slug: "minisforum-ms-01",
    name: "Minisforum MS-01",
    manufacturer: "Minisforum",
    categorySlug: "compute",
    subcategorySlug: "mini-pcs",
    description:
      "High-performance mini PC with Intel Core i9-12900H. Dual 10 GbE SFP+, triple 2.5 GbE, Thunderbolt 4, PCIe 4.0 slot. First-choice mini PC for serious homelab nodes requiring 10G connectivity.",
    specs: {
      cpu: "Intel Core i9-12900H (14C/20T)",
      maxRam: "64 GB DDR5",
      storage: "2× M.2 NVMe PCIe 4.0",
      networking: "10 GbE SFP+ × 2, 2.5 GbE × 3",
      ports: "Thunderbolt 4 × 2, PCIe 4.0 × 1 (x4)",
    },
    resources: {
      consumes: { powerW: 60 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=minisforum+ms-01", price: 599, condition: "NEW", isPrimary: true },
    ],
  },

  {
    slug: "intel-nuc-13-pro-kit",
    name: "Intel NUC 13 Pro Kit (i7-1360P)",
    manufacturer: "Intel",
    categorySlug: "compute",
    subcategorySlug: "mini-pcs",
    description:
      "Compact NUC with Intel Core i7-1360P (12C/16T). Up to 64 GB DDR4, dual M.2 NVMe slots, 2.5 GbE, Thunderbolt 4. Good balance of compute density and quiet operation.",
    specs: {
      cpu: "Intel Core i7-1360P (12C/16T, 28W TDP)",
      maxRam: "64 GB DDR4",
      storage: "2× M.2 NVMe",
      networking: "2.5 GbE × 1",
      ports: "Thunderbolt 4 × 2, HDMI × 2, USB-A × 4",
    },
    resources: {
      consumes: { powerW: 45 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=intel+nuc+13+pro+i7-1360p", price: 599, condition: "NEW", isPrimary: true },
      { retailer: "BESTBUY", url: "https://www.bestbuy.com/site/searchpage.jsp?st=intel+nuc+13+pro", price: 619, condition: "NEW" },
    ],
  },

  // ── COMPUTE / SINGLE BOARD COMPUTERS ──────────────────────────────────────

  {
    slug: "raspberry-pi-5-8gb",
    name: "Raspberry Pi 5 (8 GB)",
    manufacturer: "Raspberry Pi",
    categorySlug: "compute",
    subcategorySlug: "single-board-computers",
    description:
      "Latest-gen Raspberry Pi with BCM2712 (ARM Cortex-A76, 2.4 GHz). 8 GB LPDDR4X, PCIe 2.0 FPC connector (NVMe HATs), dual micro-HDMI, real-time clock. Great for lightweight services, Pi-hole, k3s nodes.",
    specs: {
      cpu: "BCM2712 (4× Cortex-A76 @ 2.4 GHz)",
      ram: "8 GB LPDDR4X",
      storage: "microSD + PCIe 2.0 × 1 (FPC)",
      networking: "GbE × 1",
      ports: "USB-A 3.0 × 2, USB-A 2.0 × 2, micro-HDMI × 2",
    },
    resources: {
      consumes: { powerW: 12 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=raspberry+pi+5+8gb", price: 80, condition: "NEW", isPrimary: true },
    ],
  },

  // ── STORAGE / NAS ENCLOSURES ───────────────────────────────────────────────

  {
    slug: "synology-ds923plus",
    name: "Synology DiskStation DS923+",
    manufacturer: "Synology",
    categorySlug: "storage",
    subcategorySlug: "nas-enclosures",
    description:
      "4-bay desktop NAS with AMD Ryzen R1600 dual-core, 4 GB DDR4 ECC (expandable to 32 GB), 2× 1 GbE, optional 10 GbE add-in card. Runs DSM 7.x with excellent app support.",
    specs: {
      bays: 4,
      cpu: "AMD Ryzen R1600 (2C/4T)",
      ram: "4 GB DDR4 ECC (max 32 GB)",
      networking: "GbE × 2 (upgradeable to 10 GbE)",
      maxRawCapacity: "108 TB",
      expansionSlots: "eSATA × 2",
    },
    resources: {
      consumes: { powerW: 30 },
      provides: { driveBays: 4 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=synology+ds923+plus", price: 599, condition: "NEW", isPrimary: true },
      { retailer: "NEWEGG", url: "https://www.newegg.com/p/pl?d=synology+ds923%2B", price: 589, condition: "NEW" },
    ],
  },

  {
    slug: "synology-ds1621plus",
    name: "Synology DiskStation DS1621+",
    manufacturer: "Synology",
    categorySlug: "storage",
    subcategorySlug: "nas-enclosures",
    description:
      "6-bay desktop NAS with AMD Ryzen V1500B quad-core, 4 GB DDR4 ECC (max 32 GB), 4× GbE. Up to 2 expansion units (DX517) for 16 total bays. Solid mid-range NAS for home/SMB.",
    specs: {
      bays: 6,
      cpu: "AMD Ryzen V1500B (4C/8T)",
      ram: "4 GB DDR4 ECC (max 32 GB)",
      networking: "GbE × 4",
      maxRawCapacity: "162 TB",
      expansionSlots: "eSATA × 2",
    },
    resources: {
      consumes: { powerW: 35 },
      provides: { driveBays: 6 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=synology+ds1621+plus", price: 899, condition: "NEW", isPrimary: true },
    ],
  },

  {
    slug: "qnap-ts-464",
    name: "QNAP TS-464",
    manufacturer: "QNAP",
    categorySlug: "storage",
    subcategorySlug: "nas-enclosures",
    description:
      "4-bay NAS with Intel Celeron N5105 quad-core, 8 GB DDR4 (max 16 GB), dual 2.5 GbE, 2× M.2 2280 NVMe slots for SSD caching or storage pools. Good value with fast networking built in.",
    specs: {
      bays: 4,
      cpu: "Intel Celeron N5105 (4C/4T)",
      ram: "8 GB DDR4 (max 16 GB)",
      networking: "2.5 GbE × 2",
      m2Slots: "M.2 NVMe × 2",
    },
    resources: {
      consumes: { powerW: 28 },
      provides: { driveBays: 4 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=qnap+ts-464", price: 499, condition: "NEW", isPrimary: true },
    ],
  },

  // ── STORAGE / HARD DRIVES ─────────────────────────────────────────────────

  {
    slug: "seagate-ironwolf-8tb",
    name: "Seagate IronWolf 8TB NAS HDD",
    manufacturer: "Seagate",
    categorySlug: "storage",
    subcategorySlug: "hard-drives",
    description:
      "NAS-optimized 8TB SATA HDD. 7200 RPM, 256 MB cache, 210 MB/s sustained. Rated for 24×7 operation and up to 8-bay NAS use. 3-year warranty, 300 TB/year workload rating.",
    specs: {
      capacity: "8 TB",
      rpm: 7200,
      interface: "SATA III (6 Gb/s)",
      cache: "256 MB",
      sustainedRead: "210 MB/s",
      tbwRating: "300 TB/year",
      formFactor: "3.5\"",
    },
    resources: {
      consumes: { driveBays: 1, powerW: 9 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=seagate+ironwolf+8tb", price: 159, condition: "NEW", isPrimary: true },
      { retailer: "NEWEGG", url: "https://www.newegg.com/p/pl?d=seagate+ironwolf+8tb", price: 154, condition: "NEW" },
    ],
  },

  {
    slug: "wd-red-plus-6tb",
    name: "WD Red Plus 6TB NAS HDD",
    manufacturer: "Western Digital",
    categorySlug: "storage",
    subcategorySlug: "hard-drives",
    description:
      "NAS-optimized 6TB CMR HDD (not SMR). 5400 RPM, 128 MB cache, 175 MB/s. Designed for 24×7 NAS use up to 8 bays. NASware 3.0 firmware. 3-year warranty.",
    specs: {
      capacity: "6 TB",
      rpm: 5400,
      interface: "SATA III (6 Gb/s)",
      cache: "128 MB",
      recording: "CMR",
      tbwRating: "180 TB/year",
      formFactor: "3.5\"",
    },
    resources: {
      consumes: { driveBays: 1, powerW: 7 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=wd+red+plus+6tb", price: 129, condition: "NEW", isPrimary: true },
    ],
  },

  {
    slug: "seagate-exos-x18-18tb",
    name: "Seagate Exos X18 18TB Enterprise HDD",
    manufacturer: "Seagate",
    categorySlug: "storage",
    subcategorySlug: "hard-drives",
    description:
      "18TB enterprise-class HDD with 7200 RPM, 256 MB cache, 270 MB/s. Rated for 550 TB/year and 24×7 data center use. Popular upgrade for homelabs that need maximum density per bay.",
    specs: {
      capacity: "18 TB",
      rpm: 7200,
      interface: "SATA III (6 Gb/s)",
      cache: "256 MB",
      sustainedRead: "270 MB/s",
      tbwRating: "550 TB/year",
      formFactor: "3.5\"",
      warranty: "5 years",
    },
    resources: {
      consumes: { driveBays: 1, powerW: 11 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=seagate+exos+x18+18tb", price: 279, condition: "NEW", isPrimary: true },
      { retailer: "EBAY", url: "https://www.ebay.com/sch/i.html?_nkw=seagate+exos+x18+18tb", price: 230, condition: "REFURBISHED" },
    ],
  },

  // ── STORAGE / SSDS ────────────────────────────────────────────────────────

  {
    slug: "samsung-870-evo-1tb",
    name: "Samsung 870 EVO 1TB SATA SSD",
    manufacturer: "Samsung",
    categorySlug: "storage",
    subcategorySlug: "ssds",
    description:
      "Mainstream 2.5″ SATA SSD. 560/530 MB/s read/write, 600 TBW endurance. Good choice for NAS SSDs, VM datastores, and OS drives in servers with no NVMe slot.",
    specs: {
      capacity: "1 TB",
      interface: "SATA III (6 Gb/s)",
      readSpeed: "560 MB/s",
      writeSpeed: "530 MB/s",
      endurance: "600 TBW",
      formFactor: "2.5\"",
      warranty: "5 years",
    },
    resources: {
      consumes: { driveBays: 1, powerW: 3 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=samsung+870+evo+1tb", price: 79, condition: "NEW", isPrimary: true },
      { retailer: "NEWEGG", url: "https://www.newegg.com/p/pl?d=samsung+870+evo+1tb", price: 76, condition: "NEW" },
    ],
  },

  {
    slug: "wd-red-sa500-2tb",
    name: "WD Red SA500 2TB NAS SATA SSD",
    manufacturer: "Western Digital",
    categorySlug: "storage",
    subcategorySlug: "ssds",
    description:
      "2.5″ SATA SSD tuned for NAS workloads. 560/530 MB/s, 500 TBW, vibration compensation (NAND chosen for sustained mixed workloads). Ideal for all-flash NAS tiers.",
    specs: {
      capacity: "2 TB",
      interface: "SATA III (6 Gb/s)",
      readSpeed: "560 MB/s",
      writeSpeed: "530 MB/s",
      endurance: "500 TBW",
      formFactor: "2.5\"",
    },
    resources: {
      consumes: { driveBays: 1, powerW: 2 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=wd+red+sa500+2tb", price: 169, condition: "NEW", isPrimary: true },
    ],
  },

  // ── STORAGE / HBAS ────────────────────────────────────────────────────────

  {
    slug: "lsi-9207-8i-hba",
    name: "LSI 9207-8i HBA (IT Mode)",
    manufacturer: "LSI / Broadcom",
    categorySlug: "storage",
    subcategorySlug: "hbas",
    description:
      "8-port SAS/SATA HBA flashed to IT (passthrough) mode — exposes drives directly to the OS, no RAID. The classic TrueNAS/ZFS homelab controller. Two SFF-8087 ports, PCIe 3.0 x8.",
    specs: {
      ports: "8× SAS/SATA via 2× SFF-8087",
      interface: "PCIe 3.0 x8",
      protocol: "SAS 6 Gb/s, SATA 6 Gb/s",
      mode: "IT (passthrough)",
      maxDrives: 8,
    },
    resources: {
      consumes: { pcieSlots: 1, powerW: 10 },
    },
    offers: [
      { retailer: "EBAY", url: "https://www.ebay.com/sch/i.html?_nkw=lsi+9207-8i+it+mode", price: 40, condition: "USED", isPrimary: true },
    ],
  },

  {
    slug: "lsi-9300-8i-hba",
    name: "LSI 9300-8i HBA (IT Mode)",
    manufacturer: "LSI / Broadcom",
    categorySlug: "storage",
    subcategorySlug: "hbas",
    description:
      "8-port SAS/SATA 12 Gb/s HBA in IT mode. Drop-in upgrade from the 9207 — same passthrough behavior, faster link speed. Two SFF-8087 Mini-SAS HD ports, PCIe 3.0 x8.",
    specs: {
      ports: "8× SAS/SATA via 2× SFF-8087 HD",
      interface: "PCIe 3.0 x8",
      protocol: "SAS 12 Gb/s, SATA 6 Gb/s",
      mode: "IT (passthrough)",
      maxDrives: 8,
    },
    resources: {
      consumes: { pcieSlots: 1, powerW: 12 },
    },
    offers: [
      { retailer: "EBAY", url: "https://www.ebay.com/sch/i.html?_nkw=lsi+9300-8i+it+mode", price: 65, condition: "USED", isPrimary: true },
    ],
  },

  // ── NETWORKING / MANAGED SWITCHES ─────────────────────────────────────────

  {
    slug: "ubiquiti-usw-24-poe",
    name: "Ubiquiti UniFi USW-24-PoE",
    manufacturer: "Ubiquiti",
    categorySlug: "networking",
    subcategorySlug: "managed-switches",
    description:
      "24-port PoE+ managed GbE switch with 2× SFP uplinks. 95 W PoE budget, managed via UniFi controller. Rack-mountable, 1U. Fits naturally into an existing UniFi environment.",
    specs: {
      ports: "24× GbE PoE+ + 2× SFP",
      poeBudget: "95 W",
      switching: "52 Gbps",
      management: "UniFi controller",
      formFactor: "1U",
    },
    resources: {
      consumes: { rackU: 1, powerW: 150 },
      provides: { netPorts: 24 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=ubiquiti+usw-24-poe", price: 379, condition: "NEW", isPrimary: true },
      { retailer: "NEWEGG", url: "https://www.newegg.com/p/pl?d=ubiquiti+usw-24-poe", price: 369, condition: "NEW" },
    ],
  },

  {
    slug: "mikrotik-crs326-24g-2splus",
    name: "MikroTik CRS326-24G-2S+IN",
    manufacturer: "MikroTik",
    categorySlug: "networking",
    subcategorySlug: "managed-switches",
    description:
      "Layer-3 managed switch with 24× GbE + 2× SFP+ 10G uplinks. Runs RouterOS or SwitchOS. Fan-cooled 1U rack unit, 13 W idle. Excellent value for homelab 10G uplinks on a budget.",
    specs: {
      ports: "24× GbE + 2× SFP+ (10 G)",
      switching: "98 Gbps",
      routing: "RouterOS v7 (Layer 3)",
      formFactor: "1U",
      idlePower: "13 W",
    },
    resources: {
      consumes: { rackU: 1, powerW: 18 },
      provides: { netPorts: 24 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=mikrotik+crs326-24g-2s%2B", price: 199, condition: "NEW", isPrimary: true },
    ],
  },

  {
    slug: "cisco-sg350-28p-poe",
    name: "Cisco SG350-28P PoE Managed Switch",
    manufacturer: "Cisco",
    categorySlug: "networking",
    subcategorySlug: "managed-switches",
    description:
      "24-port PoE+ GbE managed switch with 195 W PoE budget, 2× 1G combo SFP, 2× SFP. Web UI + CLI, VLAN, QoS, IPv6. Available used at significant discount from certified refurb/eBay.",
    specs: {
      ports: "24× GbE PoE+ + 2× combo SFP + 2× SFP",
      poeBudget: "195 W",
      switching: "56 Gbps",
      management: "Web UI / CLI",
      formFactor: "1U",
    },
    resources: {
      consumes: { rackU: 1, powerW: 250 },
      provides: { netPorts: 24 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=cisco+sg350-28p", price: 349, condition: "NEW", isPrimary: true },
      { retailer: "EBAY", url: "https://www.ebay.com/sch/i.html?_nkw=cisco+sg350-28p", price: 175, condition: "REFURBISHED" },
    ],
  },

  // ── NETWORKING / NICS ─────────────────────────────────────────────────────

  {
    slug: "intel-x550-t2-10gbe",
    name: "Intel X550-T2 Dual-Port 10GBase-T NIC",
    manufacturer: "Intel",
    categorySlug: "networking",
    subcategorySlug: "nics",
    description:
      "Dual-port 10GBase-T (RJ-45) NIC using standard Cat6/Cat6a cable. PCIe 3.0 x4, works with commodity switches. Higher power draw than SFP+ but avoids the need for DAC cables or fiber.",
    specs: {
      ports: "2× 10GBase-T (RJ-45)",
      interface: "PCIe 3.0 x4 (x8 slot compatible)",
      speeds: "100M / 1G / 10G",
      cableType: "Cat6a up to 100 m",
    },
    resources: {
      consumes: { pcieSlots: 1, powerW: 25 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=intel+x550-t2", price: 299, condition: "NEW", isPrimary: true },
      { retailer: "EBAY", url: "https://www.ebay.com/sch/i.html?_nkw=intel+x550-t2", price: 75, condition: "USED" },
    ],
  },

  {
    slug: "intel-x710-da2-sfpplus",
    name: "Intel X710-DA2 Dual-Port 10G SFP+ NIC",
    manufacturer: "Intel",
    categorySlug: "networking",
    subcategorySlug: "nics",
    description:
      "Dual-port 10G SFP+ NIC, PCIe 3.0 x8. Low power (~15 W) vs 10GBase-T. Works with DAC cables (cheapest), optical SFP+ modules, or direct connect. Excellent Linux driver support (i40e).",
    specs: {
      ports: "2× 10G SFP+",
      interface: "PCIe 3.0 x8",
      driver: "i40e (in-tree Linux)",
    },
    resources: {
      consumes: { pcieSlots: 1, powerW: 15 },
    },
    offers: [
      { retailer: "EBAY", url: "https://www.ebay.com/sch/i.html?_nkw=intel+x710-da2", price: 50, condition: "USED", isPrimary: true },
    ],
  },

  {
    slug: "mellanox-connectx3-pro-40gbe",
    name: "Mellanox ConnectX-3 Pro 40GbE QSFP+",
    manufacturer: "Mellanox / NVIDIA",
    categorySlug: "networking",
    subcategorySlug: "nics",
    description:
      "Dual-port 40G QSFP+ NIC. The cheapest path to 40G in a homelab — used on eBay under $30. Works great for back-to-back server links or with used 40G switches. mlx4 driver in Linux.",
    specs: {
      ports: "2× 40G QSFP+ (or 4× 10G breakout)",
      interface: "PCIe 3.0 x8",
      driver: "mlx4 (in-tree Linux)",
      speeds: "10G / 40G",
    },
    resources: {
      consumes: { pcieSlots: 1, powerW: 20 },
    },
    offers: [
      { retailer: "EBAY", url: "https://www.ebay.com/sch/i.html?_nkw=mellanox+connectx-3+pro+40gbe", price: 28, condition: "USED", isPrimary: true },
    ],
  },

  // ── NETWORKING / FIREWALLS ─────────────────────────────────────────────────

  {
    slug: "protectli-vp2420",
    name: "Protectli VP2420",
    manufacturer: "Protectli",
    categorySlug: "networking",
    subcategorySlug: "firewalls",
    description:
      "Compact fanless firewall appliance: Intel Celeron J6412, 4× 2.5 GbE Intel i225 ports, 8 GB DDR4, 120 GB M.2 NVMe. Ships barebones; run pfSense, OPNsense, or Proxmox. ~10 W idle.",
    specs: {
      cpu: "Intel Celeron J6412 (4C/4T, 10W TDP)",
      ram: "8 GB DDR4",
      storage: "120 GB M.2 NVMe",
      networking: "2.5 GbE × 4 (Intel i225)",
      fanless: true,
    },
    resources: {
      consumes: { powerW: 12 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=protectli+vp2420", price: 319, condition: "NEW", isPrimary: true },
    ],
  },

  {
    slug: "netgate-2100-pfsense",
    name: "Netgate 2100 BASE pfSense+",
    manufacturer: "Netgate",
    categorySlug: "networking",
    subcategorySlug: "firewalls",
    description:
      "Official pfSense+ appliance. Dual-core ARM Cortex-A53 @ 1 GHz, 4 GB DDR4, 8 GB eMMC, 4× GbE, 2× SFP+. Includes pfSense+ subscription. 1–2 Gbps routing throughput.",
    specs: {
      cpu: "Dual-core ARM Cortex-A53 @ 1 GHz",
      ram: "4 GB DDR4",
      storage: "8 GB eMMC",
      networking: "GbE × 4, SFP+ × 2",
      includes: "pfSense+ subscription",
    },
    resources: {
      consumes: { powerW: 18 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=netgate+2100+pfsense", price: 349, condition: "NEW", isPrimary: true },
    ],
  },

  // ── POWER / UPS ───────────────────────────────────────────────────────────

  {
    slug: "apc-smart-ups-1500va-2u",
    name: "APC Smart-UPS 1500VA LCD RM 2U",
    manufacturer: "APC",
    categorySlug: "power",
    subcategorySlug: "ups",
    description:
      "Rack-mounted 2U UPS, 1500 VA / 1000 W, 8× NEMA 5-15R outlets. LCD display, USB + serial management, automatic voltage regulation (AVR). ~10 min runtime at 50% load.",
    specs: {
      capacity: "1500 VA / 1000 W",
      formFactor: "2U Rack",
      outlets: "8× NEMA 5-15R",
      runtime50pct: "~10 min",
      management: "USB + serial",
      avr: true,
    },
    resources: {
      consumes: { rackU: 2 },
      provides: { powerW: 1000 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=apc+smart-ups+1500va+rm+2u", price: 899, condition: "NEW", isPrimary: true },
      { retailer: "EBAY", url: "https://www.ebay.com/sch/i.html?_nkw=apc+smart-ups+1500va+rm+2u", price: 295, condition: "USED" },
    ],
  },

  {
    slug: "cyberpower-cp1500pfclcd",
    name: "CyberPower CP1500PFCLCD UPS",
    manufacturer: "CyberPower",
    categorySlug: "power",
    subcategorySlug: "ups",
    description:
      "Tower UPS, 1500 VA / 900 W, 12 outlets (6 battery + surge, 6 surge only). Pure sine wave output — safe for modern PSUs with active PFC. LCD display, USB/serial, PowerPanel software.",
    specs: {
      capacity: "1500 VA / 900 W",
      formFactor: "Tower",
      outlets: "12× NEMA 5-15R",
      waveform: "Pure sine wave",
      runtime50pct: "~12 min",
      management: "USB + serial",
    },
    resources: {
      provides: { powerW: 900 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=cyberpower+cp1500pfclcd", price: 219, condition: "NEW", isPrimary: true },
    ],
  },

  {
    slug: "cyberpower-or500lcdrm1u",
    name: "CyberPower OR500LCDRM1U Rack UPS",
    manufacturer: "CyberPower",
    categorySlug: "power",
    subcategorySlug: "ups",
    description:
      "Compact 1U rack UPS, 500 VA / 300 W. Good for edge shelves, small lab racks, or single switch/firewall protection. 6× NEMA 5-15R outlets, LCD, USB management.",
    specs: {
      capacity: "500 VA / 300 W",
      formFactor: "1U Rack",
      outlets: "6× NEMA 5-15R",
      runtime50pct: "~8 min",
      management: "USB",
    },
    resources: {
      consumes: { rackU: 1 },
      provides: { powerW: 300 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=cyberpower+or500lcdrm1u", price: 119, condition: "NEW", isPrimary: true },
    ],
  },

  // ── POWER / PDUS ──────────────────────────────────────────────────────────

  {
    slug: "tripp-lite-pdumh15",
    name: "Tripp Lite PDUMH15 Metered PDU 1.4kW",
    manufacturer: "Tripp Lite",
    categorySlug: "power",
    subcategorySlug: "pdus",
    description:
      "1U rack PDU, 15A/120V, 13× NEMA 5-15R outlets, per-outlet and aggregate power metering via LCD + network port. Basic load monitoring without the cost of full remote switching.",
    specs: {
      amps: 15,
      voltage: "120V",
      maxPower: "1440 W",
      outlets: "13× NEMA 5-15R",
      metering: "LCD + network",
      formFactor: "1U (0U mount optional)",
    },
    resources: {
      consumes: { rackU: 1 },
      provides: { powerW: 1440 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=tripp+lite+pdumh15", price: 149, condition: "NEW", isPrimary: true },
    ],
  },

  {
    slug: "apc-ap7920b-switched-pdu",
    name: "APC AP7920B Switched Rack PDU 2G",
    manufacturer: "APC",
    categorySlug: "power",
    subcategorySlug: "pdus",
    description:
      "1U 20A rack PDU with per-outlet remote switching and metering. 8× NEMA 5-20R outlets, NMC3 network card, SSH/SNMP/HTTP management. Used units widely available off eBay.",
    specs: {
      amps: 20,
      voltage: "120V",
      maxPower: "1920 W",
      outlets: "8× NEMA 5-20R",
      management: "NMC3 (SSH/SNMP/HTTP)",
      formFactor: "1U",
      perOutletSwitching: true,
    },
    resources: {
      consumes: { rackU: 1 },
      provides: { powerW: 1920 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=apc+ap7920b+pdu", price: 599, condition: "NEW", isPrimary: true },
      { retailer: "EBAY", url: "https://www.ebay.com/sch/i.html?_nkw=apc+ap7920b", price: 190, condition: "USED" },
    ],
  },

  // ── RACK & PHYSICAL / RACKS ───────────────────────────────────────────────

  {
    slug: "startech-rk1236bkf-12u",
    name: "StarTech 12U Open Frame Server Rack",
    manufacturer: "StarTech",
    categorySlug: "rack-physical",
    subcategorySlug: "racks",
    description:
      "12U 4-post open frame rack, 22″ deep. Holds standard 19″ gear, includes cage nuts. Good starter rack — cheap, ships flat, fits in a closet or under a desk. 200 lb capacity.",
    specs: {
      units: 12,
      type: "Open Frame 4-post",
      depth: "22\"",
      width: "19\" (EIA standard)",
      loadCapacity: "200 lbs",
    },
    resources: {
      provides: { rackU: 12 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=startech+12u+open+frame+rack", price: 169, condition: "NEW", isPrimary: true },
    ],
  },

  {
    slug: "navepoint-18u-wall-mount",
    name: "Navepoint 18U Wall Mount Network Cabinet",
    manufacturer: "Navepoint",
    categorySlug: "rack-physical",
    subcategorySlug: "racks",
    description:
      "18U wall-mount enclosed cabinet, lockable glass door, 24″ depth. Swing-out for rear access. Includes two fans. Good for hallway closets or utility rooms where floor space is limited.",
    specs: {
      units: 18,
      type: "Wall Mount Enclosed",
      depth: "24\"",
      lockable: true,
      fans: 2,
    },
    resources: {
      provides: { rackU: 18 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=navepoint+18u+wall+mount+cabinet", price: 279, condition: "NEW", isPrimary: true },
    ],
  },

  {
    slug: "apc-ar3100-netshelter-42u",
    name: "APC AR3100 NetShelter SX 42U",
    manufacturer: "APC",
    categorySlug: "rack-physical",
    subcategorySlug: "racks",
    description:
      "Professional 42U enclosed server rack, 31″ depth, 24″ wide. Side panels, perforated doors, 3000 lb capacity. The standard in enterprise data centers; widely available used for home labs.",
    specs: {
      units: 42,
      type: "Enclosed Cabinet",
      depth: "31\"",
      width: "24\"",
      loadCapacity: "3000 lbs",
    },
    resources: {
      provides: { rackU: 42 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=apc+ar3100+netshelter+42u", price: 1999, condition: "NEW", isPrimary: true },
      { retailer: "EBAY", url: "https://www.ebay.com/sch/i.html?_nkw=apc+ar3100+netshelter+42u", price: 595, condition: "USED" },
    ],
  },

  // ── RACK & PHYSICAL / PATCH PANELS ───────────────────────────────────────

  {
    slug: "monoprice-24port-cat6-patch-panel",
    name: "Monoprice 24-Port Cat6 Patch Panel",
    manufacturer: "Monoprice",
    categorySlug: "rack-physical",
    subcategorySlug: "patch-panels",
    description:
      "1U 24-port Cat6 patch panel with 110-type punch-down blocks. Includes labeling strip. Basic and cheap — ideal for organizing structured home network wiring.",
    specs: {
      ports: 24,
      cabling: "Cat6 / 110 punch-down",
      formFactor: "1U",
      shielding: "Unshielded",
    },
    resources: {
      consumes: { rackU: 1 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=monoprice+24+port+cat6+patch+panel", price: 29, condition: "NEW", isPrimary: true },
    ],
  },

  // ── RACK & PHYSICAL / CABLE MANAGEMENT ───────────────────────────────────

  {
    slug: "startech-cmhook1u",
    name: "StarTech 1U Horizontal Rack Cable Manager",
    manufacturer: "StarTech",
    categorySlug: "rack-physical",
    subcategorySlug: "cable-management",
    description:
      "1U horizontal cable management panel with 5 finger duct rings. Single-sided, steel construction. Mount between patch panel and switch to keep patch cables tidy.",
    specs: {
      rings: 5,
      formFactor: "1U",
      material: "Steel",
      style: "Horizontal finger duct",
    },
    resources: {
      consumes: { rackU: 1 },
    },
    offers: [
      { retailer: "AMAZON", url: "https://www.amazon.com/s?k=startech+1u+horizontal+cable+manager", price: 24, condition: "NEW", isPrimary: true },
    ],
  },
];

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------

async function seed() {
  console.log("Seeding categories...");

  const categoryMap = new Map<string, string>(); // slug → id
  for (const cat of CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, icon: cat.icon, sortOrder: cat.sortOrder },
      create: { slug: cat.slug, name: cat.name, icon: cat.icon, sortOrder: cat.sortOrder },
    });
    categoryMap.set(cat.slug, record.id);
  }

  console.log("Seeding subcategories...");

  const subcategoryMap = new Map<string, string>(); // `${categorySlug}/${slug}` → id
  for (const sub of SUBCATEGORIES) {
    const categoryId = categoryMap.get(sub.categorySlug);
    if (!categoryId) throw new Error(`Unknown categorySlug: ${sub.categorySlug}`);
    const record = await prisma.subcategory.upsert({
      where: { categoryId_slug: { categoryId, slug: sub.slug } },
      update: { name: sub.name, sortOrder: sub.sortOrder },
      create: { categoryId, slug: sub.slug, name: sub.name, sortOrder: sub.sortOrder },
    });
    subcategoryMap.set(`${sub.categorySlug}/${sub.slug}`, record.id);
  }

  console.log(`Seeding ${PRODUCTS.length} products...`);

  for (const p of PRODUCTS) {
    const categoryId = categoryMap.get(p.categorySlug);
    const subcategoryId = subcategoryMap.get(`${p.categorySlug}/${p.subcategorySlug}`);
    if (!categoryId) throw new Error(`Unknown categorySlug: ${p.categorySlug} for product ${p.slug}`);
    if (!subcategoryId) throw new Error(`Unknown subcategorySlug: ${p.subcategorySlug} for product ${p.slug}`);

    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        manufacturer: p.manufacturer,
        categoryId,
        subcategoryId,
        description: p.description,
        specs: (p.specs as Prisma.InputJsonValue) ?? undefined,
        resources: (p.resources as Prisma.InputJsonValue) ?? undefined,
      },
      create: {
        slug: p.slug,
        name: p.name,
        manufacturer: p.manufacturer,
        categoryId,
        subcategoryId,
        description: p.description,
        specs: (p.specs as Prisma.InputJsonValue) ?? undefined,
        resources: (p.resources as Prisma.InputJsonValue) ?? undefined,
      },
    });

    // Delete stale offers then recreate — simpler than diffing by retailer+condition.
    await prisma.offer.deleteMany({ where: { productId: product.id } });

    for (const o of p.offers) {
      await prisma.offer.create({
        data: {
          productId: product.id,
          retailer: o.retailer,
          url: o.url,
          price: o.price,
          currency: "USD",
          condition: o.condition ?? "NEW",
          isPrimary: o.isPrimary ?? false,
        },
      });
    }
  }

  const counts = {
    categories: await prisma.category.count(),
    subcategories: await prisma.subcategory.count(),
    products: await prisma.product.count(),
    offers: await prisma.offer.count(),
  };

  console.log("Done.", counts);
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
