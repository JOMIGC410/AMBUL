
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { CriancasModule } from './components/CriancasModule';
import { EducadoraSpace } from './components/EducadoraSpace';
import { SalasModule } from './components/SalasModule';
import { ContosModule } from './components/ContosModule';
import { JogosModule } from './components/JogosModule';
import { VozAssistant } from './components/VozAssistant';
import { ExploradorInteligente } from './components/ExploradorInteligente';
import { Login } from './components/Login';
import { SetupWizard } from './components/SetupWizard';
import { Crianca, Instituicao, Sala, UserRole, DiaPedagogico, PictogramaTipo } from './types';

const App: React.FC = () => {
  const [auth, setAuth] = useState<{ role: UserRole; user: string } | null>(null);
  const [instituicao, setInstituicao] = useState<Instituicao | null>(null);
  const [sala, setSala] = useState<Sala | null>(null);
  const [kids, setKids] = useState<Crianca[]>([]);
  const [activeTab, setActiveTab] = useState('hoje');
  
  // Estado para a data selecionada no Dashboard
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  
  const [currentDia, setCurrentDia] = useState<DiaPedagogico>({
    id: selectedDate,
    dataISO: new Date().toISOString(),
    climaGrupo: 'FELIZ',
    observacoes: ''
  });

  // Carregar dados iniciais
  useEffect(() => {
    const savedInst = localStorage.getItem('inst_data');
    const savedSala = localStorage.getItem('sala_data');
    const savedKids = localStorage.getItem('kids_data');
    
    if (savedInst) setInstituicao(JSON.parse(savedInst));
    if (savedSala) setSala(JSON.parse(savedSala));
    if (savedKids) setKids(JSON.parse(savedKids));
  }, []);

  // Carregar/Criar dia pedagógico quando a data mudar
  useEffect(() => {
    const savedDia = localStorage.getItem(`dia_${selectedDate}`);
    if (savedDia) {
      setCurrentDia(JSON.parse(savedDia));
    } else {
      // Criar novo dia com a data correta preservando a hora atual para o ISO se for hoje, ou meia noite se for outro dia
      const isToday = selectedDate === new Date().toISOString().split('T')[0];
      const newDateISO = isToday ? new Date().toISOString() : new Date(selectedDate).toISOString();
      
      setCurrentDia({
        id: selectedDate,
        dataISO: newDateISO,
        climaGrupo: 'FELIZ',
        observacoes: ''
      });
    }
  }, [selectedDate]);

  // Persistência automática
  useEffect(() => {
    if (instituicao) localStorage.setItem('inst_data', JSON.stringify(instituicao));
    if (sala) localStorage.setItem('sala_data', JSON.stringify(sala));
    if (kids) localStorage.setItem('kids_data', JSON.stringify(kids));
    if (currentDia) localStorage.setItem(`dia_${currentDia.id}`, JSON.stringify(currentDia));
  }, [instituicao, sala, kids, currentDia]);

  if (!auth) {
    return <Login onLogin={(role, user) => setAuth({ role, user })} />;
  }

  if (!instituicao || !sala) {
    return <SetupWizard 
      onComplete={(inst, s) => { setInstituicao(inst); setSala(s); }} 
    />;
  }

  const handleAddChild = (childData: any) => {
    const newChild: Crianca = {
      ...childData,
      id: Math.random().toString(36).substr(2, 9),
      ativo: true,
      observacoesPedagogicas: []
    };
    setKids(prev => [newChild, ...prev]);
  };

  const handleSetClima = (clima: PictogramaTipo) => {
    setCurrentDia(prev => ({ ...prev, climaGrupo: clima }));
  };

  const handleSavePlano = (plano: any) => {
    setCurrentDia(prev => ({ ...prev, plano }));
    alert("Plano de " + selectedDate + " guardado com sucesso!");
  };

  const handleUpdatePlanoAtividades = (novasAtividades: string) => {
    setCurrentDia(prev => {
      const planoExistente = prev.plano || {
        intencionalidade: '',
        areasConteudo: [],
        atividades: '',
        recursos: '',
        observacoesGerais: ''
      };

      return {
        ...prev,
        plano: {
          ...planoExistente,
          atividades: (planoExistente.atividades ? planoExistente.atividades + '\n\n' : '') + novasAtividades
        }
      };
    });
  };

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} role={auth.role} instituicao={instituicao}>
      {activeTab === 'hoje' && (
        <Dashboard 
          dia={currentDia} 
          criancas={kids} 
          onSetClima={handleSetClima} 
          onSavePlano={handleSavePlano}
          onDateChange={handleDateChange}
          educadora={sala.educadora}
          auxiliar={sala.auxiliar}
        />
      )}
      {activeTab === 'criancas' && (
        <CriancasModule 
          criancas={kids} 
          onAddChild={handleAddChild} 
          onDelete={(id) => setKids(prev => prev.filter(k => k.id !== id))}
        />
      )}
      {activeTab === 'contos' && <ContosModule />}
      {activeTab === 'jogos' && <JogosModule />}
      {activeTab === 'voz' && <VozAssistant />}
      {activeTab === 'explorar' && <ExploradorInteligente />}
      {activeTab === 'educadora' && <EducadoraSpace criancas={kids} onUpdatePlano={handleUpdatePlanoAtividades} />}
      {activeTab === 'salas' && auth.role === 'DIRECTORA' && <SalasModule instituicao={instituicao} sala={sala} />}
      {activeTab === 'config' && auth.role === 'DIRECTORA' && (
        <div className="p-10 bg-white rounded-[3rem] shadow-xl max-w-2xl mx-auto text-center space-y-6">
          <h2 className="text-3xl font-black mb-6">Configurações Laranjinhas</h2>
          <p className="text-slate-500 font-medium">Esta ação irá apagar permanentemente todos os dados da instituição, salas e alunos do browser.</p>
          <button 
            onClick={() => { localStorage.clear(); window.location.reload(); }}
            className="bg-rose-500 text-white px-12 py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl hover:bg-rose-600 transition-all hover:scale-105"
          >
            REINICIAR TODO O PORTAL
          </button>
        </div>
      )}
    </Layout>
  );
};

export default App;
