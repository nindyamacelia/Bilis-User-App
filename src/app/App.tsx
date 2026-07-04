import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { MapApp } from './components/MapApp';
import { RoutesView } from './components/RoutesView';
import { JadwalView } from './components/JadwalView';
import { NotifikasiView } from './components/NotifikasiView';
import { PengaturanView } from './components/PengaturanView';
import { useBusSimulation } from './hooks/useBusSimulation';
import type { AppView } from './components/Sidebar';
import type { Route } from './types';
import { DEFAULT_ROUTES } from './data/mockData';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { COLORS } from './constants';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('map');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [routes, setRoutes] = useState<Route[]>(() => {
    try {
      const CURRENT_VERSION = '4'; // bumped: route loop closed
      const savedVersion = localStorage.getItem('shuttle-routes-version');
      const saved = localStorage.getItem('shuttle-routes');

      const DEFAULT_IDS = ['route-default-a', 'route-bilis-uin', 'route-bilis-uin-v2'];

      // Always preserve user-created routes regardless of version
      const parsed: Route[] = saved ? JSON.parse(saved) : [];
      const userRoutes = parsed.filter(r => !DEFAULT_IDS.includes(r.id));

      // Check if user has set a custom default
      const customDefault = localStorage.getItem('shuttle-custom-default');
      const activeDefault = customDefault ? JSON.parse(customDefault) : DEFAULT_ROUTES[0];

      const result = [activeDefault, ...userRoutes.filter(r => r.id !== activeDefault.id)];

      localStorage.setItem('shuttle-routes', JSON.stringify(result));
      localStorage.setItem('shuttle-routes-version', CURRENT_VERSION);
      return result;
    } catch {
      return DEFAULT_ROUTES;
    }
  });

  const handleAddRoute = (r: Route) => {
    setRoutes(prev => {
      const next = [...prev, r];
      localStorage.setItem('shuttle-routes', JSON.stringify(next));
      return next;
    });
  };

  const handleSetDefault = (r: Route) => {
    localStorage.setItem('shuttle-custom-default', JSON.stringify(r));
    // Move it to first position
    setRoutes(prev => {
      const next = [r, ...prev.filter(x => x.id !== r.id)];
      localStorage.setItem('shuttle-routes', JSON.stringify(next));
      return next;
    });
  };

  const handleUpdateRoute = (updated: Route) => {
    setRoutes(prev => {
      const next = prev.map(r => r.id === updated.id ? updated : r);
      localStorage.setItem('shuttle-routes', JSON.stringify(next));
      return next;
    });
  };

  const handleDeleteRoute = (id: string) => {
    setRoutes(prev => {
      const next = prev.filter(r => r.id !== id);
      localStorage.setItem('shuttle-routes', JSON.stringify(next));
      return next;
    });
  };

  const [noBuses, setNoBuses] = useState(false);
  const [connectionError, setConnectionError] = useState(false);
  const [signalLostBusId, setSignalLostBusId] = useState<string | null>(null);
  const [showNotification, setShowNotification] = useState(false);

  const buses = useBusSimulation(routes, true, noBuses, signalLostBusId);

  const handleShowNotification = () => {
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 5000);
  };

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden', fontFamily: 'Inter, sans-serif' }}>

      {/* Sidebar with slide transition */}
      <div style={{
        width: sidebarOpen ? 220 : 0,
        flexShrink: 0,
        overflow: 'hidden',
        transition: 'width 0.28s cubic-bezier(0.4,0,0.2,1)',
      }}>
        <Sidebar activeView={activeView} onChangeView={setActiveView} />
      </div>

      {/* Toggle button */}
      <button
        onClick={() => setSidebarOpen(o => !o)}
        style={{
          position: 'absolute',
          top: '50%',
          left: sidebarOpen ? 220 : 0,
          transform: 'translateY(-50%)',
          zIndex: 100,
          width: 20,
          height: 48,
          border: 'none',
          borderRadius: sidebarOpen ? '0 8px 8px 0' : '0 8px 8px 0',
          background: COLORS.primary,
          color: 'white',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '2px 0 8px rgba(0,0,0,0.15)',
          transition: 'left 0.28s cubic-bezier(0.4,0,0.2,1)',
          padding: 0,
          flexShrink: 0,
        }}
        title={sidebarOpen ? 'Sembunyikan sidebar' : 'Tampilkan sidebar'}
      >
        {sidebarOpen
          ? <ChevronLeft size={13} color="white" />
          : <ChevronRight size={13} color="white" />
        }
      </button>

      {/* Main content */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden', minWidth: 0 }}>
        <div style={{ position: 'absolute', inset: 0, visibility: activeView === 'map' ? 'visible' : 'hidden', pointerEvents: activeView === 'map' ? 'auto' : 'none' }}>
          <MapApp
            routes={routes}
            noBuses={noBuses}
            connectionError={connectionError}
            showNotification={showNotification}
            signalLostBusId={signalLostBusId}
            onDismissNotification={() => setShowNotification(false)}
            onToggleNoBuses={() => setNoBuses(p => !p)}
            onToggleConnectionError={() => setConnectionError(p => !p)}
            onToggleSignalLost={() => setSignalLostBusId(prev => prev ? null : 'bus-001')}
            onShowNotification={handleShowNotification}
          />
        </div>

        {activeView === 'routes'     && <RoutesView buses={buses} routes={routes} onAddRoute={handleAddRoute} onUpdateRoute={handleUpdateRoute} onDeleteRoute={handleDeleteRoute} onSetDefault={handleSetDefault} />}
        {activeView === 'jadwal'     && <JadwalView />}
        {activeView === 'notifikasi' && <NotifikasiView />}
        {activeView === 'pengaturan' && <PengaturanView />}
      </div>
    </div>
  );
}
