
export type RiskLabel = "Safe" | "Adjust Dosage" | "Toxic" | "Ineffective" | "Unknown";
export type Severity = "none" | "low/moderate" | "high" | "critical";
export type Phenotype = "PM" | "IM" | "NM" | "RM" | "URM" | "Unknown";
export type ParsingStatus = "Success" | "Warning" | "Critical Failure";

export interface DetectedVariant {
  rsid: string;
}

export interface LLMExplanation {
  summary: string;
}

export interface PharmacogenomicProfile {
  primary_gene: string;
  diplotype: string;
  phenotype: Phenotype;
  detected_variants: DetectedVariant[];
  clinical_recommendation: string;
  llm_generated_explanation: LLMExplanation;
  quality_metrics: {
    vcf_parsing_success: boolean;
    parsing_status: ParsingStatus;
    parsing_warnings?: string[];
  };
}

export interface RiskAssessment {
  risk_label: RiskLabel;
  confidence_score: number;
  severity: Severity;
}

// --- INNOVATION MODULE TYPES ---

export interface PKPoint {
  hour: number;
  concentration_normal: number;
  concentration_patient: number;
  toxic_threshold: number;
}

export interface ClinicalTrial {
  id: string;
  title: string;
  phase: string;
  status: string;
}

export interface LifestyleModifier {
  id: string;
  name: string;
  impact: "increases_risk" | "decreases_risk" | "neutral";
  active: boolean;
}

export interface AnalysisResponse {
  patient_id: string;
  drug: string;
  timestamp: string;
  risk_assessment: RiskAssessment;
  pharmacogenomic_profile: PharmacogenomicProfile;
  // New Fields
  pk_data?: PKPoint[];
  lifestyle_modifiers?: LifestyleModifier[];
  transaction_hash?: string; // Blockchain Audit Log
}

export interface HistoryItem {
  id: string;
  patientId: string;
  date: string;
  timestamp: number;
  drugCount: number;
  results: AnalysisResponse[];
}

// --- Legacy Types ---
export enum RiskLevel {
  SAFE = "Safe",
  CAUTION = "Adjust Dosage",
  TOXIC = "Toxic",
  INEFFECTIVE = "Ineffective",
  UNKNOWN = "Unknown"
}

export interface DrugAnalysis {
  id: string;
  drugName: string;
  gene: string;
  diplotype: string;
  phenotype: string;
  riskLevel: RiskLevel;
  recommendation: string;
  description: string;
  detectedVariants?: string[];
}

export interface AIExplanation {
  summary: string;
}
