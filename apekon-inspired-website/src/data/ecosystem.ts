export type EcosystemGroupId = 'verticals' | 'products'

export type AvailabilityStatus =
  | 'available'
  | 'live'
  | 'in-development'
  | 'coming-soon'
  | 'pending-confirmation'

export interface EcosystemHighlight {
  label: string
  value: string
}

export interface EcosystemEntity {
  slug: string
  routePath: string
  number: string
  name: string
  shortName: string
  fullName?: string
  group: EcosystemGroupId
  category: string
  tagline: string
  shortDescription: string
  audience: string
  availabilityStatus: AvailabilityStatus
  availabilityLabel: string
  problemSolved: string
  officialUrl: string | null
  amazonSpnUrl?: string
  urlStatus: 'live' | 'pending'
  domainLabel: string
  partOfLabel: string
  partnerBadge?: string
  keyOfferings: string[]
  highlights: EcosystemHighlight[]
  overviewNarrative: string
  statusNote?: string
  previewKind:
    | 'fakhri-it'
    | 'feta'
    | 'dmax'
    | 'flexsell'
    | 'jamaat-cloud'
    | 'fakhri-hrms'
    | 'workspace'
}

export interface LeadershipMember {
  id: string
  firstName: string
  lastName: string
  fullName: string
  role: string
  focus: string
  photoSrc: string
}

export const OFFICIAL_FAKHRI_IT_SERVICES = {
  homeUrl: 'https://www.fakhriitservices.com/',
  aboutUrl: 'https://www.fakhriitservices.com/about',
  contactUrl: 'https://www.fakhriitservices.com/contact',
  careersUrl: 'https://www.fakhriitservices.com/career',
  whatsappUrl: 'https://wa.me/919109141036',
  amazonSpnUrl:
    'https://sellercentral.amazon.in/gspn/provider-details/Account%20Management/a385509a-38a1-4f6e-91e8-bfe4eb3f85ed?ref_=sc_gspn_blst_bdt-a385509a&localeSelection=en_US&sellFrom=IN&sellIn=IN',
} as const

export const ORGANIZATION_LEADERSHIP: LeadershipMember[] = [
  {
    id: 'abdul-quadir',
    firstName: 'Abdul',
    lastName: 'Quadir',
    fullName: 'Abdul Quadir',
    role: 'Founder',
    focus: 'Company direction, marketplace partnerships, and long-term business growth.',
    photoSrc:
      'https://mvg1qka9sqft92bb.public.blob.vercel-storage.com/workspaces/fakhri2_0/migrated/teammembers/69bd3b83b49373eb1a5908db-Nz9U0GLwiEnjucyyUnXpEqbxAbMdkV.jpg',
  },
  {
    id: 'hamza-saify',
    firstName: 'Hamza',
    lastName: 'Saify',
    fullName: 'Hamza Saify',
    role: 'Co-Founder',
    focus: 'Operations management, service delivery, and client relationships.',
    photoSrc:
      'https://mvg1qka9sqft92bb.public.blob.vercel-storage.com/workspaces/fakhri2_0/migrated/teammembers/69bd3c2db49373eb1a5908de-SXHaOtWkqoUHU94b3ZoD8spB0ETQI4.jpg',
  },
]

export const FAKHRI_PARTNER_BRANDS = [
  { name: 'Exomoon', descriptor: 'Exomoon' },
  { name: 'Mexmy Feel Eighteen', descriptor: 'Mexmy Feel Eighteen' },
  { name: 'Nature Mania', descriptor: 'Nature Mania' },
] as const

export const PUBLISHED_TESTIMONIALS = [
  {
    id: 'aab-trends',
    author: 'Mr. Ali Asgar',
    company: 'AAB Trends',
    quote: 'A professional team with reliable and timely support.',
    sourceLabel: 'Published on fakhriitservices.com',
  },
  {
    id: 'maverick-led',
    author: 'Mr. Taha Silencerwala',
    company: 'Maverick LED',
    quote: 'Excellent listing quality with proactive support and smooth coordination.',
    sourceLabel: 'Published on fakhriitservices.com',
  },
] as const

