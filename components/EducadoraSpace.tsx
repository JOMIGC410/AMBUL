
import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  BrainCircuit, 
  GraduationCap, 
  TrendingUp, 
  FileText, 
  Loader2, 
  Star, 
  Sparkles, 
  Lightbulb, 
  MessageSquareQuote, 
  History, 
  PencilLine, 
  AlertTriangle,
  Compass,
  Layout,
  CheckSquare,
  ClipboardList,
  CheckCircle2,
  Target,
  UserCheck,
  Stethoscope,
  Sprout,
  Leaf,
  TreeDeciduous,
  Copy,
  Check,
  Zap,
  BookOpenCheck,
  Layers,
  Award,
  ClipboardPlus
} from 'lucide-react';
import { Crianca, RelatorioIA, NivelEvolucao } from '../types';
import { EVOLUCAO_MAP } from '../constants';

interface EducadoraSpaceProps {
  criancas: Crianca[];
  onUpdatePlano: (atividades: string) => void;
}

interface IdeiaAtividade {
  titulo: string;
  dominio: string;
  objetivos: string[];
  materiais: string[];
  passoAPasso: string[];
  adaptacaoNEE: string;
}

export const EducadoraSpace: React.FC<EducadoraSpaceProps> = ({ criancas, onUpdatePlano }) => {
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'REPORT' | 'IDEAS'>('REPORT');
  const [loading, setLoading] = useState(false);
  const [relatorio, setRelatorio] = useState<RelatorioIA | null>(null);
  const [ideias, setIdeias] = useState<IdeiaAtividade[] | null>(null);
  const [observacoes, setObservacoes] = useState<string>('');
  const [interesses, setInteresses] = useState<string>('');
  const [selectedDominios, setSelectedDominios] = useState<string[]>(["Expressão e Comunicação"]);
  const [selectedLevel, setSelectedLevel] = useState<NivelEvolucao>("DESENVOLVIMENTO");
  const [error, setError] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [addedToPlanIdx, setAddedToPlanIdx] = useState<number | null>(null);

  const selectedChild = criancas.find(c => c.id === selectedChildId);

  const dominiosOCEPE = [
    "Formação Pessoal e Social",
    "Expressão e Comunicação",
    "Conhecimento do Mundo"
  ];

  const levels: { id: NivelEvolucao; label: string; icon: React.ReactNode }[] = [
    { id: 'INICIO', label: 'Início', icon: <Sprout className="w-4 h-4" /> },
    { id: 'DESENVOLVIMENTO', label: 'Desenvolvimento', icon: <Leaf className="w-4 h-4" /> },
    { id: 'CONSOLIDADO', label: 'Consolidado', icon: <TreeDeciduous className="w-4 h-4" /> }
  ];

  const povoarDadosSimulados = () => {
    if (!selectedChild) return;
    const simulados = [
      `A ${selectedChild.nome} tem demonstrado grande curiosidade nas atividades de exploração sensorial.`,
      "Consegue agora identificar a maioria das cores primárias e começa a partilhar brinquedos com os colegas de forma voluntária.",
      "Ainda apresenta alguma dificuldade na transição entre o tempo de brincadeira livre e o momento da sesta.",
      "Demonstra autonomia crescente ao tentar calçar os sapatos sozinha e a usar o copo sem ajuda."
    ].join('\n');
    setObservacoes(simulados);
    setInteresses("Dinossauros, pintura com as mãos, blocos de construção de madeira.");
  };

  const formatarAtividadeParaTexto = (ideia: IdeiaAtividade) => {
    return `[${ideia.dominio}] ${ideia.titulo.toUpperCase()}\nObjetivos: ${ideia.objetivos.join(', ')}\nMateriais: ${ideia.materiais.join(', ')}\n\nPasso a Passo:\n${ideia.passoAPasso.map((p, i) => `${i+1}. ${p}`).join('\n')}\n\nAdaptação NEE: ${ideia.adaptacaoNEE}`;
  };

  const copiarAtividade = (ideia: IdeiaAtividade, idx: number) => {
    const texto = formatarAtividadeParaTexto(ideia);
    navigator.clipboard.writeText(texto);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const copiarParaPlano = (ideia: IdeiaAtividade, idx: number) => {
    const textoPlano = `Atividade Personalizada para ${selectedChild?.nome}:\n${formatarAtividadeParaTexto(ideia)}`;
    onUpdatePlano(textoPlano);
    setAddedToPlanIdx(idx);
    setTimeout(() => setAddedToPlanIdx(null), 3000);
  };

  const gerarIdeiasAtividades = async () => {
    if (!selectedChild) return;
    if (!interesses.trim()) {
      setError("Por favor, descreva os interesses ou focos da criança para inspirar a IA.");
      return;
    }

    setLoading(true);
    setIdeias(null);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Como educadora de infância especialista em Portugal (PT-PT), gera 3 propostas de atividades pedagógicas personalizadas.
      
      CONTEXTO DA CRIANÇA:
      Nome: ${selectedChild.nome}
      Interesses e Materiais/Objetos Favoritos: ${interesses}
      Perfil: ${selectedChild.necessidadesEspeciais ? 'Criança com NEE (' + selectedChild.nee + ')' : 'Desenvolvimento Típico'}
      Domínios OCEPE a focar: ${selectedDominios.join(', ')}
      Nível: ${selectedLevel} (Considera os estágios de desenvolvimento infantil adequados).

      REGRAS PEDAGÓGICAS CRÍTICAS:
      1. Linguagem em PT-PT (ex: 'jardim-de-infância', 'atividades', 'objetivos').
      2. Inclui obrigatoriamente uma adaptação para Necessidades Educativas Especiais (NEE), mesmo que a criança atual não as tenha, para flexibilidade do plano de sala.
      3. INTEGRAÇÃO DE RECURSOS: Se o campo 'Interesses' mencionar materiais, brinquedos ou objetos específicos (ex: plasticina, blocos, carrinhos), deves integrá-los obrigatoriamente como as ferramentas centrais das atividades sugeridas.
      
      RETORNA UM ARRAY JSON DE OBJETOS:
      {
        "titulo": "Nome lúdico e cativante",
        "dominio": "Domínio principal da OCEPE",
        "objetivos": ["Ações e competências concretas"],
        "materiais": ["Inclui os materiais mencionados nos interesses se presentes"],
        "passoAPasso": ["Instruções sequenciais e claras"],
        "adaptacaoNEE": "Estratégia específica de inclusão para esta atividade"
      }`;

      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 2500 },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                titulo: { type: Type.STRING },
                dominio: { type: Type.STRING },
                objetivos: { type: Type.ARRAY, items: { type: Type.STRING } },
                materiais: { type: Type.ARRAY, items: { type: Type.STRING } },
                passoAPasso: { type: Type.ARRAY, items: { type: Type.STRING } },
                adaptacaoNEE: { type: Type.STRING },
              },
              required: ["titulo", "dominio", "objetivos", "materiais", "passoAPasso", "adaptacaoNEE"]
            }
          }
        }
      });

      const data = JSON.parse(response.text || "[]");
      setIdeias(data);
    } catch (err: any) {
      console.error(err);
      setError("Erro ao gerar ideias de atividades. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const gerarRelatorioIA = async () => {
    if (!selectedChild) return;
    if (!observacoes.trim() || observacoes.trim().length < 20) {
      setError("Dados Insuficientes: Por favor, introduza pelo menos duas ou três frases detalhadas de observação.");
      return;
    }

    setLoading(true);
    setRelatorio(null);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Atua como um Coordenador Pedagógico Sénior em Portugal.
      Analisa detalhadamente as seguintes observações e gera um perfil evolutivo completo para a criança ${selectedChild.nome}.
      Utiliza o contexto das Orientações Curriculares para a Educação Pré-Escolar (OCEPE).
      
      OBSERVAÇÕES: "${observacoes}"
      
      REGRAS PARA O RELATÓRIO:
      1. analiseGeral: Deve ser um parágrafo fluido, narrativo e empático sobre o momento atual da criança.
      2. pontosFortes: Lista de competências já consolidadas.
      3. areasMelhoria: Aspetos que requerem maior atenção ou estimulação.
      4. sugestoesPedagogicas: Lista de 3 a 5 estratégias práticas para a educadora aplicar em sala.
      5. metodosSugeridos: Nome de uma metodologia ou abordagem (ex: Montessori, Reggio Emilia, Aprendizagem Ativa) que melhor se adeque ao perfil observado.
      
      RETORNA EM JSON:
      {
        "analiseGeral": "Texto narrativo",
        "pontosFortes": ["Lista"],
        "areasMelhoria": ["Lista"],
        "sugestoesPedagogicas": ["Lista"],
        "metodosSugeridos": "Nome do método ou abordagem"
      }`;

      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 2500 },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              analiseGeral: { type: Type.STRING },
              pontosFortes: { type: Type.ARRAY, items: { type: Type.STRING } },
              areasMelhoria: { type: Type.ARRAY, items: { type: Type.STRING } },
              sugestoesPedagogicas: { type: Type.ARRAY, items: { type: Type.STRING } },
              metodosSugeridos: { type: Type.STRING },
            },
            required: ["analiseGeral", "pontosFortes", "areasMelhoria", "sugestoesPedagogicas", "metodosSugeridos"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}") as RelatorioIA;
      setRelatorio(data);
    } catch (err: any) {
      console.error(err);
      setError(`Erro ao processar a análise detalhada pedagógica.`);
    } finally {
      setLoading(false);
    }
  };

  const toggleDominio = (dom: string) => {
    setSelectedDominios(prev => 
      prev.includes(dom) ? prev.filter(d => d !== dom) : [...prev, dom]
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-500">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-orange-600 rounded-3xl flex items-center justify-center text-white shadow-2xl rotate-2">
            <GraduationCap className="w-10 h-10" />
          </div>
          <div>
            <h2 className="text-4xl font-black text-slate-800 tracking-tighter">Espaço da Educadora</h2>
            <p className="text-orange-600 font-bold uppercase tracking-widest text-xs">Análise de Desenvolvimento & Planeamento IA</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1 space-y-4">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Exploradores Ativos</h3>
          <div className="flex flex-col gap-2">
            {criancas.length === 0 ? (
              <div className="p-6 bg-orange-50 rounded-2xl border-2 border-dashed border-orange-100 text-center">
                <p className="text-xs font-bold text-orange-300 uppercase">Sem alunos</p>
              </div>
            ) : (
              criancas.map(c => (
                <button
                  key={c.id}
                  onClick={() => { setSelectedChildId(c.id); setRelatorio(null); setIdeias(null); setObservacoes(''); setError(null); }}
                  className={`flex items-center gap-3 p-4 rounded-3xl transition-all border-2 text-left ${selectedChildId === c.id ? 'bg-orange-600 border-orange-200 text-white shadow-lg translate-x-2' : 'bg-white border-transparent hover:border-orange-100 text-slate-600'}`}
                >
                  <img src={c.avatar} className="w-10 h-10 rounded-xl bg-slate-50 object-cover" alt={c.nome} />
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-sm truncate uppercase tracking-tight">{c.nome.split(' ')[0]}</p>
                    <p className={`text-[9px] font-bold uppercase opacity-60 ${selectedChildId === c.id ? 'text-white' : 'text-slate-400'}`}>Sala {c.salaId}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>

        <div className="lg:col-span-3 space-y-8">
          {!selectedChildId ? (
            <div className="h-[60vh] flex flex-col items-center justify-center bg-white rounded-[3rem] border-4 border-dashed border-orange-100 text-center p-10">
              <div className="w-20 h-20 bg-orange-50 text-orange-400 rounded-full flex items-center justify-center mb-6">
                <BrainCircuit className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tighter">Mente da Educadora</h3>
              <p className="text-slate-400 max-w-sm mt-2 font-medium">Seleciona uma criança para aceder às ferramentas de análise evolutiva e planeamento criativo.</p>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex p-1.5 bg-white rounded-[2.5rem] shadow-xl border-4 border-orange-50 max-w-fit">
                <button 
                  onClick={() => setActiveSubTab('REPORT')}
                  className={`flex items-center gap-3 px-8 py-3 rounded-3xl font-black text-[10px] uppercase tracking-widest transition-all ${activeSubTab === 'REPORT' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
                >
                  <FileText className="w-4 h-4" /> Relatório Evolutivo
                </button>
                <button 
                  onClick={() => setActiveSubTab('IDEAS')}
                  className={`flex items-center gap-3 px-8 py-3 rounded-3xl font-black text-[10px] uppercase tracking-widest transition-all ${activeSubTab === 'IDEAS' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
                >
                  <Compass className="w-4 h-4" /> Atividades Criativas
                </button>
              </div>

              {activeSubTab === 'REPORT' ? (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <div className="bg-white rounded-[3rem] p-8 shadow-xl border-4 border-orange-50">
                    <div className="flex flex-col md:flex-row gap-8">
                      <div className="w-full md:w-1/3 space-y-6">
                        <div className="text-center">
                          <img src={selectedChild?.avatar} className="w-32 h-32 rounded-[2.5rem] shadow-2xl mx-auto mb-4 border-4 border-white rotate-2 bg-orange-50 object-cover" alt={selectedChild?.nome} />
                          <h3 className="text-2xl font-black text-slate-800 tracking-tight">{selectedChild?.nome}</h3>
                          <p className="text-orange-500 font-bold uppercase text-[10px] tracking-widest">Diagnóstico Evolutivo</p>
                        </div>
                      </div>

                      <div className="flex-1 space-y-6">
                        <div className="space-y-2">
                          <div className="flex justify-between items-center px-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                              <PencilLine className="w-3 h-3" /> Observações Pedagógicas
                            </label>
                            <button onClick={povoarDadosSimulados} className="text-[9px] font-black text-orange-600 hover:text-orange-700 uppercase underline decoration-2 underline-offset-4">Carregar Sugestões</button>
                          </div>
                          <textarea 
                            className="w-full bg-slate-50 border-4 border-transparent focus:border-orange-100 rounded-[2rem] p-6 outline-none font-bold text-slate-700 transition-all shadow-inner h-48 resize-none text-sm leading-relaxed"
                            placeholder="Descreve o que observaste no desenvolvimento... (Dica: inclui competências sociais, motoras e de linguagem)"
                            value={observacoes}
                            onChange={e => { setObservacoes(e.target.value); setError(null); }}
                          />
                        </div>

                        {error && (
                          <div className="p-5 bg-rose-50 border-2 border-rose-100 rounded-[2rem] flex items-start gap-4 text-rose-600 text-xs font-black">
                            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                            <p>{error}</p>
                          </div>
                        )}

                        <button
                          onClick={gerarRelatorioIA}
                          disabled={loading}
                          className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 text-white py-5 rounded-3xl font-black shadow-xl flex items-center justify-center gap-3 transition-all uppercase tracking-widest text-xs h-16"
                        >
                          {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
                          {loading ? 'CONSTRUINDO PERFIL DETALHADO...' : 'GERAR ANÁLISE EVOLUTIVA COMPLETA'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {relatorio && (
                    <div className="animate-in fade-in slide-in-from-top-8 duration-700 space-y-8 pb-20">
                      {/* Hero: Análise Narrativa */}
                      <section className="bg-orange-600 text-white p-12 rounded-[4rem] shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-10 opacity-10"><MessageSquareQuote className="w-32 h-32" /></div>
                        <h4 className="text-[10px] font-black uppercase tracking-[0.4em] mb-6 opacity-60">Retrato Pedagógico</h4>
                        <p className="text-xl md:text-2xl leading-relaxed font-medium italic relative z-10">"{relatorio.analiseGeral}"</p>
                      </section>

                      {/* Grade de Pontos Fortes e Melhoria */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="bg-white p-10 rounded-[3.5rem] shadow-xl border-4 border-emerald-50 space-y-6">
                          <h4 className="font-black text-emerald-600 uppercase tracking-widest text-xs flex items-center gap-2">
                             <CheckCircle2 className="w-5 h-5" /> Competências em Destaque
                          </h4>
                          <div className="space-y-4">
                            {relatorio.pontosFortes.map((p, i) => (
                              <div key={i} className="flex gap-4 items-start p-4 bg-emerald-50/30 rounded-2xl border-2 border-emerald-50">
                                <div className="w-2 h-2 rounded-full bg-emerald-400 mt-2 shrink-0" />
                                <p className="text-sm font-bold text-slate-700">{p}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="bg-white p-10 rounded-[3.5rem] shadow-xl border-4 border-orange-50 space-y-6">
                          <h4 className="font-black text-orange-600 uppercase tracking-widest text-xs flex items-center gap-2">
                             <Target className="w-5 h-5" /> Desafios & Áreas de Foco
                          </h4>
                          <div className="space-y-4">
                            {relatorio.areasMelhoria.map((p, i) => (
                              <div key={i} className="flex gap-4 items-start p-4 bg-orange-50/30 rounded-2xl border-2 border-orange-50">
                                <div className="w-2 h-2 rounded-full bg-orange-400 mt-2 shrink-0" />
                                <p className="text-sm font-bold text-slate-700">{p}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Painel de Sugestões e Metodologia */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                         <div className="lg:col-span-2 bg-indigo-600 text-white p-12 rounded-[4rem] shadow-2xl space-y-8">
                            <h4 className="font-black uppercase tracking-widest text-xs flex items-center gap-2 opacity-80">
                               <BookOpenCheck className="w-5 h-5" /> Estratégias Pedagógicas Sugeridas
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               {relatorio.sugestoesPedagogicas.map((sug, i) => (
                                  <div key={i} className="bg-white/10 backdrop-blur-sm p-6 rounded-[2rem] border border-white/20 flex gap-4 items-start">
                                     <div className="w-8 h-8 rounded-full bg-indigo-400 flex items-center justify-center shrink-0 font-black text-xs">{i+1}</div>
                                     <p className="text-sm font-bold leading-relaxed">{sug}</p>
                                  </div>
                               ))}
                            </div>
                         </div>

                         <div className="bg-white p-10 rounded-[4rem] shadow-xl border-4 border-indigo-50 flex flex-col items-center justify-center text-center space-y-6">
                            <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-[2rem] flex items-center justify-center shadow-lg rotate-3">
                               <Award className="w-10 h-10" />
                            </div>
                            <div>
                               <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Abordagem Recomendada</h4>
                               <p className="text-2xl font-black text-indigo-700 tracking-tighter">{relatorio.metodosSugeridos}</p>
                            </div>
                            <p className="text-xs font-bold text-slate-400 italic px-4">Metodologia sugerida pela IA baseada nos padrões de aprendizagem observados.</p>
                         </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* SECTION: ATIVIDADES CRIATIVAS - Otimizado para NEE e Pensamento profundo */
                <div className="space-y-8 animate-in fade-in duration-500">
                  <div className="bg-white rounded-[3rem] p-10 shadow-xl border-4 border-indigo-50 space-y-8">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center">
                          <Lightbulb className="w-6 h-6" />
                       </div>
                       <h3 className="text-2xl font-black text-slate-800 tracking-tighter">Planeador de Atividades Criativas</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                       <div className="space-y-6">
                          <div className="space-y-3">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Domínios OCEPE a Explorar</label>
                             <div className="flex flex-col gap-2">
                                {dominiosOCEPE.map(dom => (
                                   <button 
                                      key={dom}
                                      onClick={() => toggleDominio(dom)}
                                      className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all font-black text-[10px] uppercase tracking-widest ${selectedDominios.includes(dom) ? 'bg-indigo-600 border-indigo-200 text-white shadow-md' : 'bg-slate-50 border-transparent text-slate-400 hover:bg-slate-100'}`}
                                   >
                                      {selectedDominios.includes(dom) ? <CheckSquare className="w-4 h-4" /> : <Layout className="w-4 h-4 opacity-30" />}
                                      {dom}
                                   </button>
                                ))}
                             </div>
                          </div>

                          <div className="space-y-3">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Nível de Desenvolvimento</label>
                             <div className="grid grid-cols-3 gap-2">
                                {levels.map(level => (
                                   <button 
                                      key={level.id}
                                      onClick={() => setSelectedLevel(level.id)}
                                      className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all font-black text-[9px] uppercase tracking-tight ${selectedLevel === level.id ? 'bg-indigo-100 border-indigo-300 text-indigo-700 shadow-sm' : 'bg-slate-50 border-transparent text-slate-400 hover:bg-slate-100'}`}
                                   >
                                      {level.icon}
                                      {level.label}
                                   </button>
                                ))}
                             </div>
                          </div>
                       </div>

                       <div className="space-y-6">
                          <div className="space-y-3">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Interesses & Materiais Preferidos</label>
                             <textarea 
                                className="w-full bg-slate-50 border-4 border-transparent focus:border-indigo-100 rounded-[2rem] p-6 outline-none font-bold text-slate-700 transition-all shadow-inner h-40 resize-none text-sm leading-relaxed"
                                placeholder="O que motiva a criança neste momento? Menciona materiais ou brinquedos específicos para resultados melhores."
                                value={interesses}
                                onChange={e => setInteresses(e.target.value)}
                             />
                          </div>
                          
                          <button
                            onClick={gerarIdeiasAtividades}
                            disabled={loading}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white py-5 rounded-3xl font-black shadow-xl flex items-center justify-center gap-3 transition-all uppercase tracking-widest text-xs h-16"
                          >
                            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
                            {loading ? 'DESENHANDO ATIVIDADES...' : 'DESCOBRIR 3 IDEIAS MÁGICAS'}
                          </button>
                       </div>
                    </div>
                  </div>

                  {ideias && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in slide-in-from-bottom-8 duration-700">
                      {ideias.map((ideia, idx) => (
                        <div key={idx} className="bg-white rounded-[3.5rem] p-8 shadow-2xl border-4 border-indigo-50 space-y-6 flex flex-col hover:border-indigo-200 transition-all relative group">
                           <div className="flex-1 space-y-6">
                              <div className="flex justify-between items-start">
                                 <span className="bg-indigo-50 text-indigo-600 text-[8px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest border border-indigo-100">{ideia.dominio}</span>
                                 <div className="flex gap-2">
                                    <button 
                                      onClick={() => copiarParaPlano(ideia, idx)}
                                      className={`p-2 rounded-xl transition-all ${addedToPlanIdx === idx ? 'bg-emerald-100 text-emerald-600' : 'text-slate-300 hover:text-indigo-600 hover:bg-indigo-50'}`}
                                      title="Copiar para Plano do Dia"
                                    >
                                       {addedToPlanIdx === idx ? <Check className="w-5 h-5" /> : <ClipboardPlus className="w-5 h-5" />}
                                    </button>
                                    <button 
                                      onClick={() => copiarAtividade(ideia, idx)}
                                      className={`p-2 rounded-xl transition-all ${copiedIdx === idx ? 'bg-emerald-100 text-emerald-600' : 'text-slate-300 hover:text-indigo-600 hover:bg-indigo-50'}`}
                                      title="Copiar para Área de Transferência"
                                    >
                                        {copiedIdx === idx ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                                    </button>
                                 </div>
                              </div>
                              
                              <h4 className="text-2xl font-black text-slate-800 leading-tight tracking-tighter">{ideia.titulo}</h4>
                              
                              <div className="space-y-4">
                                 <div className="space-y-2">
                                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-2">
                                       <Target className="w-3 h-3" /> Objetivos Pedagógicos
                                    </p>
                                    <ul className="space-y-1.5">
                                       {ideia.objetivos.map((o, i) => (
                                          <li key={i} className="text-xs font-bold text-slate-600 flex gap-2">
                                             <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                                             {o}
                                          </li>
                                       ))}
                                    </ul>
                                 </div>

                                 <div className="space-y-2">
                                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-2">
                                       <Box className="w-3 h-3" /> Materiais
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                       {ideia.materiais.map((mat, i) => (
                                          <span key={i} className="bg-slate-50 text-slate-500 px-2.5 py-1 rounded-lg text-[10px] font-black border border-slate-100">
                                             {mat}
                                          </span>
                                       ))}
                                    </div>
                                 </div>

                                 <div className="space-y-2">
                                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-2">
                                       <ClipboardList className="w-3 h-3" /> Passo a Passo
                                    </p>
                                    <div className="space-y-3">
                                       {ideia.passoAPasso.map((p, i) => (
                                          <div key={i} className="flex gap-3 items-start">
                                             <span className="text-[10px] font-black text-indigo-500 bg-indigo-50 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border border-indigo-100">{i+1}</span>
                                             <p className="text-xs font-medium text-slate-500 leading-snug">{p}</p>
                                          </div>
                                       ))}
                                    </div>
                                 </div>
                              </div>
                           </div>
                           
                           {/* Destaque Obrigatório para NEE */}
                           <div className="pt-6 border-t-2 border-slate-50">
                              <p className="text-[9px] font-black text-orange-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                                 <AlertTriangle className="w-4 h-4" /> Inclusividade & NEE
                              </p>
                              <div className="bg-orange-50 p-4 rounded-3xl border border-orange-100">
                                 <p className="text-[11px] font-bold text-orange-700 italic leading-relaxed">
                                    "{ideia.adaptacaoNEE}"
                                 </p>
                              </div>
                           </div>

                           <button 
                            onClick={() => copiarParaPlano(ideia, idx)}
                            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-50 flex items-center justify-center gap-2"
                           >
                              <ClipboardPlus className="w-4 h-4" /> Copiar para Plano
                           </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Ícone auxiliar de Materiais (não importado do Lucide no arquivo original)
const Box = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V7M4 7l8-4 8 4M4 7l8 4 8-4m-8 4v10" />
  </svg>
);
