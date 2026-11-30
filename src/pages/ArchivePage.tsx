import React, { useMemo } from 'react';
import { FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useBreakpoint } from '../hooks/useBreakpoint';
import { EmptyState } from '../components/ui/EmptyState';
import { SelesaiStamp } from '../components/ui/SelesaiStamp';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';
import { formatIndonesianDate } from '../utils/workflow';

export const ArchivePage: React.FC = () => {
  const {
    campaigns,
    contents,
    setSelectedCampaignId,
    setActivePage,
    searchQuery,
  } = useApp();
  const { isMobile } = useBreakpoint();

  const archivedCampaigns = useMemo(
    () =>
      campaigns.filter(
        (c) =>
          c.status === 'Selesai' &&
          (!searchQuery.trim() ||
            c.name.toLowerCase().includes(searchQuery.toLowerCase()))
      ),
    [campaigns, searchQuery]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="font-heading text-[#2d2d2d]"
          style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)' }}
        >
          Arsip Kampanye Selesai
        </h1>
        <p className="text-base text-[#2d2d2d]/80">
          Langkah 11: Dokumentasi kampanye kehumasan yang telah tuntas dan siap menjadi rujukan tim.
        </p>
      </div>

      {archivedCampaigns.length === 0 ? (
        <EmptyState
          variant="archive"
          title="Belum ada kampanye di Arsip"
          description="Kampanye yang sudah dievaluasi dan ditandai SELESAI akan tersimpan rapi di sini."
          actionLabel="Buka Evaluasi & Laporan"
          onAction={() => setActivePage('evaluation')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {archivedCampaigns.map((camp) => {
            const campContents = contents.filter(
              (cnt) => cnt.campaignId === camp.id
            );
            const totalReach = campContents.reduce(
              (acc, c) => acc + (c.metrics?.reach ?? 0),
              0
            );

            return (
              <SketchCard
                key={camp.id}
                tone="green"
                decoration="tape"
                shadow="hard"
                tiltDeg={-0.6}
                className="flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="font-heading text-2xl text-[#2d2d2d]">
                      {camp.name}
                    </h2>
                    <p className="text-sm text-[#2d2d2d]/85">
                      {camp.description}
                    </p>
                  </div>
                  <SelesaiStamp
                    size="sm"
                    dateLabel={
                      camp.completedAt
                        ? formatIndonesianDate(camp.completedAt)
                        : undefined
                    }
                  />
                </div>

                <div className="bg-white/90 border-2 border-dashed border-[#2d2d2d] p-3 space-y-1 text-sm">
                  <div className="font-bold tabular-nums">
                    {campContents.length} konten · Total Jangkauan{' '}
                    {totalReach.toLocaleString('id-ID')}
                  </div>
                  {camp.evaluation && (
                    <p className="text-[#2d2d2d]/85 line-clamp-2">
                      <strong>Pelajaran:</strong> {camp.evaluation.lessonsLearned}
                    </p>
                  )}
                </div>

                <div className="flex justify-end">
                  <SketchButton
                    variant="yellow"
                    size="sm"
                    fullWidth={isMobile}
                    icon={<FileText className="w-4 h-4" strokeWidth={2.5} />}
                    onClick={() => {
                      setSelectedCampaignId(camp.id);
                      setActivePage('evaluation');
                    }}
                  >
                    Buka & Cetak Laporan
                  </SketchButton>
                </div>
              </SketchCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