export const ECOSYSTEM_FIVE_QUESTIONS = [
  {
    question: 'Who is Fakhri?',
    answer:
      'A Bhopal-based organization established in 2016 that has grown from e-commerce consulting into specialized service verticals and independent software products.',
  },
  {
    question: 'What areas does Fakhri work in?',
    answer:
      'Two distinct pillars: Business Verticals (marketplace management, software development, practical training, digital marketing) and independent Software Products.',
  },
  {
    question: 'Which brands are under Fakhri?',
    answer:
      'Business Verticals: Fakhri IT Services, FETA, and DMAX. Software Products: FlexSell Wholesale, Jamaat Cloud, Fakhri HRMS, and Workspace.',
  },
  {
    question: 'How are websites structured?',
    answer:
      'Each vertical and software product keeps an independent digital experience. Confirmed live portals link directly; unconfirmed URLs remain noted.',
  },
] as const

export const ECOSYSTEM_ENTITIES: EcosystemEntity[] = [
  {
    slug: 'fakhri-it-services',
    routePath: '/fakhri-it-services',
    number: '01',
    name: 'Fakhri IT Services',
    shortName: 'Fakhri IT Services',
    group: 'verticals',
    category: 'Business Vertical • Services & Software',
    tagline: 'Amazon GOLD Partner • Marketplace Management & Software Development',
    shortDescription:
      'Recognized Amazon GOLD Partner on the Amazon Service Provider Network (SPN) since 2016 — delivering dedicated Amazon and Flipkart account management alongside custom software development.',
    audience: 'E-commerce sellers, brands, and businesses building digital operations',
    availabilityStatus: 'available',
    availabilityLabel: 'LIVE PORTAL • AMAZON GOLD PARTNER',
    problemSolved:
      'Helps sellers handle marketplace account operations, product catalogs, advertising, and custom software requirements.',
    officialUrl: 'https://www.fakhriitservices.com/',
    amazonSpnUrl: OFFICIAL_FAKHRI_IT_SERVICES.amazonSpnUrl,
    urlStatus: 'live',
    domainLabel: 'fakhriitservices.com',
    partOfLabel: 'Core Vertical of Fakhri',
    partnerBadge: 'Amazon GOLD Partner',
    keyOfferings: [
      'Amazon Account Management',
      'Flipkart Account Management',
      'Software Development',
      'Product Listing & Catalog Optimization',
      'Amazon FBA & Ads Management',
      'A+ / EBC Content & Storefronts',
    ],
    highlights: [
      { label: 'Established', value: '2016' },
      { label: 'Recognition', value: 'Amazon GOLD & SPN Partner' },
      { label: 'Team Size (Reported)', value: '40+ Team Members' },
      { label: 'Official Website', value: 'fakhriitservices.com' },
    ],
    overviewNarrative:
      'Founded in Koh-E-Fiza, Bhopal in 2016, Fakhri IT Services is the founding business vertical of the Fakhri ecosystem. Verified on the Amazon Service Provider Network (SPN) as an Amazon GOLD Partner, the team manages Amazon and Flipkart seller accounts alongside custom software engineering.',
    previewKind: 'fakhri-it',
  },
  {
    slug: 'feta',
    routePath: '/feta',
    number: '02',
    name: 'FETA — Training Academy',
    shortName: 'FETA',
    fullName: 'Fakhri Ecommerce Training Academy',
    group: 'verticals',
    category: 'Business Vertical • Education & Training',
    tagline: 'Practical E-Commerce & Digital Business Training',
    shortDescription:
      'Fakhri Ecommerce Training Academy (FETA) equips students, working professionals, and traditional business owners with practical skills to launch and manage digital commerce operations.',
    audience: 'Students, working professionals, and businesses exploring digital commerce',
    availabilityStatus: 'available',
    availabilityLabel: 'EDUCATION VERTICAL • AVAILABLE',
    problemSolved:
      'Gives learners and business owners practical skills to understand and run digital business operations.',
    officialUrl: null,
    urlStatus: 'pending',
    domainLabel: 'Official URL Pending Confirmation',
    partOfLabel: 'Part of Fakhri',
    keyOfferings: [
      'E-Commerce Training',
      'Training for Students',
      'Training for Working Professionals',
      'Digital Business Opportunities for Businesses',
    ],
    highlights: [
      { label: 'Full Name', value: 'Fakhri Ecommerce Training Academy' },
      { label: 'Focus', value: 'Practical E-Commerce Education' },
      { label: 'Audiences', value: 'Students, Professionals & Businesses' },
      { label: 'Campus Hub', value: 'Koh-E-Fiza, Bhopal' },
    ],
    overviewNarrative:
      'Fakhri Ecommerce Training Academy (FETA) bridges the digital commerce skill gap with three structured learning tracks for students preparing for careers, working professionals expanding marketplace capabilities, and traditional business owners moving online.',
    statusNote:
      'FETA operates an independent digital experience within the Fakhri ecosystem; its dedicated external domain link is pending confirmation.',
    previewKind: 'feta',
  },
  {
    slug: 'dmax',
    routePath: '/dmax',
    number: '03',
    name: 'DMAX Digital Marketing',
    shortName: 'DMAX',
    group: 'verticals',
    category: 'Business Vertical • Digital Marketing',
    tagline: 'Social Media, Meta Ads & Digital Marketing',
    shortDescription:
      'Dedicated digital marketing vertical focused on building structured social media presence, running targeted Meta Ads campaigns, and driving digital customer reach.',
    audience: 'Consumer brands, e-commerce sellers, and growth-focused businesses',
    availabilityStatus: 'available',
    availabilityLabel: 'MARKETING VERTICAL • AVAILABLE',
    problemSolved:
      'Helps businesses build visibility and reach customers through social channels and Meta Ads.',
    officialUrl: null,
    urlStatus: 'pending',
    domainLabel: 'Official URL Pending Confirmation',
    partOfLabel: 'Part of Fakhri',
    keyOfferings: [
      'Social Media Management',
      'Meta Ads Campaigns',
      'Digital Marketing Strategy',
    ],
    highlights: [
      { label: 'Social Channels', value: 'Social Media Presence' },
      { label: 'Paid Acquisition', value: 'Meta Ads Campaigns' },
      { label: 'Practice Area', value: 'Integrated Digital Marketing' },
    ],
    overviewNarrative:
      'DMAX connects consumer brands and online sellers with active buyers across digital channels through disciplined social media communication, Meta Ads setup and reach optimization, and full-funnel marketing execution.',
    statusNote:
      'DMAX services are available via Fakhri inquiries; its standalone external portal URL is pending confirmation.',
    previewKind: 'dmax',
  },
  {
    slug: 'flexsell-wholesale',
    routePath: '/flexsell',
    number: '04',
    name: 'FlexSell Wholesale',
    shortName: 'FlexSell Wholesale',
    group: 'products',
    category: 'Software Product • E-Commerce Platform',
    tagline: 'B2B Commerce, B2C Commerce, Dropshipping & POS System',
    shortDescription:
      'Independent e-commerce platform supporting B2B wholesale trade, B2C storefronts, dropshipping workflows, and retail POS operations — with live public web portal flexsellwholesale.com.',
    audience: 'Wholesalers, retailers, resellers, and online sellers',
    availabilityStatus: 'pending-confirmation',
    availabilityLabel: 'LIVE SITE • flexsellwholesale.com',
    problemSolved:
      'Supports wholesale B2B supply, B2C storefronts, dropshipping workflows, and retail POS billing.',
    officialUrl: 'https://flexsellwholesale.com/',
    urlStatus: 'live',
    domainLabel: 'flexsellwholesale.com',
    partOfLabel: 'Fakhri Software Portfolio',
    keyOfferings: [
      'B2B Wholesale Commerce',
      'B2C Commerce',
      'Dropshipping Workflows',
      'Point of Sale (POS) System',
    ],
    highlights: [
      { label: 'Commerce Models', value: 'B2B & B2C Commerce' },
      { label: 'Fulfillment', value: 'Dropshipping Support' },
      { label: 'Retail Billing', value: 'POS System' },
      { label: 'Official Website', value: 'flexsellwholesale.com' },
    ],
    overviewNarrative:
      'FlexSell Wholesale brings together B2B wholesale supply, B2C selling, dropshipping coordination, and Point of Sale (POS) billing under one platform. Its official website is live at flexsellwholesale.com while onboarding availability is confirmed directly with the team.',
    previewKind: 'flexsell',
  },
  {
    slug: 'jamaat-cloud',
    routePath: '/jamaat-cloud',
    number: '05',
    name: 'Jamaat Cloud',
    shortName: 'Jamaat Cloud',
    group: 'products',
    category: 'Software Product • Cloud & ERP Family',
    tagline: 'Jamaat ERP & Momin Mobile Application',
    shortDescription:
      'Cloud product family combining administrative Jamaat ERP tools with the Momin mobile application and community social interaction capabilities.',
    audience: 'Community organizations, administrators, and connected member networks',
    availabilityStatus: 'pending-confirmation',
    availabilityLabel: 'CLOUD / ERP • PENDING CONFIRMATION',
    problemSolved:
      'Brings administrative ERP tools and community mobile social interaction together within one product family.',
    officialUrl: null,
    urlStatus: 'pending',
    domainLabel: 'Official URL Pending Confirmation',
    partOfLabel: 'Fakhri Software Portfolio',
    keyOfferings: [
      'Jamaat ERP Operations',
      'Momin Mobile Application',
      'Social Interaction Capabilities',
    ],
    highlights: [
      { label: 'ERP Platform', value: 'Jamaat ERP' },
      { label: 'Mobile App', value: 'Momin Mobile Application' },
      { label: 'Community', value: 'Social Interaction Capabilities' },
      { label: 'Product Status', value: 'Pending Confirmation' },
    ],
    overviewNarrative:
      'Jamaat Cloud unifies back-office community administration through Jamaat ERP alongside member engagement inside the Momin Mobile Application. Release scheduling and official portal URL are marked pending confirmation.',
    previewKind: 'jamaat-cloud',
  },
  {
    slug: 'fakhri-hrms',
    routePath: '/fakhri-hrms',
    number: '06',
    name: 'Fakhri HRMS',
    shortName: 'Fakhri HRMS',
    group: 'products',
    category: 'Software Product • HR Management',
    tagline: 'Payroll Management, Attendance & Face Attendance',
    shortDescription:
      'Human resource management software focused on automated payroll processing, daily attendance tracking, and face-recognition attendance verification.',
    audience: 'HR teams, managers, and organizations managing employee attendance and payroll',
    availabilityStatus: 'pending-confirmation',
    availabilityLabel: 'HR SOFTWARE • PENDING CONFIRMATION',
    problemSolved:
      'Helps teams manage payroll processing, employee attendance records, and face-based attendance verification.',
    officialUrl: null,
    urlStatus: 'pending',
    domainLabel: 'Official URL Pending Confirmation',
    partOfLabel: 'Fakhri Software Portfolio',
    keyOfferings: [
      'Payroll Management',
      'Attendance Management',
      'Face Attendance Verification',
    ],
    highlights: [
      { label: 'Payroll', value: 'Payroll Management' },
      { label: 'Time Tracking', value: 'Attendance Records' },
      { label: 'Biometrics', value: 'Face Attendance Verification' },
      { label: 'Product Status', value: 'Pending Confirmation' },
    ],
    overviewNarrative:
      'Fakhri HRMS is built to simplify organizational HR workflows across payroll cycles, daily staff attendance logs, and contactless face attendance verification. Deployment status and dedicated portal link remain pending confirmation.',
    previewKind: 'fakhri-hrms',
  },
  {
    slug: 'workspace',
    routePath: '/workspace',
    number: '07',
    name: 'Workspace',
    shortName: 'Workspace',
    group: 'products',
    category: 'Software Product • Initiative',
    tagline: 'Listed Software Initiative within Fakhri’s Portfolio',
    shortDescription:
      'Dedicated software initiative within Fakhri’s product portfolio. Detailed feature specifications, audience scope, and independent domain details are maintained cleanly pending confirmation.',
    audience: 'Pending official confirmation',
    availabilityStatus: 'pending-confirmation',
    availabilityLabel: 'INITIATIVE • PENDING CONFIRMATION',
    problemSolved: 'Detailed approved product scope and feature specifications are pending confirmation.',
    officialUrl: null,
    urlStatus: 'pending',
    domainLabel: 'Official URL Pending Confirmation',
    partOfLabel: 'Fakhri Software Portfolio',
    keyOfferings: [],
    highlights: [
      { label: 'Classification', value: 'Software Initiative' },
      { label: 'Portfolio Group', value: 'Fakhri Software Products' },
      { label: 'Specifications', value: 'Pending Confirmation' },
      { label: 'Official Website', value: 'Pending Confirmation' },
    ],
    overviewNarrative:
      'Workspace appears as an independent software initiative in Fakhri’s product notes. Following Fakhri’s factual disclosure guidelines, unverified capabilities are not speculated upon while the official scope and website URL await confirmation.',
    statusNote:
      'Functional specifications intentionally remain unassumed pending approved Workspace documentation.',
    previewKind: 'workspace',
  },
]

export function getEcosystemEntity(slug: string): EcosystemEntity | undefined {
  return ECOSYSTEM_ENTITIES.find(
    (item) => item.slug === slug || item.routePath === `/${slug}` || (slug === 'workspace-2' && item.slug === 'workspace') || (slug === 'flexsell' && item.slug === 'flexsell-wholesale'),
  )
}
