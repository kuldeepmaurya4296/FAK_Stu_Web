import { ECOSYSTEM_ENTITIES, type EcosystemEntity } from './ecosystem'

export type ProductPreviewKind = EcosystemEntity['previewKind']

export interface ProductCardData {
  id: string
  slug: string
  number: string
  name: string
  category: string
  status: string
  description: string
  audience: string
  ctaLabel: string
  href: string
  officialUrl: string | null
  amazonSpnUrl?: string
  partnerBadge?: string
  domainLabel: string
  preview: ProductPreviewKind
  demoImage: string
  demoAlt: string
}

export interface IndustryColumn {
  number: string
  title: string
  summary: string
  clients: string[]
}

export const SHOWCASE_PRODUCTS: ProductCardData[] = ECOSYSTEM_ENTITIES.map((item) => ({
  id: item.slug,
  slug: item.slug,
  number: item.number,
  name: item.name,
  category: item.category,
  status: item.availabilityLabel,
  description: item.shortDescription,
  audience: item.audience,
  ctaLabel: `Overview: ${item.shortName}`,
  href: item.routePath,
  officialUrl: item.officialUrl,
  amazonSpnUrl: item.amazonSpnUrl,
  partnerBadge: item.partnerBadge,
  domainLabel: item.domainLabel,
  preview: item.previewKind,
  demoImage: `/images/cards/${item.previewKind}.jpg`,
  demoAlt: `${item.name} — ${item.category}`,
}))

export const INDUSTRY_COLUMNS: IndustryColumn[] = [
  {
    number: '01',
    title: 'Fakhri IT Services',
    summary:
      'Founding vertical (est. 2016) & verified Amazon GOLD SPN partner for marketplace operations and custom software.',
    clients: [
      'Amazon Account Management',
      'Flipkart Account Management',
      'Software Development',
      'Product Listing & SEO',
      'fakhriitservices.com (Live)',
    ],
  },
  {
    number: '02',
    title: 'FETA Training Academy',
    summary:
      'Fakhri Ecommerce Training Academy preparing students, professionals, and businesses for digital commerce.',
    clients: [
      'E-Commerce Fundamentals',
      'Training for Students',
      'Training for Working Professionals',
      'Business Digital Transition',
      'Official URL Pending Confirmation',
    ],
  },
  {
    number: '03',
    title: 'DMAX Digital Marketing',
    summary:
      'Focused digital marketing vertical helping consumer brands and sellers grow reach across digital channels.',
    clients: [
      'Social Media Presence',
      'Meta Ads Campaigns',
      'Digital Marketing Strategy',
      'Brand Reach & Campaigns',
      'Official URL Pending Confirmation',
    ],
  },
  {
    number: '04',
    title: 'FlexSell Wholesale',
    summary:
      'Commerce platform supporting B2B wholesale, direct B2C selling, dropshipping, and POS operations.',
    clients: [
      'B2B Wholesale Commerce',
      'B2C Commerce Flows',
      'Dropshipping Coordination',
      'Point of Sale (POS) System',
      'flexsellwholesale.com (Live Site)',
    ],
  },
  {
    number: '05',
    title: 'Jamaat Cloud',
    summary:
      'Community technology family bringing administrative ERP tools together with mobile social interaction.',
    clients: [
      'Jamaat ERP Platform',
      'Momin Mobile Application',
      'Social Interaction Tools',
      'Community Administration',
      'Availability Pending Confirmation',
    ],
  },
  {
    number: '06',
    title: 'Fakhri HRMS & Workspace',
    summary:
      'Workforce management tools for payroll and attendance alongside Fakhri’s Workspace software initiative.',
    clients: [
      'Fakhri HRMS: Payroll Management',
      'Daily Attendance Records',
      'Face Attendance Verification',
      'Workspace Software Initiative',
      'Specifications Pending Confirmation',
    ],
  },
  {
    number: '07',
    title: 'Verified Standing & Partners',
    summary:
      'Company-published facts and named partner brands from Fakhri IT Services’ Koh-E-Fiza, Bhopal headquarters.',
    clients: [
      'Est. 2016 · Amazon GOLD & SPN',
      '40+ Team Members (Reported)',
      'Partners: Exomoon · Mexmy · Nature Mania',
      'AAB Trends & Maverick LED Quotes',
      '6 Open Roles in Bhopal HQ',
    ],
  },
]
