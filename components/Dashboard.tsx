
import React, { useState } from 'react';
import { 
  ClipboardList, 
  Eye, 
  Save, 
  Sparkles, 
  BookOpen, 
  Target, 
  MessageSquare, 
  Heart, 
  Rocket, 
  Star, 
  Plus,
  CheckCircle2,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Info
} from 'lucide-react';
import { PICTOGRAMA_MAP } from '../constants';
import { DiaPedagogico, Crianca, PictogramaTipo, EventoEscolar } from '../types';

interface DashboardProps {
  dia: DiaPedagogico;
  criancas: Crianca[];
  onSetClima: (clima: PictogramaTipo) => void;
  onSavePlano: (plano: any) => void;
  onDateChange: (date: string) => void;
  educadora: string;
  auxiliar: string;
}

// Mock de eventos escolares (Em uma app real, viriam do state/backend)
const EVENTOS_MOCK: EventoEscolar[] = [
  { data: '2025-03-28', titulo: 'Feriado: Sexta-feira Santa', tipo: 'FERIADO' },
  { data: '2025-04-25', titulo: 'Dia da Liberdade', tipo: 'FERIADO' },
  { data: '2025-03-20', titulo: 'Festa da Primavera', tipo: 'EVENTO' },
  { data: '2025-03-25', titulo: 'Reunião Geral de Pais', tipo: 'REUNIAO' }
];

