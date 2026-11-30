import React from 'react';
import { Bell, ClipboardCheck, Search, UserCheck, Users } from 'lucide-react';
import { GRADIENTS, WOBBLY_RADIUS } from '../../config/tokens';
import { useApp } from '../../context/AppContext';
import { useBreakpoint } from '../../hooks/useBreakpoint';

interface TopBarProps {
  onOpenNotifications: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenNotifications }) => {
  const {
    role,
    setRole,
    notifications,
    searchQuery,
    setSearchQuery,
    setActivePage,
  } = useApp();
  const { isMobile } = useBreakpoint();

  if (isMobile) {
    /* Compact mobile header (<= 56px) respecting 15% mobile sticky cap */
    return (
      <header className="sticky top-0 z-30 h-14 px-3 bg-[#FFFEF3]/95 border-b-2 border-dashed border-[#2d2d2d] flex items-center justify-between gap-2 no-print">
        <button
          type="button"
          onClick={() => setActivePage('dashboard')}
          className="flex items-center gap-2 min-h-11 cursor-pointer shrink-0"
        >
          <div
            className="w-9 h-9 border-2 border-[#2d2d2d] flex items-center justify-center shrink-0"
            style={{
              borderRadius: WOBBLY_RADIUS.wobblyCircle,
              background: GRADIENTS.pink,
            }}
          >
            <ClipboardCheck className="w-5 h-5 text-[#2d2d2d]" strokeWidth={2.5} />
          </div>
          <span className="font-heading text-xl text-[#2d2d2d] whitespace-nowrap">
            PenaHumas
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setRole(role === 'staf' ? 'atasan' : 'staf')}
            className="min-h-11 px-3 border-2 border-[#2d2d2d] text-sm font-bold text-[#2d2d2d] flex items-center gap-1.5 cursor-pointer sketch-btn-press whitespace-nowrap"
            style={{
              borderRadius: WOBBLY_RADIUS.wobblyTag,
              background: role === 'staf' ? GRADIENTS.blue : GRADIENTS.yellow,
              boxShadow: '2px 2px 0px #2d2d2d',
            }}
            aria-label="Ganti peran pengguna"
          >
            {role === 'staf' ? (
              <Users className="w-4 h-4 shrink-0" strokeWidth={2.5} />
            ) : (
              <UserCheck className="w-4 h-4 shrink-0" strokeWidth={2.5} />
            )}
            <span>{role === 'staf' ? 'Staf' : 'Atasan'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Notifikasi (${notifications.length})`}
            className="relative min-h-11 min-w-11 border-2 border-[#2d2d2d] bg-white flex items-center justify-center cursor-pointer sketch-btn-press"
            style={{
              borderRadius: WOBBLY_RADIUS.wobblyCircle,
              boxShadow: '2px 2px 0px #2d2d2d',
            }}
          >
            <Bell className="w-5 h-5 text-[#2d2d2d]" strokeWidth={2.5} />
            {notifications.length > 0 && (
              <span
                className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 border-2 border-[#2d2d2d] bg-[#EF3D8B] text-white text-[11px] font-bold flex items-center justify-center tabular-nums"
                style={{ borderRadius: WOBBLY_RADIUS.wobblyCircle }}
              >
                {notifications.length}
              </span>
            )}
          </button>
        </div>
      </header>
    );
  }

  /* Tablet & Desktop Top Bar */
  return (
    <header className="sticky top-0 z-20 px-6 py-3 bg-[#FFFEF3]/95 border-b-2 border-dashed border-[#2d2d2d]/45 flex items-center justify-between gap-4 no-print">
      <div className="relative flex-1 max-w-md">
        <Search
          className="w-4 h-4 text-[#2d2d2d]/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          strokeWidth={2.5}
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari kampanye atau judul konten..."
          aria-label="Cari kampanye atau judul konten"
          className="w-full min-h-11 bg-white border-2 border-[#2d2d2d] pl-10 pr-4 py-1.5 text-base font-body text-[#2d2d2d] placeholder:text-[#2d2d2d]/40 focus:outline-none focus:border-[#61D0F0] focus:ring-4 focus:ring-[#61D0F0]/30"
          style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
        />
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label={`Buka notifikasi (${notifications.length})`}
          className="relative min-h-11 px-3.5 border-2 border-[#2d2d2d] bg-white flex items-center gap-2 cursor-pointer sketch-btn-press"
          style={{
            borderRadius: WOBBLY_RADIUS.wobblySm,
            boxShadow: '3px 3px 0px #2d2d2d',
          }}
        >
          <Bell className="w-5 h-5 text-[#2d2d2d]" strokeWidth={2.5} />
          <span className="text-base font-bold text-[#2d2d2d] whitespace-nowrap">
            Notifikasi
          </span>
          {notifications.length > 0 && (
            <span
              className="min-w-6 h-6 px-1.5 border-2 border-[#2d2d2d] text-xs font-bold flex items-center justify-center tabular-nums text-[#2d2d2d]"
              style={{
                borderRadius: WOBBLY_RADIUS.wobblyCircle,
                background: GRADIENTS.pink,
              }}
            >
              {notifications.length}
            </span>
          )}
        </button>

        <div
          className="min-h-11 px-3.5 border-2 border-[#2d2d2d] flex items-center gap-2 text-base font-bold text-[#2d2d2d] whitespace-nowrap"
          style={{
            borderRadius: WOBBLY_RADIUS.wobblyTag,
            background: role === 'staf' ? GRADIENTS.blue : GRADIENTS.yellow,
          }}
        >
          {role === 'staf' ? (
            <Users className="w-4 h-4 shrink-0" strokeWidth={2.5} />
          ) : (
            <UserCheck className="w-4 h-4 shrink-0" strokeWidth={2.5} />
          )}
          <span>{role === 'staf' ? 'Staf Humas' : 'Atasan Humas'}</span>
        </div>
      </div>
    </header>
  );
};
