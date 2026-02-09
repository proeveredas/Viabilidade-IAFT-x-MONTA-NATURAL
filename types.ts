
export interface SimulationData {
  numMatrizes: number;
  // IATF Inputs
  custoProtocoloHormonal: number;
  custoSemen: number;
  custoMaoDeObraIATF: number;
  taxaPrenhezIATF: number;
  // Monta Natural Inputs
  valorTouro: number;
  vidaUtilTouro: number;
  manutencaoAnualTouro: number;
  relacaoTouroVaca: number;
  taxaPrenhezMonta: number;
  // Mercado
  valorBezerroKg: number;
}

export interface CalculationResults {
  custoTotalIATF: number;
  custoPorPrenhezIATF: number;
  bezerrosProduzidosIATF: number;
  custoTotalMonta: number;
  custoPorPrenhezMonta: number;
  bezerrosProduzidosMonta: number;
  diferencaFinanceira: number;
  melhorOpcao: 'IATF' | 'MONTA_NATURAL';
}

export interface GeminiAnalysis {
  resumo: string;
  recomendacao: string;
  insights: string[];
}
