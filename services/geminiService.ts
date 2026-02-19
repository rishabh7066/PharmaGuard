
import { GoogleGenAI, Chat } from "@google/genai";
import { AnalysisResponse, DrugAnalysis, AIExplanation, ClinicalTrial } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- SINGLE RESPONSE GENERATION ---

export const generateAIExplanation = async (
  partialAnalysis: AnalysisResponse
): Promise<string> => {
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
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        maxOutputTokens: 150,
      }
    });

    return response.text || "Explanation unavailable.";
  } catch (error) {
    console.error("AI Generation Error:", error);
    return "AI Explanation unavailable due to network or API error.";
  }
};

export const generateClinicalExplanation = async (
  analysis: DrugAnalysis
): Promise<AIExplanation> => {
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
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        maxOutputTokens: 150,
      }
    });

    return { summary: response.text || "Explanation unavailable." };
  } catch (error) {
    console.error("AI Generation Error:", error);
    return { summary: "AI Explanation unavailable due to network or API error." };
  }
};

// --- AGENTIC RESEARCH LIAISON ---

export const findClinicalTrials = async (drug: string, gene: string): Promise<ClinicalTrial[]> => {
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
       model: "gemini-3-flash-preview",
       contents: prompt,
       config: {
         responseMimeType: "application/json"
       }
    });

    const text = response.text;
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

export const initializeGenomicChat = (results: AnalysisResponse[]) => {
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
    model: "gemini-3-flash-preview",
    config: { systemInstruction }
  });
};

export const sendMessageToChat = async (message: string): Promise<string> => {
  if (!chatSession) {
    return "Error: Clinical session not initialized. Please reload the analysis.";
  }
  try {
    const response = await chatSession.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Chat Error:", error);
    return "I'm having trouble connecting to the knowledge base right now. Please try again.";
  }
};
