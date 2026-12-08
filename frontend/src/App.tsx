import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { HomeView } from './components/HomeView';
import { DashboardView } from './components/DashboardView';
import { ProductsView } from './components/ProductsView';
import { POSView } from './components/POSView';
import { SalesHistoryView } from './components/SalesHistoryView';
import { AuditLogsView } from './components/AuditLogsView';
import { AIAssistantView } from './components/AIAssistantView';
import { ClientStoreView } from './components/ClientStoreView';
import { OrdersManagementView } from './components/OrdersManagementView';
import { AuthView } from './components/AuthView';
import { dataService } from './services/dataService';
import type { User } from './types';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(dataService.getSessionUser());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentView, setCurrentView] = useState<string>(
    currentUser
      ? currentUser.role === 'CLIENTE'
        ? 'inicio'
        : currentUser.role === 'VENDEDOR'
        ? 'pos'
        : 'dashboard'
      : 'inicio',
  );

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setMobileMenuOpen(false);

    if (user.role === 'CLIENTE') {
      setCurrentView('tienda');
    } else if (user.role === 'VENDEDOR') {
      setCurrentView('pos');
    } else {
      setCurrentView('dashboard');
    }
  };

  const handleLogout = async () => {
    await dataService.logout(currentUser);
    setCurrentUser(null);
    setMobileMenuOpen(false);
    setCurrentView('inicio');
  };

  const handleNavigate = (view: string) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F5] text-[#2B2627] flex flex-col font-sans w-full">
      <Navbar
        currentUser={currentUser}
        activeTab={currentView}
        onNavigate={handleNavigate}
        onLogout={() => void handleLogout()}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <div className="flex-1 flex w-full">
        {currentView === 'login' || currentView === 'register' ? (
          <>
            <Sidebar
              activeTab={currentView}
              onTabChange={handleNavigate}
              userRole={currentUser ? currentUser.role : null}
              mobileOpen={mobileMenuOpen}
              onCloseMobile={() => setMobileMenuOpen(false)}
            />
            <main className="flex-1 p-4 sm:p-8 flex items-center justify-center bg-[#FAF7F5]">
              <AuthView
                initialMode={currentView === 'register' ? 'register' : 'login'}
                onLoginSuccess={handleLoginSuccess}
                onCancel={() => setCurrentView('inicio')}
              />
            </main>
          </>
        ) : (
          <>
            <Sidebar
              activeTab={currentView}
              onTabChange={handleNavigate}
              userRole={currentUser ? currentUser.role : null}
              mobileOpen={mobileMenuOpen}
              onCloseMobile={() => setMobileMenuOpen(false)}
            />

            <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 overflow-y-auto">
              {currentView === 'inicio' && (
                <HomeView
                  onGoToCatalog={() => setCurrentView('tienda')}
                  onGoToLogin={!currentUser ? () => setCurrentView('login') : undefined}
                />
              )}

              {currentView === 'tienda' && (
                <ClientStoreView
                  currentUser={currentUser}
                  onRequireLogin={() => setCurrentView('login')}
                />
              )}

              {currentView === 'mis-pedidos' && <OrdersManagementView currentUser={currentUser} />}

              {currentView === 'dashboard' && <DashboardView />}

              {currentView === 'prendas' && (
                <ProductsView userRole={currentUser ? currentUser.role : 'CLIENTE'} />
              )}

              {currentView === 'pos' && <POSView />}

              {currentView === 'pedidos' && <OrdersManagementView currentUser={currentUser} />}

              {currentView === 'ventas' && <SalesHistoryView />}

              {currentView === 'logs' && <AuditLogsView />}

              {currentView === 'asistente' && <AIAssistantView />}
            </main>
          </>
        )}
      </div>
    </div>
  );
};

export default App;
