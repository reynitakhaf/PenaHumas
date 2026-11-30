import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  History,
  Lock,
  XCircle,
} from 'lucide-react';
import { GRADIENTS, WOBBLY_RADIUS } from '../config/tokens';
import { useApp } from '../context/AppContext';
import { useBreakpoint } from '../hooks/useBreakpoint';
import { ContentItem } from '../types/penahumas';
import { EmptyState } from '../components/ui/EmptyState';
import { ResponsiveModal } from '../components/ui/ResponsiveModal';
import { SketchBadge } from '../components/ui/SketchBadge';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';
import { SketchTextarea } from '../components/ui/SketchInput';
import { formatIndonesianDate, isWithinGoldenHour } from '../utils/workflow';

export const ApprovalsPage: React.FC = () => {
  const {
    role,
    setRole,
    campaigns,
    contents,
    approveContent,
    rejectContentSchedule,
    submitForApproval,
    searchQuery,
  } = useApp();
  const { isMobile } = useBreakpoint();

  const [rejectTarget, setRejectTarget] = useState<ContentItem | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [rejectError, setRejectError] = useState('');

  const pendingQueue = useMemo(
    () =>
      contents.filter(
        (c) =>
          c.status === 'Menunggu Persetujuan' &&
          (!searchQuery.trim() ||
            c.title.toLowerCase().includes(searchQuery.toLowerCase()))
      ),
    [contents, searchQuery]
  );

  const draftItems = useMemo(
    () => contents.filter((c) => c.status === 'Draft'),
    [contents]
  );

  const recentReviewed = useMemo(
    () =>
      contents.filter(
        (c) =>
          c.status === 'Perlu Revisi Jadwal' ||
          c.status === 'Disetujui' ||
          c.status === 'Terjadwal'
      ),
    [contents]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1
            className="font-heading text-[#2d2d2d]"
            style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)' }}
          >
            Antrean Persetujuan Atasan
          </h1>
          <p className="text-base text-[#2d2d2d]/80">
            Langkah 5: Putuskan persetujuan jadwal & naskah konten sebelum masuk antrean terbit.
          </p>
        </div>
      </div>

      {/* Role Notice for Staf Humas */}
      {role !== 'atasan' && (
        <SketchCard tone="yellow" shadow="soft">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Lock className="w-5 h-5 text-[#2d2d2d] shrink-0 mt-0.5" strokeWidth={2.5} />
              <p className="text-base text-[#2d2d2d]">
                Kamu sedang masuk sebagai <strong>Staf Humas</strong>. Tombol Setujui / Tolak hanya aktif untuk peran <strong>Atasan</strong>.
              </p>
            </div>
            <SketchButton
              variant="blue"
              size="sm"
              onClick={() => setRole('atasan')}
            >
              Simulasikan Peran Atasan
            </SketchButton>
          </div>
        </SketchCard>
      )}

      {/* Pending Queue */}
      <section className="space-y-3">
        <h2 className="font-heading text-2xl text-[#2d2d2d]">
          Menunggu Keputusan ({pendingQueue.length})
        </h2>

        {pendingQueue.length === 0 ? (
          <EmptyState
            title="Antrean persetujuan bersih!"
            description="Belum ada konten baru yang menunggu persetujuan Atasan."
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {pendingQueue.map((item) => {
              const camp = campaigns.find((c) => c.id === item.campaignId);
              const goldenOk = isWithinGoldenHour(
                camp,
                item.platform,
                item.scheduledTime
              );

              return (
                <SketchCard
                  key={item.id}
                  tone="white"
                  decoration="tack-pink"
                  shadow="hard"
                  className="flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <SketchBadge status={item.status} />
                      <span className="text-xs font-bold text-[#2d2d2d]/75">
                        {camp?.name ?? 'Kampanye'}
                      </span>
                    </div>

                    <h3 className="font-heading text-xl md:text-2xl text-[#2d2d2d]">
                      {item.title}
                    </h3>
                    <p className="text-base text-[#2d2d2d]/90">{item.caption}</p>

                    <div className="flex flex-wrap items-center gap-3 text-sm font-bold text-[#2d2d2d] pt-1">
                      <span>{item.platform} ({item.type})</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-4 h-4" strokeWidth={2.5} />
                        {formatIndonesianDate(item.scheduledDate)} · {item.scheduledTime}
                      </span>
                    </div>

                    {!goldenOk && (
                      <div
                        className="p-2.5 border-2 border-[#2d2d2d] text-xs font-bold flex items-center gap-2"
                        style={{
                          background: GRADIENTS.yellow,
                          borderRadius: WOBBLY_RADIUS.wobblySm,
                        }}
                      >
                        <AlertTriangle className="w-4 h-4 text-[#EF3D8B] shrink-0" strokeWidth={2.5} />
                        <span>Catatan Sistem: Jam tayang berada di luar Jam Emas audiens.</span>
                      </div>
                    )}

                    {item.revisionHistory.length > 0 && (
                      <div className="text-xs font-bold text-[#2d2d2d]/75 flex items-center gap-1.5">
                        <History className="w-3.5 h-3.5" strokeWidth={2.5} />
                        Sudah direvisi {item.revisionHistory.length} putaran sebelumnya
                      </div>
                    )}
                  </div>

                  {/* Decision buttons */}
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t-2 border-dashed border-[#2d2d2d]/25">
                    <SketchButton
                      variant="green"
                      fullWidth={isMobile}
                      disabled={role !== 'atasan'}
                      title={
                        role !== 'atasan'
                          ? 'Hanya Atasan yang berhak menyetujui'
                          : undefined
                      }
                      icon={<CheckCircle2 className="w-5 h-5" strokeWidth={2.5} />}
                      onClick={() => approveContent(item.id)}
                      className="flex-1"
                    >
                      Setujui Konten
                    </SketchButton>
                    <SketchButton
                      variant="pink"
                      fullWidth={isMobile}
                      disabled={role !== 'atasan'}
                      title={
                        role !== 'atasan'
                          ? 'Hanya Atasan yang berhak menolak'
                          : undefined
                      }
                      icon={<XCircle className="w-5 h-5" strokeWidth={2.5} />}
                      onClick={() => {
                        setRejectTarget(item);
                        setRejectNote('');
                        setRejectError('');
                      }}
                      className="flex-1"
                    >
                      Tolak + Catatan
                    </SketchButton>
                  </div>
                </SketchCard>
              );
            })}
          </div>
        )}
      </section>

      {/* Drafts waiting to be submitted by Staf */}
      {role === 'staf' && draftItems.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-heading text-xl text-[#2d2d2d]">
            Draft Siap Diajukan ({draftItems.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {draftItems.map((item) => (
              <SketchCard key={item.id} tone="blue" shadow="soft">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-heading text-lg text-[#2d2d2d] truncate">
                      {item.title}
                    </div>
                    <div className="text-xs font-bold text-[#2d2d2d]/75">
                      {item.platform} · {formatIndonesianDate(item.scheduledDate)} {item.scheduledTime}
                    </div>
                  </div>
                  <SketchButton
                    variant="yellow"
                    size="sm"
                    onClick={() => submitForApproval(item.id)}
                  >
                    Ajukan
                  </SketchButton>
                </div>
              </SketchCard>
            ))}
          </div>
        </section>
      )}

      {/* Recent decisions */}
      {recentReviewed.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-heading text-xl text-[#2d2d2d]">
            Riwayat Keputusan Terbaru
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentReviewed.slice(0, 6).map((item) => (
              <SketchCard
                key={item.id}
                tone={item.status === 'Perlu Revisi Jadwal' ? 'pink' : 'white'}
                shadow="soft"
                className="space-y-1.5"
              >
                <SketchBadge status={item.status} />
                <h4 className="font-heading text-lg text-[#2d2d2d]">
                  {item.title}
                </h4>
                <p className="text-xs text-[#2d2d2d]/75">
                  {item.platform} · {formatIndonesianDate(item.scheduledDate)}
                </p>
                {item.revisionHistory.length > 0 && (
                  <p className="text-xs text-[#2d2d2d] bg-[#FFFEF3] p-2 border border-dashed border-[#2d2d2d]/40 rounded">
                    Catatan ke-{item.revisionHistory[item.revisionHistory.length - 1]?.round}:{' '}
                    {item.revisionHistory[item.revisionHistory.length - 1]?.note}
                  </p>
                )}
              </SketchCard>
            ))}
          </div>
        </section>
      )}

      {/* Mandatory Note Reject Modal */}
      <ResponsiveModal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Tolak Konten & Beri Catatan Revisi"
        subtitle={rejectTarget?.title}
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <SketchButton variant="white" onClick={() => setRejectTarget(null)}>
              Batal
            </SketchButton>
            <SketchButton
              variant="pink"
              onClick={() => {
                if (!rejectNote.trim()) {
                  setRejectError(
                    'Catatan revisi wajib diisi agar Staf Humas tahu bagian yang perlu diperbaiki.'
                  );
                  return;
                }
                if (rejectTarget) {
                  rejectContentSchedule(rejectTarget.id, rejectNote);
                  setRejectTarget(null);
                }
              }}
            >
              Simpan Penolakan
            </SketchButton>
          </div>
        }
      >
        <SketchTextarea
          label="Catatan Revisi Atasan"
          required
          rows={4}
          placeholder="Contoh: Pindahkan jam tayang ke Jam Emas 19:00 dan perjelas informasi narahubung pada caption."
          value={rejectNote}
          onChange={(e) => {
            setRejectNote(e.target.value);
            setRejectError('');
          }}
          error={rejectError}
        />
      </ResponsiveModal>
    </div>
  );
};
