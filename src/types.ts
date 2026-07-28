export type TriageCategory = 'P1' | 'P2' | 'P3' | 'P4';

export type CrowdingStatus = 'low' | 'moderate' | 'high' | 'critical';

export type SingaporeRegion = 'central' | 'east' | 'west' | 'north' | 'northeast';

export interface TriageWaitTime {
  category: TriageCategory;
  title: string;
  description: string;
  estimatedWaitMinutes: number;
}

export interface Hospital {
  id: string;
  name: string;
  shortName: string;
  region: SingaporeRegion;
  address: string;
  postalCode: string;
  nearestMRT: string;
  lat: number;
  lng: number;
  phoneGeneral: string;
  phoneEmergency: string;
  type: 'public_ae' | 'women_children_ae' | 'urgent_care';
  cluster: 'SingHealth' | 'NHG' | 'NUHS';
  bedOccupancyRate: number; // percentage e.g. 88
  crowdingStatus: CrowdingStatus;
  waitTimes: Record<TriageCategory, number>; // minutes
  lastUpdated: string;
  specialties: string[];
  totalBeds: number;
  availableBeds: number;
  historicalHourlyWait: number[]; // 24 values for 00:00 to 23:00 for P3
  noticeText?: string;
  verifiedOfficialFeed: boolean;
}

export interface UserLocation {
  lat: number;
  lng: number;
  districtName?: string;
  isCustom: boolean;
}

export interface SymptomTriageResult {
  triageCategory: TriageCategory;
  categoryTitle: string;
  severity: 'CRITICAL' | 'URGENT' | 'MODERATE' | 'NON_URGENT';
  summary: string;
  recommendedAction: string;
  shouldCall995: boolean;
  recommendedFacilityTypes: ('public_ae' | 'women_children_ae' | 'urgent_care' | 'polyclinic_gp')[];
  keyRedFlags: string[];
  suggestedHospitals: {
    hospitalId: string;
    reasoning: string;
  }[];
}

export interface LiveNewsGrounding {
  headline: string;
  snippet: string;
  source: string;
  timestamp: string;
  url?: string;
}
