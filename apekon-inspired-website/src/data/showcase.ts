export type ProductPreviewKind = 'studio' | 'tamplo' | 'writerspec'

export interface ProductCardData {
  id: string
  number: string
  name: string
  status: string
  description: string
  ctaLabel: string
  href: string
  preview: ProductPreviewKind
}

export interface IndustryColumn {
  number: string
  title: string
  summary: string
  clients: string[]
}

export const SHOWCASE_PRODUCTS: ProductCardData[] = [
  {
    id: 'apekon-studio',
    number: '01',
    name: 'Apekon Studio',
    status: 'IN DEVELOPMENT',
    description:
      'Load a model, choose the finishes and render it the same way every time, one view or a whole batch, starting from studio presets.',
    ctaLabel: 'Explore Apekon Studio',
    href: '/apekon-studio',
    preview: 'studio',
  },
  {
    id: 'tamplo-io',
    number: '02',
    name: 'Tamplo.io',
    status: 'BETA',
    description:
      'Cloud platforms for IoT devices and brain-computer interfaces. Collect device readings and brain signals, manage them, and watch them live.',
    ctaLabel: 'Explore Tamplo.io',
    href: '/tamplo-io',
    preview: 'tamplo',
  },
  {
    id: 'writerspec',
    number: '03',
    name: 'WriterSpec',
    status: 'IN DEVELOPMENT',
    description:
      'Research into writing style. It learns how you write from your past work and turns that into rules a model can follow in your voice.',
    ctaLabel: 'Explore WriterSpec',
    href: '/writerspec',
    preview: 'writerspec',
  },
]

export const INDUSTRY_COLUMNS: IndustryColumn[] = [
  {
    number: '01',
    title: 'Finance, Insurance & Fintech',
    summary:
      'Direct consumer quoting engines, underwriting telemetry, and high-throughput financial product platforms.',
    clients: ['Allianz Direct', 'Generali', 'Optasia', 'DigitalRates'],
  },
  {
    number: '02',
    title: 'Media, Sports & Broadcasting',
    summary:
      'High-traffic digital publishing, real-time sports journalism, and national broadcast platforms.',
    clients: ['Alpha TV', 'Fortune Greece', 'SPORT24', 'News 24/7', 'Greece-Is'],
  },
  {
    number: '03',
    title: 'Research & Emerging Technology',
    summary:
      'Applied human-computer interaction, spatial XR environments, and intelligent energy research.',
    clients: ['HCILAB', 'University of Ioannina', 'Epirus XR Center', 'Q-base R&D', 'Neuron Energy Solutions'],
  },
  {
    number: '04',
    title: 'Public Sector & Academia',
    summary:
      'Civic digital infrastructure, municipal services, and academic research institutions.',
    clients: [
      'University of Ioannina',
      'Municipality of Ioannina',
      'Regional Union of Municipalities of Ionian Islands',
    ],
  },
  {
    number: '05',
    title: 'E-Commerce & Consumer Brands',
    summary:
      'Flagship retail commerce, flagship brand ecosystems, and high-conversion storefront architectures.',
    clients: ['Husqvarna & Gardena', 'Carpo', 'Branda', 'Charma'],
  },
  {
    number: '06',
    title: 'Hospitality & Tourism',
    summary:
      'Luxury destination booking systems, boutique resort web experiences, and multi-property portals.',
    clients: [
      'Palladium Boutique Hotel',
      'Ethereum Mykonos',
      'Amazon Mykonos',
      'Domus Elegance Collection',
      'Villabeat',
      'Galaxy Hotel Iraklio',
      'Alkyon Resort Hotel & Spa',
    ],
  },
  {
    number: '07',
    title: 'Healthcare & Medical Research',
    summary:
      'Clinical patient journeys, pharmaceutical associations, and botanical health platforms.',
    clients: ['SFEE', 'Rea Maternity Hospital', 'HERBAL AID'],
  },
]
