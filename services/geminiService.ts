
import { GoogleGenAI, Type } from "@google/genai";
import { SimulationData, CalculationResults } from "../types";

export const getExpertAnalysis = async (data: SimulationData, results: CalculationResults) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  const prompt = `
    Como um veterinário e zootecnista sênior, analise estes dados de um rebanho bovino focando estritamente em CUSTO DIRETO POR PRENHEZ:
    - Número de Matrizes: ${data.numMatrizes}
    - Resultados da IATF: Custo/Prenhez R$ ${results.custoPorPrenhezIATF.toFixed(2)}, Taxa de Prenhez ${data.taxaPrenhezIATF}%.
    - Resultados da Monta Natural: Custo/Prenhez R$ ${results.custoPorPrenhezMonta.toFixed(2)}, Taxa de Prenhez ${data.taxaPrenhezMonta}%.
    - Diferença de custo por bezerro: R$ ${Math.abs(results.custoPorPrenhezIATF - results.custoPorPrenhezMonta).toFixed(2)}.

    Forneça uma análise técnica sobre a viabilidade operacional e financeira. 
    Mesmo sem o cálculo de ganho de peso, mencione a importância qualitativa do bezerro IATF (padronização e genética) e os riscos da monta natural (sanidade e falha de touros).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            resumo: { type: Type.STRING },
            recomendacao: { type: Type.STRING },
            insights: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["resumo", "recomendacao", "insights"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Erro ao obter análise do Gemini:", error);
    return null;
  }
};
