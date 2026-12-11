export interface ServicePageFaqItem {
  question: string;
  answer: string;
}

export interface ServicePageCard {
  title: string;
  text: string;
  icon: string;
}

export interface ServicePageStep {
  title: string;
  text: string;
}

export interface ServicePageContent {
  h1: string;
  seoTitle: string;
  seoDescription: string;
  lead: string;
  intro: string[];
  priceNote: string;
  audience: ServicePageCard[];
  symptoms: string[];
  deliverables: ServicePageCard[];
  process: ServicePageStep[];
  outcomes: ServicePageCard[];
  faq: ServicePageFaqItem[];
  related: string[];
  keywords: string[];
}
