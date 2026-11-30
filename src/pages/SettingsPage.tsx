import React, { useState } from 'react';
import { RotateCcw, ShieldCheck, UserCheck, Users } from 'lucide-react';
import { GRADIENTS, STATUS_META, WOBBLY_RADIUS } from '../config/tokens';
import { useApp } from '../context/AppContext';
import { useBreakpoint } from '../hooks/useBreakpoint';
import { ResponsiveModal } from '../components/ui/ResponsiveModal';
import { SketchBadge } from '../components/ui/SketchBadge';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';

export const SettingsPage: React.FC = () => {
  const { role, setRole, resetSeedData, campaigns, contents } = useApp();
  const { isMobile } = useBreakpoint();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="font-heading text-[#2d2d2d]"
          style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)' }}
        >
          Pengaturan & Panduan Peran
        </h1>
        <p className="text-base text-[#2d2d2d]/80">
          Atur peran simulasi pengguna, pelajari arti badge status, atau reset data contoh lokal.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Role switcher card */}
        <SketchCard tone="white" shadow="hard" tagLabel="Peran Pengguna Aktif">
          <div className="space-y-4">
            <p className="text-base text-[#2d2d2d]/85">
              PenaHumas menyediakan simulasi dua peran tanpa perlu login agar alur persetujuan Atasan dan penyusunan oleh Staf Humas dapat diuji langsung.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('staf')}
                className="min-h-16 p-3.5 border-2 border-[#2d2d2d] text-left flex items-start gap-3 cursor-pointer sketch-btn-press"
                style={{
                  borderRadius: WOBBLY_RADIUS.wobblySm,
                  background: role === 'staf' ? GRADIENTS.blue : '#FFFFFF',
                  boxShadow: role === 'staf' ? '3px 3px 0px #2d2d2d' : 'none',
                }}
              >
                <Users className="w-6 h-6 shrink-0 mt-0.5" strokeWidth={2.5} />
                <div>
                  <div className="font-heading text-lg">Staf Humas</div>
                  <div className="text-xs text-[#2d2d2d]/80">
                    Membuat kampanye, kalender, ajukan persetujuan, input performa, revisi & laporan.
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole('atasan')}
                className="min-h-16 p-3.5 border-2 border-[#2d2d2d] text-left flex items-start gap-3 cursor-pointer sketch-btn-press"
                style={{
                  borderRadius: WOBBLY_RADIUS.wobblySm,
                  background: role === 'atasan' ? GRADIENTS.yellow : '#FFFFFF',
                  boxShadow: role === 'atasan' ? '3px 3px 0px #2d2d2d' : 'none',
                }}
              >
                <UserCheck className="w-6 h-6 shrink-0 mt-0.5" strokeWidth={2.5} />
                <div>
                  <div className="font-heading text-lg">Atasan</div>
                  <div className="text-xs text-[#2d2d2d]/80">
                    Menyetujui atau menolak ajuan konten dengan catatan revisi wajib.
                  </div>
                </div>
              </button>
            </div>
          </div>
        </SketchCard>

        {/* Data & Reset Card */}
        <SketchCard tone="yellow" shadow="hard" tagLabel="Penyimpanan Lokal">
          <div className="space-y-4">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-6 h-6 shrink-0 text-[#2d2d2d]" strokeWidth={2.5} />
              <div className="space-y-1">
                <p className="text-base text-[#2d2d2d]">
                  Seluruh data tersimpan otomatis di peramban (<strong>localStorage</strong>). Saat ini tercatat{' '}
                  <strong className="tabular-nums">{campaigns.length} kampanye</strong> dan{' '}
                  <strong className="tabular-nums">{contents.length} konten</strong>.
                </p>
                <p className="text-sm text-[#2d2d2d]/75">
                  Ingin mengulang demo alur kerja dari awal? Gunakan tombol di bawah untuk mengembalikan data contoh awal.
                </p>
              </div>
            </div>

            <SketchButton
              variant="pink"
              fullWidth={isMobile}
              icon={<RotateCcw className="w-5 h-5" strokeWidth={2.5} />}
              onClick={() => setConfirmReset(true)}
            >
              Reset Data Contoh
            </SketchButton>
          </div>
        </SketchCard>
      </div>

      {/* Status Guide */}
      <SketchCard tone="white" shadow="soft" tagLabel="Kamus Warna Sticky Note Status">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.keys(STATUS_META).map((key) => {
            const status = key as keyof typeof STATUS_META;
            return (
              <div
                key={status}
                className="p-3 border-2 border-dashed border-[#2d2d2d]/30 bg-[#FFFEF3] flex flex-col items-start gap-1.5"
                style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
              >
                <SketchBadge status={status} />
                <p className="text-sm text-[#2d2d2d]/85">
                  {STATUS_META[status].description}
                </p>
              </div>
            );
          })}
        </div>
      </SketchCard>

      <ResponsiveModal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset Data Contoh?"
        subtitle="Semua perubahan yang kamu buat di perangkat ini akan diganti dengan data contoh bawaan."
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <SketchButton variant="white" onClick={() => setConfirmReset(false)}>
              Batal
            </SketchButton>
            <SketchButton
              variant="pink"
              onClick={() => {
                resetSeedData();
                setConfirmReset(false);
              }}
            >
              Ya, Reset Sekarang
            </SketchButton>
          </div>
        }
      >
        <p className="text-base text-[#2d2d2d]">
          Tindakan ini akan memulihkan 3 kampanye contoh beserta konten di seluruh tahapan (Draft, Menunggu Persetujuan, Revisi, Terjadwal, Dipantau, hingga Arsip Selesai).
        </p>
      </ResponsiveModal>
    </div>
  );
};
