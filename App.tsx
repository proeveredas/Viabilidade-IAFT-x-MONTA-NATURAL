
import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { SimulationData, CalculationResults, GeminiAnalysis } from './types';
import { INITIAL_DATA, COLORS } from './constants';
import InputGroup from './components/InputGroup';
import { getExpertAnalysis } from './services/geminiService';

const App: React.FC = () => {
  const [data, setData] = useState<SimulationData>(INITIAL_DATA);
  const [analysis, setAnalysis] = useState<GeminiAnalysis | null>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  const results = useMemo((): CalculationResults => {
    // IATF MATH
    const custoUnidadeIATF = data.custoProtocoloHormonal + data.custoSemen + data.custoMaoDeObraIATF;
    const custoTotalIATF = data.numMatrizes * custoUnidadeIATF;
    const bezerrosIATF = data.numMatrizes * (data.taxaPrenhezIATF / 100);
    const custoPorPrenhezIATF = custoTotalIATF / bezerrosIATF;

    // MONTA NATURAL MATH
    const depreciacaoAnualTouro = data.valorTouro / data.vidaUtilTouro;
    const custoAnualTouro = depreciacaoAnualTouro + data.manutencaoAnualTouro;
    const tourosNecessarios = Math.ceil(data.numMatrizes / data.relacaoTouroVaca);
    const custoTotalMonta = tourosNecessarios * custoAnualTouro;
    const bezerrosMonta = data.numMatrizes * (data.taxaPrenhezMonta / 100);
    const custoPorPrenhezMonta = custoTotalMonta / bezerrosMonta;

    // Diferença Financeira baseada em Custo por Prenhez
    const melhorOpcao = custoPorPrenhezIATF < custoPorPrenhezMonta ? 'IATF' : 'MONTA_NATURAL';
    const diferencaFinanceira = (custoPorPrenhezMonta - custoPorPrenhezIATF) * Math.max(bezerrosIATF, bezerrosMonta);

    return {
      custoTotalIATF,
      custoPorPrenhezIATF,
      bezerrosProduzidosIATF: bezerrosIATF,
      custoTotalMonta,
      custoPorPrenhezMonta,
      bezerrosProduzidosMonta: bezerrosMonta,
      diferencaFinanceira,
      melhorOpcao
    };
  }, [data]);

  const handleUpdateField = (field: keyof SimulationData, val: number) => {
    setData(prev => ({ ...prev, [field]: val }));
  };

  const handleFetchAnalysis = async () => {
    setLoadingAnalysis(true);
    const res = await getExpertAnalysis(data, results);
    setAnalysis(res);
    setLoadingAnalysis(false);
  };

  const chartData = [
    { name: 'IATF', Custo: Math.round(results.custoPorPrenhezIATF), color: COLORS.primary },
    { name: 'Monta Natural', Custo: Math.round(results.custoPorPrenhezMonta), color: COLORS.secondary },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-20">
      <header className="bg-green-800 text-white py-10 px-6 shadow-lg">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center text-4xl shadow-inner border border-white/10">
              <i className="fas fa-cow"></i>
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight leading-none mb-1">BovinoInvest Pro</h1>
              <p className="text-green-100/90 text-sm font-medium italic">Inteligência reprodutiva para uma pecuária de alta performance</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setData(INITIAL_DATA)} className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition-colors border border-white/20">Resetar</button>
            <button onClick={handleFetchAnalysis} disabled={loadingAnalysis} className="px-6 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm font-semibold transition-colors shadow-md flex items-center gap-2">
              {loadingAnalysis ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-microscope"></i>}
              Parecer Técnico
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-4 space-y-6">
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2"><i className="fas fa-sliders-h text-green-700"></i>Rebanho</h2>
            <div className="space-y-5">
              <InputGroup label="Quantidade Matrizes" value={data.numMatrizes} onChange={(v) => handleUpdateField('numMatrizes', v)} icon="fas fa-users" suffix="un." />
            </div>
          </section>

          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2"><i className="fas fa-vial text-blue-700"></i>Investimento IATF</h2>
            <div className="space-y-5">
              <InputGroup label="Protocolo Hormonal" value={data.custoProtocoloHormonal} onChange={(v) => handleUpdateField('custoProtocoloHormonal', v)} icon="fas fa-syringe" prefix="R$" />
              <InputGroup label="Custo do Sêmen" value={data.custoSemen} onChange={(v) => handleUpdateField('custoSemen', v)} icon="fas fa-dna" prefix="R$" />
              <InputGroup label="Mão de Obra" value={data.custoMaoDeObraIATF} onChange={(v) => handleUpdateField('custoMaoDeObraIATF', v)} icon="fas fa-user-md" prefix="R$" />
              <InputGroup label="Taxa de Prenhez" value={data.taxaPrenhezIATF} onChange={(v) => handleUpdateField('taxaPrenhezIATF', v)} icon="fas fa-percentage" suffix="%" />
            </div>
          </section>

          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2"><i className="fas fa-mountain text-amber-700"></i>Custo Touro</h2>
            <div className="space-y-5">
              <InputGroup label="Valor de Compra" value={data.valorTouro} onChange={(v) => handleUpdateField('valorTouro', v)} icon="fas fa-tag" prefix="R$" />
              <InputGroup label="Vida Útil" value={data.vidaUtilTouro} onChange={(v) => handleUpdateField('vidaUtilTouro', v)} icon="fas fa-hourglass-half" suffix="anos" />
              <InputGroup label="Manutenção Anual" value={data.manutencaoAnualTouro} onChange={(v) => handleUpdateField('manutencaoAnualTouro', v)} icon="fas fa-first-aid" prefix="R$" />
              <InputGroup label="Rel. Touro:Vaca" value={data.relacaoTouroVaca} onChange={(v) => handleUpdateField('relacaoTouroVaca', v)} icon="fas fa-venus-mars" prefix="1:" />
              <InputGroup label="Taxa de Prenhez" value={data.taxaPrenhezMonta} onChange={(v) => handleUpdateField('taxaPrenhezMonta', v)} icon="fas fa-percentage" suffix="%" />
            </div>
          </section>
        </aside>

        <div className="lg:col-span-8 space-y-8">
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`p-8 rounded-2xl border-2 transition-all shadow-md ${results.melhorOpcao === 'IATF' ? 'bg-green-50 border-green-500 scale-[1.02]' : 'bg-white opacity-60'}`}>
              <div className="flex justify-between items-start mb-4">
                <span className="text-green-700 font-bold text-xs bg-green-100 px-3 py-1 rounded-full uppercase tracking-widest">Procedimento IATF</span>
              </div>
              <p className="text-slate-500 text-sm">Custo por Prenhez</p>
              <h3 className="text-4xl font-black text-slate-800">R$ {results.custoPorPrenhezIATF.toFixed(2)}</h3>
            </div>

            <div className={`p-8 rounded-2xl border-2 transition-all shadow-md ${results.melhorOpcao === 'MONTA_NATURAL' ? 'bg-amber-50 border-amber-500 scale-[1.02]' : 'bg-white opacity-60'}`}>
              <div className="flex justify-between items-start mb-4">
                <span className="text-amber-700 font-bold text-xs bg-amber-100 px-3 py-1 rounded-full uppercase tracking-widest">Monta Natural</span>
              </div>
              <p className="text-slate-500 text-sm">Custo por Prenhez</p>
              <h3 className="text-4xl font-black text-slate-800">R$ {results.custoPorPrenhezMonta.toFixed(2)}</h3>
            </div>
          </section>

          <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-8">Comparativo de Desembolso por Prenhez Confirmada (R$)</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip cursor={{ fill: '#f8fafc' }} />
                  <Bar dataKey="Custo" radius={[8, 8, 0, 0]} barSize={60}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className={`p-8 rounded-2xl border flex items-center gap-6 ${results.melhorOpcao === 'IATF' ? 'bg-green-700 text-white' : 'bg-amber-700 text-white'}`}>
            <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center text-4xl shrink-0">
              <i className="fas fa-chart-pie"></i>
            </div>
            <div>
              <h3 className="text-xl font-bold">Veredito de Eficiência Econômica e Custo-Benefício</h3>
              <p className="opacity-95 leading-relaxed mt-1 text-sm">
                {results.melhorOpcao === 'IATF' 
                  ? `Com base nos parâmetros operacionais fornecidos, a IATF apresenta-se como a estratégia mais eficiente, reduzindo o custo unitário por prenhez em R$ ${(results.custoPorPrenhezMonta - results.custoPorPrenhezIATF).toFixed(2)} quando comparada à Monta Natural.`
                  : `Sob a ótica do desembolso direto, a Monta Natural demonstra maior viabilidade financeira no cenário atual, apresentando uma economia de R$ ${(results.custoPorPrenhezIATF - results.custoPorPrenhezMonta).toFixed(2)} por bezerro produzido.`
                }
              </p>
            </div>
          </div>

          {analysis && (
            <div className="bg-white border border-blue-100 p-8 rounded-2xl shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <i className="fas fa-user-md text-blue-600 text-xl"></i>
                <h3 className="text-xl font-bold text-blue-900">Análise Técnica e Parecer Veterinário</h3>
              </div>
              <div className="space-y-4 text-slate-600 leading-relaxed">
                <p>{analysis.resumo}</p>
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                  <h4 className="font-bold text-blue-800 text-xs uppercase tracking-widest mb-2">Recomendação Estratégica</h4>
                  <p className="text-sm">{analysis.recomendacao}</p>
                </div>
              </div>
            </div>
          )}

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200">
              <h4 className="font-bold text-green-800 flex items-center gap-2 mb-4">
                <i className="fas fa-award"></i> Vantagens Técnicas IATF
              </h4>
              <ul className="space-y-3 text-sm text-slate-600">
                <li className="flex gap-2">
                  <i className="fas fa-dna text-green-500 mt-1"></i>
                  <span><strong>Progresso Genético:</strong> Acesso a linhagens superiores e touros provados.</span>
                </li>
                <li className="flex gap-2">
                  <i className="fas fa-clock text-green-500 mt-1"></i>
                  <span><strong>Ciclo Reprodutivo:</strong> Antecipação da concepção e concentração da safra.</span>
                </li>
                <li className="flex gap-2">
                  <i className="fas fa-shield-alt text-green-500 mt-1"></i>
                  <span><strong>Biosseguridade:</strong> Controle rigoroso contra patógenos de transmissão venérea.</span>
                </li>
                <li className="flex gap-2">
                  <i className="fas fa-box-open text-green-500 mt-1"></i>
                  <span><strong>Padronização:</strong> Lotes homogêneos que facilitam a comercialização e o manejo nutricional.</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-white p-6 rounded-2xl border border-slate-200">
              <h4 className="font-bold text-amber-800 flex items-center gap-2 mb-4">
                <i className="fas fa-handshake"></i> Benefícios Monta Natural
              </h4>
              <ul className="space-y-3 text-sm text-slate-600">
                <li className="flex gap-2">
                  <i className="fas fa-cogs text-amber-500 mt-1"></i>
                  <span><strong>Simplicidade de Manejo:</strong> Exige menor intervenção humana e infraestrutura laboratorial.</span>
                </li>
                <li className="flex gap-2">
                  <i className="fas fa-users-slash text-amber-500 mt-1"></i>
                  <span><strong>Mão de Obra:</strong> Reduz a necessidade de técnicos especializados em inseminação.</span>
                </li>
                <li className="flex gap-2">
                  <i className="fas fa-heart text-amber-500 mt-1"></i>
                  <span><strong>Bem-estar:</strong> Menor frequência de contenção das matrizes no curral.</span>
                </li>
                <li className="flex gap-2">
                  <i className="fas fa-wallet text-amber-500 mt-1"></i>
                  <span><strong>Previsibilidade de Custos:</strong> Investimento fixo diluído pela vida útil dos reprodutores.</span>
                </li>
              </ul>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default App;
