export interface SpecialistReport {
  domain: string;
  zahlenDatenFakten: string;
  kritischeFindings: Array<{
    finding: string;
    severity: 'hoch' | 'mittel' | 'niedrig';
    betroffenesSystem: string;
    dpiImpact: string;
  }>;
  empfehlungen: Array<{
    maßnahme: string;
    priorität: 'sofort' | 'heute' | 'diese_woche';
    erwarteteWirkung: string;
    verantwortlich: string;
  }>;
  crossDomainHinweise: string[];
}

export interface SpecialistResult {
  name: string;
  domain: string;
  displayName: string;
  report: SpecialistReport | null;
  error?: string;
  status: 'success' | 'error';
  durationMs: number;
}

export interface ModeratorReview {
  gaps: string[];
  contradictions: string[];
  followUpQuestions: Array<{
    targetSpecialist: string;
    question: string;
    neededData: string;
  }>;
  recruitRequests: string[];
  preliminaryInsights: string[];
  readyForSynthesis: boolean;
}

export interface DebateCritique {
  overallAssessment: string;
  critiques: Array<{
    item: string;
    concern: string;
    alternativeSuggestion: string;
    importance: 'hoch' | 'mittel' | 'niedrig';
  }>;
  agreements: string[];
  missingAspects: string[];
}

export interface OeeData {
  oeeOverview: any;
  machines: any[];
  machineDetails: Record<string, any>;
  orders: any;
  qualityData: any;
  inventoryData: any;
  maintenanceData: any;
  processData: any;
}

export interface SpecialistDef {
  name: string;
  domain: string;
  displayName: string;
  buildContext: (data: OeeData) => string;
}
