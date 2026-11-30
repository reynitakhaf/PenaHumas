import React, { useState } from 'react';
import {
  Archive,
  BarChart3,
  CalendarDays,
  CheckSquare,
  FileSpreadsheet,
  FolderKanban,
  Home,
  MoreHorizontal,
  Plus,
  Settings,
} from 'lucide-react';
import { GRADIENTS, WOBBLY_RADIUS } from '../../config/tokens';
import { useApp } from '../../context/AppContext';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { NavPage } from '../../types/penahumas';
import { ResponsiveModal } from '../ui/ResponsiveModal';
import { SketchButton } from '../ui/SketchButton';

interface BottomTabBarProps {
  onNewCampaign: () => void;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  onNewCampaign,
}) => {
  const { activePage, setActivePage, role } = useApp();
  const { isMobile } = useBreakpoint();
  const [moreOpen, setMoreOpen] = useState(false);

  if (!isMobile) return null;

  const fourthTab: {
    id: NavPage;
    label: string;
    icon: React.FC<{ className?: string; strokeWidth?: number }>;
  } =
    role === 'atasan'
      ? { id: 'approvals', label: 'Setujui', icon: CheckSquare }
      : { id: 'performance', label: 'Performa', icon: BarChart3 };

  const tabs: {
    id: NavPage | 'more';
    label: string;
    icon: React.FC<{ className?: string; strokeWidth?: number }>;
  }[] = [
    { id: 'dashboard', label: 'Beranda', icon: Home },
    { id: 'campaigns', label: 'Kampanye', icon: FolderKanban },
    { id: 'calendar', label: 'Kalender', icon: CalendarDays },
    fourthTab,
    { id: 'more', label: 'Lainnya', icon: MoreHorizontal },
  ];

  const isMoreActive =
    activePage === 'evaluation' ||
    activePage === 'archive' ||
    activePage === 'settings' ||
    (role === 'staf' && activePage === 'approvals') ||
    (role === 'atasan' && activePage === 'performance');

  return (
    <>
      <nav
        aria-label="Navigasi Bawah"
        className="fixed bottom-0 left-0 right-0 z-40 bg-[#FFFEF3] border-t-[3px] border-dashed border-[#2d2d2d] pb-safe no-print"
        style={{
          borderRadius: '18px 24px 0 0 / 6px 8px 0 0',
          boxShadow: '0px -3px 0px rgba(45,45,45,0.1)',
        }}
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active =
              tab.id === 'more' ? isMoreActive : activePage === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id === 'more') setMoreOpen(true);
                  else setActivePage(tab.id);
                }}
                className="min-h-12 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
              >
                <span
                  className="w-9 h-9 border-2 border-[#2d2d2d] flex items-center justify-center transition-transform duration-100"
                  style={{
                    borderRadius: WOBBLY_RADIUS.wobblyCircle,
                    background: active ? GRADIENTS.pink : '#FFFFFF',
                    boxShadow: active ? '2px 2px 0px #2d2d2d' : 'none',
                  }}
                >
                  <Icon className="w-4 h-4 text-[#2d2d2d]" strokeWidth={2.5} />
                </span>
                <span
                  className={`text-[11px] leading-none text-[#2d2d2d] ${
                    active ? 'font-bold wavy-underline' : ''
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bottom Sheet for "Lainnya" */}
      <ResponsiveModal
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="Menu Lainnya"
        subtitle="Akses cepat halaman lanjutan PenaHumas"
      >
        <div className="space-y-3">
          {role === 'staf' && (
            <SketchButton
              variant="pink"
              fullWidth
              icon={<Plus className="w-5 h-5" strokeWidth={3} />}
              onClick={() => {
                setMoreOpen(false);
                onNewCampaign();
              }}
            >
              Buat Kampanye Baru
            </SketchButton>
          )}

          <div className="grid grid-cols-1 gap-2.5">
            {[
              {
                id: 'approvals' as NavPage,
                label: 'Antrean Persetujuan Atasan',
                icon: CheckSquare,
              },
              {
                id: 'performance' as NavPage,
                label: 'Pantau Performa & Grafik KPI',
                icon: BarChart3,
              },
              {
                id: 'evaluation' as NavPage,
                label: 'Evaluasi & Laporan Cetak',
                icon: FileSpreadsheet,
              },
              {
                id: 'archive' as NavPage,
                label: 'Arsip Kampanye Selesai',
                icon: Archive,
              },
              {
                id: 'settings' as NavPage,
                label: 'Pengaturan & Reset Data Contoh',
                icon: Settings,
              },
            ].map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActivePage(item.id);
                    setMoreOpen(false);
                  }}
                  className="min-h-12 px-4 py-3 border-2 border-[#2d2d2d] flex items-center gap-3 text-left cursor-pointer sketch-btn-press"
                  style={{
                    borderRadius: WOBBLY_RADIUS.wobblySm,
                    background: active ? GRADIENTS.pink : '#FFFFFF',
                    boxShadow: '3px 3px 0px #2d2d2d',
                  }}
                >
                  <Icon className="w-5 h-5 shrink-0" strokeWidth={2.5} />
                  <span className="text-lg font-bold text-[#2d2d2d]">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </ResponsiveModal>
    </>
  );
};
