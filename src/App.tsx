import React, { useState } from 'react';
import { X } from 'lucide-react';
import { GRADIENTS, HARD_SHADOWS, WOBBLY_RADIUS } from './config/tokens';
import { AppProvider, useApp } from './context/AppContext';
import { useBreakpoint } from './hooks/useBreakpoint';
import { BottomTabBar } from './components/layout/BottomTabBar';
import { NotificationDrawer } from './components/layout/NotificationDrawer';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { NewCampaignModal } from './components/workflow/NewCampaignModal';
import { ArchivePage } from './pages/ArchivePage';
import { ApprovalsPage } from './pages/ApprovalsPage';
import { CalendarPage } from './pages/CalendarPage';
import { CampaignsPage } from './pages/CampaignsPage';
import { DashboardPage } from './pages/DashboardPage';
import { EvaluationReportPage } from './pages/EvaluationReportPage';
import { PerformancePage } from './pages/PerformancePage';
import { SettingsPage } from './pages/SettingsPage';

const MainShell: React.FC = () => {
  const { activePage, setActivePage, toasts, dismissToast } = useApp();
  const { isMobile, isDesktop } = useBreakpoint();
  const [notifOpen, setNotifOpen] = useState(false);
  const [newCampaignOpen, setNewCampaignOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <DashboardPage onNewCampaign={() => setNewCampaignOpen(true)} />
        );
      case 'campaigns':
        return (
          <CampaignsPage onNewCampaign={() => setNewCampaignOpen(true)} />
        );
      case 'calendar':
        return <CalendarPage />;
      case 'approvals':
        return <ApprovalsPage />;
      case 'performance':
        return <PerformancePage />;
      case 'evaluation':
        return <EvaluationReportPage />;
      case 'archive':
        return <ArchivePage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return (
          <DashboardPage onNewCampaign={() => setNewCampaignOpen(true)} />
        );
    }
  };

  const toastBgMap = {
    pink: GRADIENTS.pink,
    green: GRADIENTS.green,
    blue: GRADIENTS.blue,
    yellow: GRADIENTS.yellow,
  };

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row w-full">
      {/* Desktop Sidebar & Tablet Rail */}
      <Sidebar onNewCampaign={() => setNewCampaignOpen(true)} />

      {/* Main Viewport Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onOpenNotifications={() => setNotifOpen(true)} />

        <main
          className={`flex-1 w-full mx-auto ${
            isMobile
              ? 'px-4 py-6 pb-24'
              : 'px-6 py-8 lg:py-10 max-w-6xl xl:max-w-7xl'
          }`}
        >
          {/* Desktop Sketchbook Paper Frame (omitted on mobile to maximize width) */}
          <div
            className={
              isDesktop
                ? 'bg-[#FFFEF3]/85 border-[3px] border-[#2d2d2d] p-6 xl:p-8 print-container'
                : 'print-container'
            }
            style={
              isDesktop
                ? {
                    borderRadius: WOBBLY_RADIUS.wobblyMd,
                    boxShadow: HARD_SHADOWS.strong,
                  }
                : undefined
            }
          >
            {renderPage()}
          </div>

          {/* Quiet Sketch Footer */}
          <footer className="mt-8 pt-4 border-t-2 border-dashed border-[#2d2d2d]/30 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-[#2d2d2d]/75 no-print">
            <span>PenaHumas · Buku Catatan Penjadwalan Konten Kehumasan</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setActivePage('campaigns')}
                className="sketch-footer-link cursor-pointer"
              >
                Alur Kampanye
              </button>
              <button
                type="button"
                onClick={() => setActivePage('calendar')}
                className="sketch-footer-link cursor-pointer"
              >
                Kalender
              </button>
              <button
                type="button"
                onClick={() => setActivePage('settings')}
                className="sketch-footer-link cursor-pointer"
              >
                Pengaturan
              </button>
            </div>
          </footer>
        </main>
      </div>

      {/* Mobile Fixed Bottom Tab Bar */}
      <BottomTabBar onNewCampaign={() => setNewCampaignOpen(true)} />

      {/* Notifications Drawer / Modal */}
      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />

      {/* New Campaign Modal */}
      <NewCampaignModal
        open={newCampaignOpen}
        onClose={() => setNewCampaignOpen(false)}
      />

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] sm:w-auto no-print"
          role="status"
          aria-live="polite"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className="border-2 border-[#2d2d2d] px-4 py-2.5 flex items-center justify-between gap-3 text-base font-bold text-[#2d2d2d]"
              style={{
                borderRadius: WOBBLY_RADIUS.wobblySm,
                background: toastBgMap[t.tone],
                boxShadow: HARD_SHADOWS.standard,
              }}
            >
              <span>{t.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Tutup notifikasi"
                className="p-1 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={2.5} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}
