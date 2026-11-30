import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { CONTENT_TYPES, GRADIENTS, PLATFORMS, WOBBLY_RADIUS } from '../../config/tokens';
import { useApp } from '../../context/AppContext';
import { Campaign, ContentItem, ContentType, Platform } from '../../types/penahumas';
import { computeGoldenHours, isWithinGoldenHour, toISODate } from '../../utils/workflow';
import { ResponsiveModal } from '../ui/ResponsiveModal';
import { SketchButton } from '../ui/SketchButton';
import { SketchInput, SketchSelect, SketchTextarea } from '../ui/SketchInput';

interface ContentEditorModalProps {
  open: boolean;
  onClose: () => void;
  campaign?: Campaign;
  editingContent?: ContentItem | null;
  mode?: 'create' | 'revise-schedule' | 'revise-content';
  defaultDate?: string;
}

export const ContentEditorModal: React.FC<ContentEditorModalProps> = ({
  open,
  onClose,
  campaign,
  editingContent,
  mode = 'create',
  defaultDate,
}) => {
  const { addContent, reviseAndResubmitSchedule, reviseAndReuploadContent } =
    useApp();

  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [platform, setPlatform] = useState<Platform>('Instagram');
  const [type, setType] = useState<ContentType>('Infografis');
  const [scheduledDate, setScheduledDate] = useState(
    defaultDate ?? toISODate(new Date())
  );
  const [scheduledTime, setScheduledTime] = useState('19:00');
  const [pic, setPic] = useState('Nadia Kusuma');
  const [revisionSummary, setRevisionSummary] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (editingContent) {
      setTitle(editingContent.title);
      setCaption(editingContent.caption);
      setPlatform(editingContent.platform);
      setType(editingContent.type);
      setScheduledDate(editingContent.scheduledDate);
      setScheduledTime(editingContent.scheduledTime);
      setPic(editingContent.pic);
      setRevisionSummary('');
    } else {
      setTitle('');
      setCaption('');
      setPlatform(campaign?.goals.targetPlatforms[0] ?? 'Instagram');
      setType('Infografis');
      setScheduledDate(defaultDate ?? toISODate(new Date()));
      setScheduledTime('19:00');
      setPic('Nadia Kusuma');
      setRevisionSummary('');
    }
    setErrors({});
  }, [open, editingContent, defaultDate, campaign]);

  const golden = useMemo(
    () =>
      computeGoldenHours(platform, campaign?.activeHours[platform]),
    [platform, campaign]
  );

  const inGoldenHour = useMemo(
    () => isWithinGoldenHour(campaign, platform, scheduledTime),
    [campaign, platform, scheduledTime]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) nextErrors.title = 'Judul konten wajib diisi.';
    if (!caption.trim()) nextErrors.caption = 'Caption atau naskah wajib diisi.';
    if (!scheduledDate) nextErrors.scheduledDate = 'Tanggal tayang wajib dipilih.';
    if (!scheduledTime) nextErrors.scheduledTime = 'Jam tayang wajib dipilih.';
    if (!pic.trim()) nextErrors.pic = 'Penanggung jawab wajib diisi.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (mode === 'revise-schedule' && editingContent) {
      reviseAndResubmitSchedule(editingContent.id, {
        title: title.trim(),
        caption: caption.trim(),
        platform,
        scheduledDate,
        scheduledTime,
      });
    } else if (mode === 'revise-content' && editingContent) {
      reviseAndReuploadContent(editingContent.id, {
        title: title.trim(),
        caption: caption.trim(),
        scheduledDate,
        scheduledTime,
        summary: revisionSummary.trim() || 'Perbaikan visual/caption & jam tayang',
      });
    } else if (campaign) {
      addContent({
        campaignId: campaign.id,
        title: title.trim(),
        caption: caption.trim(),
        platform,
        type,
        scheduledDate,
        scheduledTime,
        pic: pic.trim(),
      });
    }

    onClose();
  };

  const modalTitle =
    mode === 'revise-schedule'
      ? 'Revisi Jadwal & Ajukan Ulang'
      : mode === 'revise-content'
        ? 'Revisi Konten & Unggah Ulang'
        : 'Tambah Konten ke Kalender';

  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title={modalTitle}
      subtitle={campaign ? `Kampanye: ${campaign.name}` : undefined}
      maxWidthClass="max-w-2xl"
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <SketchButton variant="white" onClick={onClose}>
            Batal
          </SketchButton>
          <SketchButton variant="pink" onClick={handleSave}>
            {mode === 'revise-schedule'
              ? 'Simpan Revisi & Ajukan Ulang'
              : mode === 'revise-content'
                ? 'Simpan & Unggah Ulang'
                : 'Simpan ke Kalender'}
          </SketchButton>
        </div>
      }
    >
      <form onSubmit={handleSave} className="space-y-4">
        {editingContent && editingContent.revisionHistory.length > 0 && (
          <div
            className="p-3 border-2 border-[#2d2d2d] space-y-1"
            style={{
              background: GRADIENTS.pinkSoft,
              borderRadius: WOBBLY_RADIUS.wobblySm,
            }}
          >
            <div className="font-heading text-base text-[#2d2d2d]">
              Catatan Revisi Terakhir:
            </div>
            <p className="text-sm text-[#2d2d2d]">
              {
                editingContent.revisionHistory[
                  editingContent.revisionHistory.length - 1
                ]?.note
              }
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <SketchInput
              label="Judul Konten"
              required
              placeholder="Contoh: Infografis Panduan Layanan Online"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={errors.title}
            />
          </div>

          <SketchSelect
            label="Platform"
            required
            value={platform}
            onChange={(e) => setPlatform(e.target.value as Platform)}
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </SketchSelect>

          <SketchSelect
            label="Jenis Konten"
            required
            value={type}
            disabled={mode !== 'create'}
            onChange={(e) => setType(e.target.value as ContentType)}
          >
            {CONTENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </SketchSelect>

          <SketchInput
            label="Tanggal Tayang"
            type="date"
            required
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
            error={errors.scheduledDate}
          />

          <SketchInput
            label="Jam Tayang"
            type="time"
            required
            value={scheduledTime}
            onChange={(e) => setScheduledTime(e.target.value)}
            error={errors.scheduledTime}
          />

          {/* Golden Hour indicator */}
          <div className="md:col-span-2">
            {inGoldenHour ? (
              <div
                className="px-3.5 py-2.5 border-2 border-[#2d2d2d] flex items-center gap-2 text-sm font-bold text-[#2d2d2d]"
                style={{
                  background: GRADIENTS.green,
                  borderRadius: WOBBLY_RADIUS.wobblySm,
                }}
              >
                <Sparkles className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                <span>
                  Mantap! Jam tayang {scheduledTime} masuk Rekomendasi Jam Emas {platform} ({golden.peakLabel}).
                </span>
              </div>
            ) : (
              <div
                className="px-3.5 py-2.5 border-2 border-[#2d2d2d] flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-[#2d2d2d]"
                style={{
                  background: GRADIENTS.yellow,
                  borderRadius: WOBBLY_RADIUS.wobblySm,
                }}
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle
                    className="w-4 h-4 text-[#EF3D8B] shrink-0 mt-0.5"
                    strokeWidth={2.5}
                  />
                  <span>
                    Peringatan: Jam {scheduledTime} di luar Jam Emas {platform} (rekomendasi: {golden.peakLabel}).
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setScheduledTime(
                      `${String(golden.bestHours[0] ?? 19).padStart(2, '0')}:00`
                    )
                  }
                  className="px-2.5 py-1 border-2 border-[#2d2d2d] bg-white text-xs font-bold cursor-pointer"
                  style={{ borderRadius: WOBBLY_RADIUS.wobblyTag }}
                >
                  Pakai Jam Emas ({String(golden.bestHours[0] ?? 19).padStart(2, '0')}:00)
                </button>
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <SketchInput
              label="Penanggung Jawab (PIC)"
              required
              placeholder="Nama staf pelaksana"
              value={pic}
              onChange={(e) => setPic(e.target.value)}
              error={errors.pic}
              disabled={mode !== 'create'}
            />
          </div>

          <div className="md:col-span-2">
            <SketchTextarea
              label="Caption / Naskah Konten"
              required
              rows={3}
              placeholder="Tulis pesan utama, ajakan bertindak (CTA), dan tagar..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              error={errors.caption}
            />
          </div>

          {mode === 'revise-content' && (
            <div className="md:col-span-2">
              <SketchInput
                label="Ringkasan Perubahan Versi Baru"
                placeholder="Contoh: Perbaiki hook 3 detik pertama & pindah ke jam 19:00"
                value={revisionSummary}
                onChange={(e) => setRevisionSummary(e.target.value)}
              />
            </div>
          )}
        </div>
      </form>
    </ResponsiveModal>
  );
};
