import React from 'react';
import {
  Activity,
  LayoutDashboard,
  Layers,
  Coins,
  ClipboardList,
  AlertOctagon,
  Droplets,
  Factory,
  Building2,
  Package,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';

function NavItem({ icon, label, active, onClick, nested }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-sm font-medium ${
        active
          ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20'
          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
      } ${nested ? 'pl-10 text-xs' : ''}`}
    >
      <span className={active ? 'text-white' : 'text-slate-500'}>{icon}</span>
      {label}
    </button>
  );
}

function NavSection({ label, icon, children, isOpen, onToggle }) {
  return (
    <div className="mb-2">
      <button
        onClick={onToggle}
        className={`w-full flex items-center justify-between px-4 py-2 rounded-lg transition-colors group ${
          isOpen ? 'text-amber-500 bg-amber-500/5' : 'text-slate-500 hover:bg-slate-800/50'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className={`p-1.5 rounded-md ${isOpen ? 'bg-amber-500 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-white'}`}>
            {icon}
          </div>
          <span className="font-black text-[10px] tracking-widest uppercase">{label}</span>
        </div>
        {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>
      {isOpen && (
        <div className="mt-1 space-y-1 animate-in slide-in-from-top-1 duration-200">
          {children}
        </div>
      )}
    </div>
  );
}

export default function Sidebar({ activeTab, setActiveTab, openSections, setOpenSections, currentUser }) {
  const toggleSection = (key) => {
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-10 overflow-y-auto print:hidden">
      <div className="p-6 border-b border-slate-800 sticky top-0 bg-slate-900">
        <h1 className="text-xl font-black flex items-center gap-2 text-amber-500 tracking-tight">
          <Activity size={24} /> CVM<span className="text-white">SGI</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Gestión Minera Integral</p>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        <NavItem
          icon={<LayoutDashboard size={18} />}
          label="Dashboard General"
          active={activeTab === 'dashboard'}
          onClick={() => setActiveTab('dashboard')}
        />

        <NavSection
          label="Pequeña Minería"
          icon={<Layers size={16} />}
          isOpen={openSections.mineria}
          onToggle={() => toggleSection('mineria')}
        >
          <NavItem icon={<Coins size={14} />} label="Recepción de Oro" active={activeTab === 'oro'} onClick={() => setActiveTab('oro')} nested />
          <NavItem icon={<ClipboardList size={14} />} label="Fichas Caracterización" active={activeTab === 'fichas'} onClick={() => setActiveTab('fichas')} nested />
          <NavItem icon={<AlertOctagon size={14} />} label="Inspecciones SSST" active={activeTab === 'inspecciones'} onClick={() => setActiveTab('inspecciones')} nested />
          <NavItem icon={<Droplets size={14} />} label="Control Combustible" active={activeTab === 'combustible'} onClick={() => setActiveTab('combustible')} nested />
        </NavSection>

        <NavSection
          label="Plantas"
          icon={<Factory size={16} />}
          isOpen={openSections.plantas}
          onToggle={() => toggleSection('plantas')}
        >
          <NavItem icon={<Building2 size={14} />} label="Recepción Planta" active={activeTab === 'planta'} onClick={() => setActiveTab('planta')} nested />
          <NavItem icon={<Package size={14} />} label="Inventario Planta" active={activeTab === 'inventario'} onClick={() => setActiveTab('inventario')} nested />
        </NavSection>

        <NavSection
          label="Administración"
          icon={<ShieldCheck size={16} />}
          isOpen={openSections.admin}
          onToggle={() => toggleSection('admin')}
        >
          <NavItem icon={<Building2 size={14} />} label="Gestión de Datos" active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} nested />
          <NavItem icon={<ShieldCheck size={14} />} label="Auditoría DB" active={activeTab === 'auditoria'} onClick={() => setActiveTab('auditoria')} nested />
        </NavSection>
      </nav>
      <div className="p-4 border-t border-slate-800 text-xs text-slate-500 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-amber-500 font-bold">
          {currentUser.nombre_completo.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <p className="font-bold text-slate-300">{currentUser.nombre_completo}</p>
          <p>ID: {currentUser.id} - Rol: Admin</p>
        </div>
      </div>
    </aside>
  );
}
