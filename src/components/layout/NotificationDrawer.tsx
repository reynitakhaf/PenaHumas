import React from 'react';
import { Bell, ArrowRight } from 'lucide-react';
import { GRADIENTS, WOBBLY_RADIUS } from '../../config/tokens';
import { useApp } from '../../context/AppContext';
import { ResponsiveModal } from '../ui/ResponsiveModal';

interface NotificationDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  open,
  onClose,
}) => {
  const { notifications, setActivePage, setSelectedCampaignId } = useApp();

  const bgMap = {
    pink: GRADIENTS.pink,
    yellow: GRADIENTS.yellow,
    blue: GRADIENTS.blue,
    green: GRADIENTS.green,
  };

  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title={`Notifikasi (${notifications.length})`}
      subtitle="Ketuk item untuk langsung menuju halaman terkait"
    >
      {notifications.length === 0 ? (
        <div className="text-center py-8 space-y-2">
          <Bell className="w-10 h-10 mx-auto text-[#2d2d2d]/50" strokeWidth={2.5} />
          <p className="font-heading text-xl text-[#2d2d2d]">
            Semua tugas beres!
          </p>
          <p className="text-base text-[#2d2d2d]/70">
            Belum ada revisi tertunda, persetujuan menunggu, atau jadwal terlewat.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <button
              key={notif.id}
              type="button"
              onClick={() => {
                if (notif.campaignId) setSelectedCampaignId(notif.campaignId);
                setActivePage(notif.targetPage);
                onClose();
              }}
              className="w-full min-h-12 p-3.5 border-2 border-[#2d2d2d] text-left flex items-start justify-between gap-3 cursor-pointer sketch-btn-press"
              style={{
                borderRadius: WOBBLY_RADIUS.wobblySm,
                background: bgMap[notif.severity],
                boxShadow: '3px 3px 0px #2d2d2d',
              }}
            >
              <div className="space-y-0.5 min-w-0">
                <div className="font-heading text-base md:text-lg text-[#2d2d2d]">
                  {notif.title}
                </div>
                <p className="text-sm text-[#2d2d2d]/85">{notif.message}</p>
              </div>
              <ArrowRight className="w-5 h-5 shrink-0 mt-1 text-[#2d2d2d]" strokeWidth={2.5} />
            </button>
          ))}
        </div>
      )}
    </ResponsiveModal>
  );
};
