
import { GoogleGenAI, Chat } from "@google/genai";
import { AnalysisResponse, DrugAnalysis, AIExplanation, ClinicalTrial } from "../types";

// Safely get the API key. In Vite + Vercel, this might be missing if not configured.
const API_KEY = process.env.API_KEY || "";
const IS_DEMO_MODE = !API_KEY || API_KEY.length === 0 || API_KEY.includes("YOUR_API_KEY");

const ai = !IS_DEMO_MODE ? new GoogleGenAI({ apiKey: API_KEY }) : null;

if (IS_DEMO_MODE) {
  console.warn("⚠️ GEMINI_API_KEY not found. Running in DEMO/MOCK mode. AI features will be simulated.");
}

// --- SINGLE RESPONSE GENERATION ---

export const generateAIExplanation = async (
  partialAnalysis: AnalysisResponse
): Promise<string> => {
  if (IS_DEMO_MODE || !ai) {
    return new Promise(resolve => setTimeout(() => {
      resolve(`[DEMO MODE] Based on the ${partialAnalysis.pharmacogenomic_profile.primary_gene} diplotype, metabolism is altered. In a real analysis, Gemini would provide specific CPIC guideline interpretations here.`);
    }, 1000));
  }

  try {
    const profile = partialAnalysis.pharmacogenomic_profile;
    const prompt = `
You are a Clinical Pharmacogeneticist. Explain the biological mechanism for this drug-gene interaction based on the patient's diplotype and phenotype.

CONTEXT:
- Drug: ${partialAnalysis.drug}
- Gene: ${profile.primary_gene}
- Diplotype: ${profile.diplotype}
- Phenotype: ${profile.phenotype}
- Risk: ${partialAnalysis.risk_assessment.risk_label}

INSTRUCTIONS:
1. Explicitly cite the variant (${profile.diplotype}).
2. Provide actionable, CPIC-aligned dosing guidance (e.g., 'reduce dose by 50%').
3. Do not hallucinate.

OUTPUT:
Return a plain text summary (2-3 sentences).
`;

    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: prompt,
      config: {
        maxOutputTokens: 150,
      }
    });

    return response.text ? response.text() : "Explanation unavailable.";
  } catch (error) {
    console.error("AI Generation Error:", error);
    return "AI Explanation unavailable due to network or API error.";
  }
};

export const generateClinicalExplanation = async (
  analysis: DrugAnalysis
): Promise<AIExplanation> => {
  if (IS_DEMO_MODE || !ai) {
    return { summary: `[DEMO] The phenotype ${analysis.phenotype} typically requires dosage adjustments. This is a simulated explanation.` };
  }

  try {
    const prompt = `
You are a Clinical Pharmacogeneticist. Explain the biological mechanism for this drug-gene interaction.

CONTEXT:
- Drug: ${analysis.drugName}
- Gene: ${analysis.gene}
- Diplotype: ${analysis.diplotype}
- Phenotype: ${analysis.phenotype}
- Risk: ${analysis.riskLevel}

INSTRUCTIONS:
1. Explain why this phenotype leads to this risk.
2. Be concise (2 sentences).

OUTPUT:
Plain text.
`;

    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: prompt,
      config: {
        maxOutputTokens: 150,
      }
    });

    return { summary: response.text ? response.text() : "Explanation unavailable." };
  } catch (error) {
    console.error("AI Generation Error:", error);
    return { summary: "AI Explanation unavailable due to network or API error." };
  }
};

// --- AGENTIC RESEARCH LIAISON ---

export const findClinicalTrials = async (drug: string, gene: string): Promise<ClinicalTrial[]> => {
  if (IS_DEMO_MODE || !ai) {
    return [
      { id: "DEMO-001", title: `Simulated Trial: ${drug} pharmacokinetics in ${gene} variants`, phase: "Phase 3", status: "Recruiting" },
      { id: "DEMO-002", title: "Global PGx Observational Study", phase: "Observational", status: "Active" }
    ];
  }

  try {
    const prompt = `
    Act as a Clinical Research Coordinator.
    Search your internal knowledge for active or recruiting clinical trials, OR recent orphan drug designations, related to:
    Drug: ${drug}
    Gene: ${gene}
    
    If exact matches aren't found, suggest relevant Pharmacogenomic studies for this gene family.

    OUTPUT:
    Return a valid JSON array of objects with keys: id, title, phase, status.
    Max 3 items.
    Example: [{"id": "NCT12345", "title": "Study of Warfarin in CYP2C9 variants", "phase": "Phase 3", "status": "Recruiting"}]
    `;

    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text ? response.text() : "";
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Research Liaison Error:", error);
    return [
      { id: "ERR-01", title: "Unable to connect to ClinicalTrials.gov bridge.", phase: "N/A", status: "Offline" }
    ];
  }
}


// --- CHAT CO-PILOT ---

let chatSession: Chat | null = null;
let mockChatHistory: string[] = [];

export const initializeGenomicChat = (results: AnalysisResponse[]) => {
  if (IS_DEMO_MODE || !ai) {
    console.log("Initializing Demo Chat Session");
    mockChatHistory = [];
    return;
  }

  // Create a condensed context string for the system prompt
  const patientContext = results.map(r => ({
    drug: r.drug,
    gene: r.pharmacogenomic_profile.primary_gene,
    diplotype: r.pharmacogenomic_profile.diplotype,
    phenotype: r.pharmacogenomic_profile.phenotype,
    risk: r.risk_assessment.risk_label,
    recommendation: r.pharmacogenomic_profile.clinical_recommendation
  }));

  const systemInstruction = `
  You are PharmaGuard AI, an advanced Clinical Pharmacogenomics Assistant.
  
  CURRENT PATIENT PROFILE:
  ${JSON.stringify(patientContext, null, 2)}

  YOUR ROLE:
  - Act as a co-pilot for the prescribing physician.
  - Answer questions about the patient's specific risks, drug alternatives, and biological mechanisms.
  - If a drug is TOXIC or INEFFECTIVE, proactively suggest safe alternatives within the same therapeutic class if asked (e.g., if Simvastatin is toxic, suggest Rosuvastatin or Atorvastatin if gene data allows, or advise checking guidelines).
  
  RULES:
  - Be concise, professional, and evidence-based (CPIC/PharmGKB).
  - Always include a disclaimer: "Clinical judgement required."
  - Do not hallucinate gene data not present in the profile.
  `;

  chatSession = ai.chats.create({
    model: "gemini-1.5-flash",
    config: { systemInstruction }
  });
};

export const sendMessageToChat = async (message: string): Promise<string> => {
  if (IS_DEMO_MODE || !chatSession) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(`[DEMO] I received your question about "${message}". In the live version, I would analyze this against the patient's specific VCF data. For now, please consult standard CPIC guidelines.`);
      }, 800);
    });
  }
  try {
    const response = await chatSession.sendMessage(message);
    return response.text ? response.text() : "No response.";
  } catch (error) {
    console.error("Chat Error:", error);
    return "I'm having trouble connecting to the knowledge base right now. Please try again.";
  }
};
