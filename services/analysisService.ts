
import { AnalysisResponse, RiskLabel, Severity, Phenotype, ParsingStatus, PKPoint } from "../types";
import { generateAIExplanation } from "./geminiService";

// --- KNOWLEDGE BASE (Simulating DB) ---

const SUPPORTED_DRUGS = [
  "CODEINE", "WARFARIN", "CLOPIDOGREL", "SIMVASTATIN", "AZATHIOPRINE", "FLUOROURACIL"
];

const DRUG_GENE_MAP: Record<string, string> = {
  "CODEINE": "CYP2D6",
  "WARFARIN": "CYP2C9",
  "CLOPIDOGREL": "CYP2C19",
  "SIMVASTATIN": "SLCO1B1",
  "AZATHIOPRINE": "TPMT",
  "FLUOROURACIL": "DPYD"
};

// Simplified Variant Lookup (RSID -> Allele)
const VARIANT_DB: Record<string, { gene: string, allele: string }> = {
  "rs3892097": { gene: "CYP2D6", allele: "*4" },   // Non-functional
  "rs4244285": { gene: "CYP2C19", allele: "*2" },  // Loss of function
  "rs4986893": { gene: "CYP2C19", allele: "*3" },  // Loss of function
  "rs12248560": { gene: "CYP2C19", allele: "*17" },// Increased function
  "rs1799853": { gene: "CYP2C9", allele: "*2" },   // Decreased function
  "rs1057910": { gene: "CYP2C9", allele: "*3" },   // Decreased function
  "rs4149056": { gene: "SLCO1B1", allele: "*5" },  // Decreased function
  "rs1800460": { gene: "TPMT", allele: "*3B" },    // Non-functional
  "rs1142345": { gene: "TPMT", allele: "*3C" },    // Non-functional
  "rs3918290": { gene: "DPYD", allele: "*2A" },    // Non-functional
};

// --- DIGITAL TWIN MATH ENGINE ---
// Simulates a 1-compartment PK model with absorption
const generatePKSimulation = (drug: string, phenotype: Phenotype): PKPoint[] => {
  const points: PKPoint[] = [];
  
  // Base Parameters for a "Normal" patient (Standard Dose)
  let ka = 1.2; // Absorption rate
  let ke = 0.3; // Elimination rate (Normal)
  let dose = 100; // Arbitrary units
  let toxicThreshold = 60; // Arbitrary toxic level

  // Adjust Kinetic Parameters based on Phenotype
  // PM = Poor Metabolizer = Slow elimination (Ke decreases)
  // RM/URM = Rapid = Fast elimination (Ke increases)
  // Ineffective drugs (prodrugs like Codeine) work differently, but for visualization we show accumulation or lack of active metabolite.
  
  if (phenotype === "PM") {
    ke = 0.05; // Very slow elimination -> Toxic accumulation
  } else if (phenotype === "IM") {
    ke = 0.15;
  } else if (phenotype === "RM") {
    ke = 0.6;
  } else if (phenotype === "URM") {
    ke = 0.9;
  }

  // Drug Specific Tweaks for Demo Realism
  if (drug === "CODEINE") {
    // Prodrug: PM means NO active drug, so patient curve should be flat/low? 
    // For simplicity in this visualizer, we track the *Parent* drug accumulation for toxicity, 
    // or we just simulate "Exposure". Let's simulate Exposure.
    if (phenotype === "PM") toxicThreshold = 80; 
  }

  for (let t = 0; t <= 24; t += 1) {
    // Bateman function for Oral Administration: C(t) = (D*ka / V*(ka-ke)) * (exp(-ke*t) - exp(-ka*t))
    // Simplified scaling factor 'S' instead of Volume 'V'
    const S = 1.5; 
    
    // Normal Curve
    const ke_norm = 0.3;
    const conc_norm = (dose * ka / (S * (ka - ke_norm))) * (Math.exp(-ke_norm * t) - Math.exp(-ka * t));
    
    // Patient Curve
    const conc_patient = (dose * ka / (S * (ka - ke))) * (Math.exp(-ke * t) - Math.exp(-ka * t));

    points.push({
      hour: t,
      concentration_normal: Math.max(0, conc_norm),
      concentration_patient: Math.max(0, conc_patient),
      toxic_threshold: toxicThreshold
    });
  }
  return points;
};

