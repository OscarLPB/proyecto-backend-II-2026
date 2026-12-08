import React from 'react';
import { Menu, X, LogOut } from 'lucide-react';
import type { User } from '../types';

interface NavbarProps {
  currentUser: User | null;
  activeTab?: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeTab,
  onNavigate,
  onLogout,
  mobileMenuOpen,
  onToggleMobileMenu,
}) => {
  return (
    <header className="w-full bg-white border-b border-[#B89B72]/40 text-[#2B2627] sticky top-0 z-30 shadow-xs">
      <div className="w-full px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
        {/* Izquierda: botón menú móvil + Logo real KatuStyle */}
        <div className="flex items-center gap-3 sm:gap-6">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Abrir menú"
            className="md:hidden p-2 rounded-lg border border-[#B89B72]/50 text-[#7A283A] hover:bg-[#FAF7F5] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div
            className="cursor-pointer flex items-center gap-2.5"
            onClick={() =>
              onNavigate(currentUser ? (currentUser.role === 'CLIENTE' ? 'inicio' : 'dashboard') : 'inicio')
            }
          >
            <img
              src="/assets/logo1.jpeg"
              alt="KatuStyle"
              className="h-10 sm:h-11 w-auto object-contain"
            />
          </div>

          {/* Enlaces de Navegación Pública / Cliente (Desktop) */}
          {(!currentUser || currentUser.role === 'CLIENTE') && (
            <nav className="hidden md:flex items-center gap-1 text-xs font-bold uppercase tracking-wide pl-4 border-l border-[#B89B72]/40">
              <button
                onClick={() => onNavigate('inicio')}
                className={`px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'inicio'
                    ? 'bg-[#7A283A] text-white'
                    : 'text-[#2B2627] hover:bg-[#FAF7F5] hover:text-[#7A283A]'
                }`}
              >
                Inicio
              </button>
              <button
                onClick={() => onNavigate('tienda')}
                className={`px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'tienda'
                    ? 'bg-[#7A283A] text-white'
                    : 'text-[#2B2627] hover:bg-[#FAF7F5] hover:text-[#7A283A]'
                }`}
              >
                Catálogo
              </button>
              {currentUser && (
                <button
                  onClick={() => onNavigate('mis-pedidos')}
                  className={`px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
                    activeTab === 'mis-pedidos'
                      ? 'bg-[#7A283A] text-white'
                      : 'text-[#2B2627] hover:bg-[#FAF7F5] hover:text-[#7A283A]'
                  }`}
                >
                  Mis Pedidos
                </button>
              )}
            </nav>
          )}
        </div>

        {/* Acciones de Usuario */}
        <div className="flex items-center gap-2 sm:gap-3">
          {currentUser ? (
            <div className="flex items-center gap-2 sm:gap-3 text-xs">
              <div className="text-right hidden sm:block">
                <span className="font-bold block text-[#2B2627]">{currentUser.nombre}</span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7A283A]">
                  {currentUser.role}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="py-2 px-3 rounded-lg border border-[#7A283A] text-[#7A283A] hover:bg-[#7A283A] hover:text-white text-xs font-bold uppercase transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cerrar Sesión</span>
                <span className="sm:hidden">Salir</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate('login')}
                className="py-2 px-3 sm:px-4 rounded-lg bg-[#7A283A] text-white hover:bg-[#4A1525] text-xs font-bold uppercase transition-colors cursor-pointer"
              >
                Iniciar Sesión
              </button>
              <button
                onClick={() => onNavigate('register')}
                className="py-2 px-3 sm:px-4 rounded-lg border border-[#B89B72] text-[#2B2627] hover:bg-[#FAF7F5] text-xs font-bold uppercase transition-colors cursor-pointer hidden sm:inline-block"
              >
                Registrarse
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
