// ============================================================
// src/lib/calculators/communityPledges.ts
// Default RWA & neighborhood emission reduction pledge catalog
// ============================================================

export type CommunityActionCategory =
  | 'no-waste-burning'
  | 'school-carpool'
  | 'wet-sweeping'
  | 'vulnerable-checkins';

export interface CommunityPledge {
  id: CommunityActionCategory;
  title: string;
  titleHi: string;
  description: string;
  descriptionHi: string;
  weeklyCo2KgPerHome: number;
  weeklyPm25GramsPerHome: number;
  benchmarkBasis: string;
  userJoined: boolean;
}

export const DEFAULT_COMMUNITY_PLEDGES: CommunityPledge[] = [
  {
    id: 'no-waste-burning',
    title: 'Zero Dry-Leaf & Waste Burning Watch',
    titleHi: 'सूखी पत्तियों व कचरा जलाने पर रोक अभियान',
    description:
      'Prevent open residential garden leaf or solid-waste burning; report/extinguish evening smoldering heaps and compost organic garden waste.',
    descriptionHi:
      'रिहायशी इलाकों में सूखी पत्तियां व कचरा खुले में न जलाएं; खाद (कम्पोस्ट) बनाएं और शाम के धुएं को रोकें।',
    weeklyCo2KgPerHome: 4.5,
    weeklyPm25GramsPerHome: 120,
    benchmarkBasis: 'Conservative municipal open-biomass abatement estimate (~1 event/month avoided per 4 homes).',
    userJoined: true,
  },
  {
    id: 'school-carpool',
    title: 'Society School & Office Carpool Pooling',
    titleHi: 'सोसाइटी स्कूल व ऑफिस कारपूल पहल',
    description:
      'Coordinate 3-neighbor shared school/office runs or shift one weekly 50 km petrol car loop onto Metro/shared transit.',
    descriptionHi:
      'पड़ोसियों के साथ स्कूल/दफ्तर के लिए साझा कारपूल या मेट्रो का उपयोग करें।',
    weeklyCo2KgPerHome: 7.5,
    weeklyPm25GramsPerHome: 6.0,
    benchmarkBasis: 'Derived from ARAI 150 g CO2/km car benchmark saving ~50 km solo car travel/week.',
    userJoined: true,
  },
  {
    id: 'wet-sweeping',
    title: 'Morning Wet-Sweeping & Construction Dust Cover',
    titleHi: 'सुबह गीली सफाई व निर्माण धूल नियंत्रण',
    description:
      'Replace dry brooms along colony lanes with damp mopping/sprinkling and enforce green tarpaulin covers over repair sand/cement.',
    descriptionHi:
      'कॉलोनी की सड़कों पर सूखी झाड़ू की जगह पानी छिड़ककर सफाई व निर्माण सामग्री को ढककर रखें।',
    weeklyCo2KgPerHome: 0,
    weeklyPm25GramsPerHome: 42,
    benchmarkBasis: 'CPCB/GRAP road-dust resuspension suppression factor (reduces coarse/fine dust kickup).',
    userJoined: false,
  },
  {
    id: 'vulnerable-checkins',
    title: 'Elderly & Asthma Neighbor Alert Buddy',
    titleHi: 'वरिष्ठ नागरिक व अस्थमा पड़ोसी सहायता मित्र',
    description:
      'Check in on nearby seniors/asthmatics when local AQI turns Poor/Very Poor; assist with grocery errands so vulnerable neighbors stay indoors.',
    descriptionHi:
      'खराब हवा में बुजुर्गों और सांस के मरीजों के लिए बाहर के जरूरी काम में मदद करें ताकि वे सुरक्षित घर में रहें।',
    weeklyCo2KgPerHome: 0,
    weeklyPm25GramsPerHome: 0,
    benchmarkBasis: 'Zero-emission community resilience check-in reducing vulnerable acute outdoor exposure.',
    userJoined: false,
  },
];
