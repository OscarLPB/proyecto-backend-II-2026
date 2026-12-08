import React from 'react';
import {
  Home,
  ShoppingBag,
  ClipboardList,
  BarChart3,
  Shirt,
  Store,
  Receipt,
  ShieldCheck,
  Bot,
  X,
} from 'lucide-react';
import type { Role } from '../types';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  userRole: Role | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  userRole,
  mobileOpen,
  onCloseMobile,
}) => {
  const getMenuItems = () => {
    if (!userRole) {
      return [
        { id: 'inicio', label: 'Inicio', icon: Home },
        { id: 'tienda', label: 'Catálogo de Ropa', icon: ShoppingBag },
        { id: 'login', label: 'Iniciar Sesión', icon: ShieldCheck },
        { id: 'register', label: 'Registrarse', icon: ClipboardList },
      ];
    }

    if (userRole === 'CLIENTE') {
      return [
        { id: 'inicio', label: 'Inicio', icon: Home },
        { id: 'tienda', label: 'Catálogo de Ropa', icon: ShoppingBag },
        { id: 'mis-pedidos', label: 'Mis Pedidos', icon: ClipboardList },
      ];
    }

    if (userRole === 'VENDEDOR') {
      return [
        { id: 'pos', label: 'Punto de Venta (POS)', icon: Store },
        { id: 'pedidos', label: 'Pedidos Online', icon: ClipboardList },
        { id: 'prendas', label: 'Consulta de Stock', icon: Shirt },
        { id: 'ventas', label: 'Historial de Ventas', icon: Receipt },
        { id: 'asistente', label: 'Asistente KatuBot', icon: Bot },
      ];
    }

    // ADMIN
    return [
      { id: 'dashboard', label: 'Estadísticas', icon: BarChart3 },
      { id: 'prendas', label: 'Gestión de Prendas', icon: Shirt },
      { id: 'pos', label: 'Punto de Venta (POS)', icon: Store },
      { id: 'pedidos', label: 'Pedidos Online', icon: ClipboardList },
      { id: 'ventas', label: 'Historial de Ventas', icon: Receipt },
      { id: 'logs', label: 'Registro de Accesos', icon: ShieldCheck },
      { id: 'asistente', label: 'Asistente KatuBot', icon: Bot },
    ];
  };

  const menuItems = getMenuItems();

  const handleSelect = (id: string) => {
    onTabChange(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between px-3 py-2.5 border-b border-[#B89B72]/30 mb-3">
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#7A283A]">
            Navegación
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            className="md:hidden text-[#2B2627] hover:text-[#7A283A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-2.5 text-left px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#7A283A] text-white shadow-xs'
                    : 'text-[#2B2627] hover:bg-[#FAF7F5] hover:text-[#7A283A]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#B89B72]' : 'text-[#7A283A]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Pie discreto del sidebar */}
      <div className="mt-6 pt-4 border-t border-[#B89B72]/30 px-2 flex items-center gap-2.5">
        <img src="/assets/logo2.jpeg" alt="KatuStyle" className="w-8 h-8 rounded object-contain border border-[#B89B72]/40 bg-white p-0.5" />
        <div className="text-[10px] leading-tight text-[#2B2627]/70">
          <strong className="block text-[#4A1525]">Calle 7 y Jorge Carrasco</strong>
          <span>El Alto, La Paz</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Sidebar fijo en Desktop (solo cuando hay sesión iniciada) */}
      {userRole && (
        <aside className="hidden md:block w-60 shrink-0 bg-white border-r border-[#B89B72]/30 min-h-[calc(100vh-4rem)] p-3">
          {navContent}
        </aside>
      )}

      {/* Drawer móvil deslizable (disponible para visitantes y usuarios autenticados en celular) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-[#2B2627]/50" onClick={onCloseMobile} />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-white h-full p-4 shadow-xl border-r border-[#B89B72]/40">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
