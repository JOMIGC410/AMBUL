
import React from 'react';
import { LayoutDashboard, Users, Sparkles, GraduationCap, School, Settings, LogOut, BookOpen, Gamepad2, Mic, Map } from 'lucide-react';
import { Instituicao, UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  role: UserRole;
  instituicao: Instituicao;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, role, instituicao }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#FFFBF5] md:flex-row font-medium">
      {/* Sidebar Desktop */}
      <nav className="hidden md:flex flex-col w-80 bg-white border-r-4 border-orange-100 p-10 space-y-6 shadow-2xl z-20">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-orange-500 rounded-2xl flex items-center justify-center text-white shadow-xl rotate-3">
            <GraduationCap className="w-8 h-8" />
          </div>
          <div>
            <h1 className="font-black text-xl text-slate-800 tracking-tighter leading-none truncate w-40">Laranjinhas</h1>
            <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Portal Pedagógico</span>
          </div>
        </div>

        <div className="flex flex-col gap-2 flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <NavItem active={activeTab === 'hoje'} onClick={() => setActiveTab('hoje')} icon={<LayoutDashboard />} label="Painel Diário" />
          <NavItem active={activeTab === 'criancas'} onClick={() => setActiveTab('criancas')} icon={<Users />} label="Laranjinhas" />
          
          <div className="pt-4 mt-2 border-t-2 border-slate-50 space-y-2">
             <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Criatividade</span>
             <NavItem active={activeTab === 'contos'} onClick={() => setActiveTab('contos')} icon={<BookOpen />} label="Contos & Fábulas" />
             <NavItem active={activeTab === 'jogos'} onClick={() => setActiveTab('jogos')} icon={<Gamepad2 />} label="Jogos & Dinâmicas" />
          </div>

          <div className="pt-4 mt-2 border-t-2 border-slate-50 space-y-2">
             <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Ferramentas IA</span>
             <NavItem active={activeTab === 'voz'} onClick={() => setActiveTab('voz')} icon={<Mic />} label="Assistente Voz" />
             <NavItem active={activeTab === 'explorar'} onClick={() => setActiveTab('explorar')} icon={<Map />} label="Explorador Maps" />
          </div>

          <div className="pt-4 mt-2 border-t-2 border-slate-50">
            <NavItem active={activeTab === 'educadora'} onClick={() => setActiveTab('educadora')} icon={<Sparkles />} label="Espaço Educadora" special />
          </div>

          {role === 'DIRECTORA' && (
            <div className="pt-4 mt-2 border-t-2 border-slate-50 space-y-2">
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Administração</span>
              <NavItem active={activeTab === 'salas'} onClick={() => setActiveTab('salas')} icon={<School />} label="Gestão de Salas" />
              <NavItem active={activeTab === 'config'} onClick={() => setActiveTab('config')} icon={<Settings />} label="Configuração" />
            </div>
          )}
        </div>

        <button 
          onClick={() => window.location.reload()}
          className="flex items-center gap-4 px-5 py-4 rounded-2xl text-rose-500 hover:bg-rose-50 transition-all font-black"
        >
          <LogOut className="w-5 h-5" /> <span>Sair</span>
        </button>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 md:p-10 pb-32 md:pb-10">
          {children}
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ active, icon, label, onClick, special }: { active: boolean, icon: any, label: string, onClick: () => void, special?: boolean }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-4 px-6 py-3 rounded-2xl transition-all duration-300 ${
      active 
        ? (special ? 'bg-indigo-600 text-white shadow-xl translate-x-2' : 'bg-orange-100 text-orange-700 shadow-xl translate-x-2') 
        : (special ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600')
    }`}
  >
    {React.cloneElement(icon, { className: `w-5 h-5 ${active ? 'scale-110' : ''}` })}
    <span className="font-black tracking-tight text-xs uppercase">{label}</span>
  </button>
);