// CPIC Logic Engine
const evaluateRisk = (drug: string, phenotype: Phenotype): { label: RiskLabel, severity: Severity, recommendation: string } => {
  if (drug === "CODEINE") {
    if (phenotype === "PM") return { label: "Ineffective", severity: "high", recommendation: "Avoid codeine. Use alternative analgesics." };
    if (phenotype === "URM") return { label: "Toxic", severity: "critical", recommendation: "Avoid codeine. Risk of toxicity." };
  }
  if (drug === "CLOPIDOGREL") {
    if (phenotype === "PM") return { label: "Ineffective", severity: "high", recommendation: "Avoid clopidogrel. Use prasugrel or ticagrelor." };
    if (phenotype === "IM") return { label: "Adjust Dosage", severity: "low/moderate", recommendation: "Consider alternative antiplatelet." };
  }
  if (drug === "WARFARIN") {
    if (phenotype === "PM" || phenotype === "IM") return { label: "Toxic", severity: "high", recommendation: "Lower starting dose significantly. Monitor INR." };
  }
  if (drug === "SIMVASTATIN") {
    if (phenotype === "PM") return { label: "Toxic", severity: "high", recommendation: "Prescribe lower dose or alternative statin." };
  }
  if (drug === "AZATHIOPRINE") {
    if (phenotype === "PM") return { label: "Toxic", severity: "critical", recommendation: "Drastically reduce dose or avoid." };
  }
  if (drug === "FLUOROURACIL") {
    if (phenotype === "PM") return { label: "Toxic", severity: "critical", recommendation: "Avoid 5-FU. Use alternative." };
  }

  return { label: "Safe", severity: "none", recommendation: "Use standard dosing guidelines." };
};

const determinePhenotype = (diplotype: string): Phenotype => {
  if (diplotype === "*1/*1") return "NM"; // Normal
  if (diplotype.includes("*1") && diplotype.includes("*17")) return "RM"; // Rapid
  if (diplotype.includes("*17/*17")) return "URM"; // Ultra Rapid
  if (diplotype.includes("*1") && (diplotype.includes("*2") || diplotype.includes("*3") || diplotype.includes("*4"))) return "IM"; // Intermediate
  return "PM"; // Poor (Defaulting fall-through for this MVP logic)
};

// Mock Blockchain Hash Generator
const generateTxHash = () => {
  const chars = '0123456789abcdef';
  let hash = '0x';
  for (let i = 0; i < 64; i++) {
    hash += chars[Math.floor(Math.random() * 16)];
  }
  return hash;
};

// --- PARSER ---