export const Dashboard: React.FC<DashboardProps> = ({ dia, criancas, onSetClima, onSavePlano, onDateChange, educadora, auxiliar }) => {
  const dateObj = new Date(dia.dataISO);
  const dateStrPT = dateObj.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' });
  const [planoLocal, setPlanoLocal] = useState(dia.plano || {
    intencionalidade: '',
    areasConteudo: [],
    atividades: '',
    recursos: '',
    observacoesGerais: ''
  });

  // Atualizar o plano local quando o dia mudar via calendário
  React.useEffect(() => {
    setPlanoLocal(dia.plano || {
      intencionalidade: '',
      areasConteudo: [],
      atividades: '',
      recursos: '',
      observacoesGerais: ''
    });
  }, [dia.id, dia.plano]);

  const areasOCEPE = [
    "Formação Pessoal e Social",
    "Expressão e Comunicação",
    "Conhecimento do Mundo"
  ];

  const handleAreaToggle = (area: string) => {
    setPlanoLocal(prev => ({
      ...prev,
      areasConteudo: prev.areasConteudo.includes(area) 
        ? prev.areasConteudo.filter(a => a !== area)
        : [...prev.areasConteudo, area]
    }));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-700 pb-20">
      {/* Header Dinâmico */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="text-orange-600 uppercase font-black tracking-[0.2em] text-[10px] flex items-center gap-2">
            <CalendarIcon className="w-3 h-3" /> {dateStrPT}
          </p>
          <h2 className="text-5xl font-black text-slate-800 tracking-tighter">Bom trabalho, {educadora.split(' ')[0]}! 🍊</h2>
        </div>
        
        <div className="flex items-center gap-4 p-4 bg-white border-4 border-orange-100 rounded-[2.5rem] shadow-xl">
          <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg rotate-3">
            <Rocket className="w-7 h-7" />
          </div>
          <div className="pr-4">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Equipa de Sala</p>
            <p className="text-xs font-black text-slate-800">Edu: {educadora.split(' ')[0]} • Aux: {auxiliar.split(' ')[0]}</p>
          </div>
        </div>
      </header>

      {/* Clima de Grupo */}
      <section className="bg-white rounded-[3.5rem] p-10 shadow-2xl border-4 border-orange-50 relative overflow-hidden">
        <h3 className="text-sm font-black uppercase tracking-widest text-orange-500 mb-8 flex items-center gap-3">
          <Heart className="w-5 h-5 fill-current" /> Como se sente o grupo neste momento?
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-4">
          {(Object.keys(PICTOGRAMA_MAP) as Array<keyof typeof PICTOGRAMA_MAP>).map(key => (
            <button
              key={key}
              onClick={() => onSetClima(key)}
              className={`flex flex-col items-center gap-2 p-5 rounded-[2rem] transition-all duration-300 border-4 ${
                dia.climaGrupo === key 
                  ? `${PICTOGRAMA_MAP[key].bg} border-orange-400 scale-110 shadow-xl -rotate-2` 
                  : 'bg-white border-slate-50 text-slate-300 hover:border-orange-100 hover:scale-105'
              }`}
            >
              <div className={dia.climaGrupo === key ? PICTOGRAMA_MAP[key].color : 'text-slate-200'}>
                {PICTOGRAMA_MAP[key].icon}
              </div>
              <span className={`text-[9px] font-black uppercase tracking-tight ${dia.climaGrupo === key ? 'text-slate-700' : 'text-slate-400'}`}>
                {PICTOGRAMA_MAP[key].label}
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Bloco Central: Planos e Observações */}
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white p-10 rounded-[3.5rem] shadow-2xl border-4 border-indigo-50 space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5 text-indigo-200">
               <ClipboardList className="w-40 h-40" />
            </div>
            <div className="flex justify-between items-center relative z-10">
              <h3 className="text-2xl font-black text-slate-800 flex items-center gap-4">
                <Target className="w-8 h-8 text-indigo-500" /> Planificação do Dia
              </h3>
              <button 
                onClick={() => onSavePlano(planoLocal)}
                className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg hover:bg-indigo-700 transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Gravar Plano
              </button>
            </div>

            <div className="space-y-6 relative z-10">
              <div className="space-y-3">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Áreas de Conteúdo (OCEPE)</p>
                <div className="flex flex-wrap gap-2">
                  {areasOCEPE.map(area => (
                    <button
                      key={area}
                      onClick={() => handleAreaToggle(area)}
                      className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all border-2 ${planoLocal.areasConteudo.includes(area) ? 'bg-indigo-100 border-indigo-300 text-indigo-700' : 'bg-slate-50 border-slate-100 text-slate-400'}`}
                    >
                      {area}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <textarea 
                  className="w-full bg-slate-50 border-4 border-transparent focus:border-indigo-100 rounded-[2rem] p-6 outline-none font-bold text-slate-700 transition-all h-32 resize-none text-sm shadow-inner"
                  placeholder="Qual a intencionalidade educativa hoje? (Objetivos fundamentais)"
                  value={planoLocal.intencionalidade}
                  onChange={e => setPlanoLocal({...planoLocal, intencionalidade: e.target.value})}
                />
                <textarea 
                  className="w-full bg-slate-50 border-4 border-transparent focus:border-indigo-100 rounded-[2rem] p-6 outline-none font-bold text-slate-700 transition-all h-32 resize-none text-sm shadow-inner"
                  placeholder="Descrição das atividades e experiências de aprendizagem..."
                  value={planoLocal.atividades}
                  onChange={e => setPlanoLocal({...planoLocal, atividades: e.target.value})}
                />
              </div>
            </div>
          </section>

          <section className="bg-white p-10 rounded-[3.5rem] shadow-2xl border-4 border-emerald-50 space-y-8">
            <h3 className="text-2xl font-black text-slate-800 flex items-center gap-4">
              <Eye className="w-8 h-8 text-emerald-500" /> Diário de Observações
            </h3>
            <textarea 
              className="w-full bg-slate-50 border-4 border-transparent focus:border-emerald-100 rounded-[2rem] p-6 outline-none font-bold text-slate-700 transition-all h-40 resize-none text-sm shadow-inner"
              placeholder="Regista episódios significativos que observaste nas crianças. Estas notas alimentam a avaliação contínua..."
            />
            <div className="flex justify-end">
               <button className="text-emerald-600 font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:underline">
                  <Plus className="w-4 h-4" /> Adicionar foto da observação
               </button>
            </div>
          </section>
        </div>

        {/* Barra Lateral: Calendário e Alertas */}
        <aside className="space-y-8">
          {/* Mini Calendário */}
          <section className="bg-white p-6 rounded-[3rem] shadow-xl border-4 border-orange-50 space-y-6">
            <MiniCalendar 
              currentDate={dateObj} 
              onDateChange={onDateChange} 
              eventos={EVENTOS_MOCK} 
            />
          </section>

          <section className="bg-white p-8 rounded-[3rem] shadow-xl border-4 border-slate-50">
            <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-3">
              <BookOpen className="w-6 h-6 text-orange-500" /> Portefólios Rápidos
            </h3>
            <div className="space-y-4">
              {criancas.slice(0, 5).map(c => (
                <div key={c.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-orange-50 transition-all cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <img src={c.avatar} className="w-10 h-10 rounded-xl object-cover border-2 border-white shadow-md" alt={c.nome} />
                    <span className="font-black text-xs text-slate-700 uppercase tracking-tight">{c.nome.split(' ')[0]}</span>
                  </div>
                  <MessageSquare className="w-4 h-4 text-slate-300 group-hover:text-orange-500" />
                </div>
              ))}
            </div>
          </section>

          <section className="bg-rose-600 text-white p-8 rounded-[3rem] shadow-xl space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
               <Star className="w-20 h-20" />
            </div>
            <h3 className="text-lg font-black uppercase tracking-widest flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" /> Saúde
            </h3>
            <p className="text-xs font-bold text-rose-100 leading-relaxed">
              João Silva: Alergia severa a frutos secos.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
};

const MiniCalendar = ({ currentDate, onDateChange, eventos }: { currentDate: Date, onDateChange: (d: string) => void, eventos: EventoEscolar[] }) => {
  const [viewDate, setViewDate] = useState(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1));
  
  const daysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
  
  const monthName = viewDate.toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' });

  const days = [];
  // Espaços vazios antes do primeiro dia
  for (let i = 0; i < firstDayOfMonth; i++) days.push(null);
  // Dias do mês
  for (let i = 1; i <= daysInMonth(viewDate.getMonth(), viewDate.getFullYear()); i++) days.push(i);

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && viewDate.getMonth() === today.getMonth() && viewDate.getFullYear() === today.getFullYear();
  };

  const isSelected = (day: number) => {
    return day === currentDate.getDate() && viewDate.getMonth() === currentDate.getMonth() && viewDate.getFullYear() === currentDate.getFullYear();
  };

  const getEventForDay = (day: number) => {
    const dateStr = `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return eventos.find(e => e.data === dateStr);
  };

  return (
    <div className="space-y-4 select-none">
      <div className="flex items-center justify-between border-b-2 border-slate-50 pb-4 px-2">
        <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{monthName}</h4>
        <div className="flex gap-1">
          <button onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))} className="p-1 hover:bg-slate-50 rounded-lg text-slate-300 hover:text-orange-500 transition-all"><ChevronLeft className="w-4 h-4" /></button>
          <button onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))} className="p-1 hover:bg-slate-50 rounded-lg text-slate-300 hover:text-orange-500 transition-all"><ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>
      
      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => (
          <span key={d} className="text-[8px] font-black text-slate-300 uppercase">{d}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day, i) => {
          if (day === null) return <div key={`empty-${i}`} className="h-8" />;
          const event = getEventForDay(day);
          return (
            <button
              key={day}
              onClick={() => {
                const newDateStr = `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                onDateChange(newDateStr);
              }}
              className={`h-8 w-full rounded-xl text-[10px] font-black transition-all flex items-center justify-center relative group
                ${isSelected(day) ? 'bg-orange-500 text-white shadow-lg scale-110 z-10' : 'hover:bg-orange-50 text-slate-600'}
                ${isToday(day) && !isSelected(day) ? 'border-2 border-orange-200' : ''}
              `}
            >
              {day}
              {event && (
                <div className={`absolute -bottom-1 w-1 h-1 rounded-full ${event.tipo === 'FERIADO' ? 'bg-rose-400' : event.tipo === 'REUNIAO' ? 'bg-indigo-400' : 'bg-emerald-400'}`}></div>
              )}
              {event && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-32 bg-slate-800 text-white text-[8px] p-2 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-2xl">
                  <p className="font-black uppercase tracking-tighter mb-1 text-orange-400">{event.tipo}</p>
                  {event.titulo}
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="pt-4 border-t-2 border-slate-50">
        <div className="flex flex-col gap-2">
           <LegendItem color="bg-rose-400" label="Feriados Escolares" />
           <LegendItem color="bg-indigo-400" label="Reuniões de Pais" />
           <LegendItem color="bg-emerald-400" label="Eventos & Festas" />
        </div>
      </div>
    </div>
  );
};

const LegendItem = ({ color, label }: { color: string, label: string }) => (
  <div className="flex items-center gap-2">
    <div className={`w-2 h-2 rounded-full ${color}`}></div>
    <span className="text-[8px] font-black uppercase text-slate-400 tracking-tight">{label}</span>
  </div>
);
