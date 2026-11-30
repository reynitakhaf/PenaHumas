import React, { useState } from 'react';
import {
  Archive,
  BarChart3,
  CalendarDays,
  CheckSquare,
  ClipboardCheck,
  FileSpreadsheet,
  FolderKanban,
  Home,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  UserCheck,
  Users,
} from 'lucide-react';
import { GRADIENTS, WOBBLY_RADIUS } from '../../config/tokens';
import { useApp } from '../../context/AppContext';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { NavPage } from '../../types/penahumas';
import { SketchButton } from '../ui/SketchButton';

interface SidebarProps {
  onNewCampaign: () => void;
}

const MENU_ITEMS: {
  id: NavPage;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: 'dashboard', label: 'Beranda', shortLabel: 'Beranda', icon: Home },
  { id: 'campaigns', label: 'Kampanye', shortLabel: 'Kampanye', icon: FolderKanban },
  { id: 'calendar', label: 'Kalender Konten', shortLabel: 'Kalender', icon: CalendarDays },
  { id: 'approvals', label: 'Antrean Persetujuan', shortLabel: 'Setujui', icon: CheckSquare },
  { id: 'performance', label: 'Pantau Performa', shortLabel: 'Performa', icon: BarChart3 },
  { id: 'evaluation', label: 'Evaluasi & Laporan', shortLabel: 'Laporan', icon: FileSpreadsheet },
  { id: 'archive', label: 'Arsip Selesai', shortLabel: 'Arsip', icon: Archive },
  { id: 'settings', label: 'Pengaturan', shortLabel: 'Setelan', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ onNewCampaign }) => {
  const { activePage, setActivePage, role, setRole, contents } = useApp();
  const { isMobile, isTablet } = useBreakpoint();
  const [tabletExpanded, setTabletExpanded] = useState(false);

  if (isMobile) return null;

  const pendingApprovalsCount = contents.filter(
    (c) => c.status === 'Menunggu Persetujuan'
  ).length;
  const revisionCount = contents.filter(
    (c) =>
      c.status === 'Perlu Revisi Jadwal' || c.status === 'Perlu Revisi Konten'
  ).length;

  const isCollapsed = isTablet && !tabletExpanded;

  return (
    <>
      {isTablet && tabletExpanded && (
        <div
          className="fixed inset-0 z-30 bg-[#2d2d2d]/30 no-print"
          onClick={() => setTabletExpanded(false)}
        />
      )}

      <aside
        className={`no-print shrink-0 border-r-[3px] border-[#2d2d2d] bg-[#FFFEF3] flex flex-col justify-between transition-all duration-150 ${
          isTablet
            ? tabletExpanded
              ? 'fixed inset-y-0 left-0 z-40 w-[264px]'
              : 'sticky top-0 h-[100dvh] w-[92px]'
            : 'sticky top-0 h-[100dvh] w-[256px] xl:w-[272px]'
        }`}
        aria-label="Navigasi Utama"
      >
        <div className="p-3 lg:p-4 flex flex-col gap-4 overflow-y-auto sketch-scroll flex-1">
          {/* Brand + Tablet toggle */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActivePage('dashboard')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div
                className="w-11 h-11 border-[3px] border-[#2d2d2d] flex items-center justify-center shrink-0"
                style={{
                  borderRadius: WOBBLY_RADIUS.wobblyCircle,
                  background: GRADIENTS.pink,
                  boxShadow: '2px 2px 0px #2d2d2d',
                }}
              >
                <ClipboardCheck className="w-6 h-6 text-[#2d2d2d]" strokeWidth={2.5} />
              </div>
              {!isCollapsed && (
                <div>
                  <div className="font-heading text-2xl leading-none text-[#2d2d2d]">
                    PenaHumas
                  </div>
                  <div className="text-xs font-bold text-[#2d2d2d]/70">
                    Catatan Kehumasan
                  </div>
                </div>
              )}
            </button>

            {isTablet && (
              <button
                type="button"
                onClick={() => setTabletExpanded((v) => !v)}
                aria-label={
                  tabletExpanded ? 'Ciutkan bilah samping' : 'Buka bilah samping penuh'
                }
                className="min-h-11 min-w-11 flex items-center justify-center border-2 border-[#2d2d2d] bg-white cursor-pointer sketch-btn-press"
                style={{ borderRadius: WOBBLY_RADIUS.wobblyCircle }}
              >
                {tabletExpanded ? (
                  <PanelLeftClose className="w-5 h-5" strokeWidth={2.5} />
                ) : (
                  <PanelLeftOpen className="w-5 h-5" strokeWidth={2.5} />
                )}
              </button>
            )}
          </div>

          {/* Primary CTA: Kampanye Baru (Staf only, disabled info for Atasan) */}
          {!isCollapsed ? (
            <SketchButton
              variant="pink"
              fullWidth
              icon={<Plus className="w-5 h-5" strokeWidth={3} />}
              disabled={role !== 'staf'}
              title={
                role !== 'staf'
                  ? 'Hanya Staf Humas yang dapat membuat kampanye baru'
                  : 'Buat kampanye konten baru'
              }
              onClick={() => {
                onNewCampaign();
                if (isTablet) setTabletExpanded(false);
              }}
            >
              Kampanye Baru
            </SketchButton>
          ) : (
            <button
              type="button"
              disabled={role !== 'staf'}
              onClick={onNewCampaign}
              title={
                role !== 'staf'
                  ? 'Khusus Staf Humas'
                  : 'Kampanye Baru'
              }
              className={`min-h-12 w-full border-[3px] border-[#2d2d2d] flex items-center justify-center ${
                role !== 'staf'
                  ? 'opacity-50 cursor-not-allowed bg-[#E0E8FA]'
                  : 'cursor-pointer sketch-btn-press'
              }`}
              style={{
                borderRadius: WOBBLY_RADIUS.wobblyCircle,
                background: role === 'staf' ? GRADIENTS.pink : undefined,
                boxShadow: role === 'staf' ? '3px 3px 0px #2d2d2d' : 'none',
              }}
            >
              <Plus className="w-6 h-6 text-[#2d2d2d]" strokeWidth={3} />
            </button>
          )}

          {/* Navigation Menu */}
          <nav className="flex flex-col gap-1.5">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              const badgeNum =
                item.id === 'approvals'
                  ? pendingApprovalsCount
                  : item.id === 'campaigns'
                    ? revisionCount
                    : 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActivePage(item.id);
                    if (isTablet) setTabletExpanded(false);
                  }}
                  className={`min-h-12 px-3 py-2 flex items-center ${
                    isCollapsed ? 'flex-col justify-center gap-0.5' : 'justify-between gap-2'
                  } border-2 transition-transform duration-100 cursor-pointer sketch-btn-press ${
                    isActive
                      ? 'border-[#2d2d2d] font-bold'
                      : 'border-transparent hover:border-[#2d2d2d]/40'
                  }`}
                  style={{
                    borderRadius: WOBBLY_RADIUS.wobblySm,
                    background: isActive ? GRADIENTS.pink : 'transparent',
                    boxShadow: isActive ? '3px 3px 0px #2d2d2d' : 'none',
                  }}
                >
                  <div
                    className={`flex items-center ${
                      isCollapsed ? 'flex-col gap-0.5' : 'gap-2.5'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0 text-[#2d2d2d]" strokeWidth={2.5} />
                    <span
                      className={`${
                        isCollapsed
                          ? 'text-[11px] leading-tight text-center'
                          : 'text-base md:text-lg whitespace-nowrap'
                      } text-[#2d2d2d] ${isActive && !isCollapsed ? 'wavy-underline' : ''}`}
                    >
                      {isCollapsed ? item.shortLabel : item.label}
                    </span>
                  </div>

                  {!isCollapsed && badgeNum > 0 && (
                    <span
                      className="px-2 py-0.5 text-xs font-bold border border-[#2d2d2d] bg-[#FFE26F] text-[#2d2d2d] tabular-nums"
                      style={{ borderRadius: WOBBLY_RADIUS.wobblyCircle }}
                    >
                      {badgeNum}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Role Switcher at bottom */}
        <div className="p-3 lg:p-4 border-t-2 border-dashed border-[#2d2d2d]/40 bg-white/80">
          {isCollapsed ? (
            <button
              type="button"
              onClick={() => setRole(role === 'staf' ? 'atasan' : 'staf')}
              title={`Peran aktif: ${
                role === 'staf' ? 'Staf Humas' : 'Atasan'
              } (Ketuk untuk ganti)`}
              className="w-full min-h-12 border-2 border-[#2d2d2d] flex flex-col items-center justify-center p-1 cursor-pointer sketch-btn-press"
              style={{
                borderRadius: WOBBLY_RADIUS.wobblySm,
                background: role === 'staf' ? GRADIENTS.blue : GRADIENTS.yellow,
              }}
            >
              {role === 'staf' ? (
                <Users className="w-5 h-5" strokeWidth={2.5} />
              ) : (
                <UserCheck className="w-5 h-5" strokeWidth={2.5} />
              )}
              <span className="text-[10px] font-bold mt-0.5">
                {role === 'staf' ? 'Staf' : 'Atasan'}
              </span>
            </button>
          ) : (
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#2d2d2d]/70">
                Masuk sebagai:
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setRole('staf')}
                  className={`min-h-11 px-2 py-1.5 border-2 border-[#2d2d2d] text-sm font-bold cursor-pointer sketch-btn-press ${
                    role === 'staf' ? '' : 'bg-white opacity-75'
                  }`}
                  style={{
                    borderRadius: WOBBLY_RADIUS.wobblySm,
                    background: role === 'staf' ? GRADIENTS.blue : '#FFFFFF',
                    boxShadow: role === 'staf' ? '2px 2px 0px #2d2d2d' : 'none',
                  }}
                >
                  Staf Humas
                </button>
                <button
                  type="button"
                  onClick={() => setRole('atasan')}
                  className={`min-h-11 px-2 py-1.5 border-2 border-[#2d2d2d] text-sm font-bold cursor-pointer sketch-btn-press ${
                    role === 'atasan' ? '' : 'bg-white opacity-75'
                  }`}
                  style={{
                    borderRadius: WOBBLY_RADIUS.wobblySm,
                    background: role === 'atasan' ? GRADIENTS.yellow : '#FFFFFF',
                    boxShadow: role === 'atasan' ? '2px 2px 0px #2d2d2d' : 'none',
                  }}
                >
                  Atasan
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