export const analyzeVCF = async (file: File, drugInput: string): Promise<AnalysisResponse[]> => {
  // 1. Validation
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("File size exceeds 5 MB limit.");
  }

  // 2. Parse User Input
  const requestedDrugs = drugInput
    .split(",")
    .map(d => d.trim().toUpperCase())
    .filter(d => d.length > 0);

  const drugsToAnalyze = requestedDrugs.length > 0 
    ? requestedDrugs.filter(d => SUPPORTED_DRUGS.includes(d)) 
    : SUPPORTED_DRUGS;

  if (drugsToAnalyze.length === 0) {
    throw new Error("No supported drugs found in input.");
  }

  // 3. Parse VCF Text
  const text = await file.text();
  const lines = text.split("\n");
  const foundAlleles: Record<string, string[]> = {
    "CYP2D6": [], "CYP2C19": [], "CYP2C9": [], "SLCO1B1": [], "TPMT": [], "DPYD": []
  };
  const detectedVariantsLog: Record<string, {rsid: string}[]> = {
     "CYP2D6": [], "CYP2C19": [], "CYP2C9": [], "SLCO1B1": [], "TPMT": [], "DPYD": []
  };
  const parsingWarnings: string[] = [];

  // 3a. Header Validation
  if (lines.length === 0) {
    throw new Error("File appears to be empty.");
  }

  const hasFileFormat = lines.some(l => l.startsWith("##fileformat"));
  const hasChromHeader = lines.some(l => l.startsWith("#CHROM"));

  if (!hasFileFormat) {
    parsingWarnings.push("Header Warning: Missing '##fileformat' definition. Verification of VCF version is impossible.");
  }
  if (!hasChromHeader) {
    parsingWarnings.push("Critical Error: Missing '#CHROM' header line. Column mapping is unreliable.");
  }

  // 3b. Line Scanning
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("#")) continue;
    if (line.trim() === "") continue;

    const cols = line.split("\t");
    
    // Check for malformed VCF lines (standard VCF has at least 8 cols, +9 for FORMAT, +10 for sample)
    if (cols.length < 9) {
      if (parsingWarnings.length < 5) {
        parsingWarnings.push(`Line ${i + 1}: Malformed VCF line. Expected >9 tab-separated columns, found ${cols.length}.`);
      }
      continue;
    }

    const rsid = cols[2];
    // Some VCFs might not have sample data (cols[9]), which makes them useless for PGx
    if (cols.length < 10) {
       if (parsingWarnings.length < 5) {
         parsingWarnings.push(`Line ${i + 1}: Variant ${rsid} found, but no sample genotype data present (Column 10 missing).`);
       }
       continue;
    }

    const format = cols[8];
    const sample = cols[9];
    const gt = sample.split(":")[0]; 
    
    if (VARIANT_DB[rsid]) {
        if (gt.includes("1") || gt === "1") {
            const info = VARIANT_DB[rsid];
            foundAlleles[info.gene].push(info.allele);
            detectedVariantsLog[info.gene].push({ rsid });
        }
    }
  }

  const totalVariantsFound = Object.values(detectedVariantsLog).reduce((acc, arr) => acc + arr.length, 0);
  if (totalVariantsFound === 0 && parsingWarnings.length === 0) {
      parsingWarnings.push("Notice: No relevant pharmacogenomic variants detected. Assuming Wild Type (*1/*1).");
  }

  // 4. Generate Responses
  const responses: AnalysisResponse[] = [];
  const patientId = `PATIENT_${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
  const timestamp = new Date().toISOString();

  let parsingStatus: ParsingStatus = "Success";
  const isCriticalFailure = parsingWarnings.some(w => w.startsWith("Critical") || w.includes("Malformed"));
  if (isCriticalFailure) parsingStatus = "Critical Failure";
  else if (parsingWarnings.length > 0) parsingStatus = "Warning";

  for (const drug of drugsToAnalyze) {
    const gene = DRUG_GENE_MAP[drug];
    if (!gene) continue;

    const alleles = foundAlleles[gene];
    let diplotype = "*1/*1";
    if (alleles.length === 1) diplotype = `*1/${alleles[0]}`;
    if (alleles.length >= 2) diplotype = `${alleles[0]}/${alleles[1]}`;

    const phenotype = determinePhenotype(diplotype);
    let { label, severity, recommendation } = evaluateRisk(drug, phenotype);

    if (parsingStatus === "Critical Failure") {
        label = "Unknown";
        severity = "critical";
        recommendation = "CRITICAL ERROR: VCF parsing failed.";
    }

    // Generate PK Simulation Data
    const pkData = generatePKSimulation(drug, phenotype);

    const partialResponse: AnalysisResponse = {
      patient_id: patientId,
      drug: drug,
      timestamp: timestamp,
      risk_assessment: {
        risk_label: label,
        confidence_score: parsingStatus === "Critical Failure" ? 0.0 : 0.95,
        severity: severity
      },
      pharmacogenomic_profile: {
        primary_gene: gene,
        diplotype: diplotype,
        phenotype: phenotype,
        detected_variants: detectedVariantsLog[gene],
        clinical_recommendation: recommendation,
        llm_generated_explanation: { summary: "Generating biological explanation..." },
        quality_metrics: { 
          vcf_parsing_success: parsingStatus !== "Critical Failure",
          parsing_status: parsingStatus,
          parsing_warnings: parsingWarnings.length > 0 ? parsingWarnings : undefined
        }
      },
      pk_data: pkData,
      lifestyle_modifiers: [
         { id: 'smoke', name: 'Smoking (CYP1A2 Inducer)', impact: 'increases_risk', active: false },
         { id: 'grapefruit', name: 'Grapefruit (CYP3A4 Inhibitor)', impact: 'increases_risk', active: false },
         { id: 'caffeine', name: 'Heavy Caffeine Intake', impact: 'neutral', active: false },
      ],
      transaction_hash: generateTxHash()
    };

    if (parsingStatus !== "Critical Failure") {
       const explanation = await generateAIExplanation(partialResponse);
       partialResponse.pharmacogenomic_profile.llm_generated_explanation.summary = explanation;
    } else {
       partialResponse.pharmacogenomic_profile.llm_generated_explanation.summary = "Analysis aborted due to critical file errors.";
    }

    responses.push(partialResponse);
  }

  return responses;
};
