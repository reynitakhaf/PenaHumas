import React, { useState } from 'react';
import { PLATFORMS, WOBBLY_RADIUS } from '../../config/tokens';
import { useApp } from '../../context/AppContext';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { Platform } from '../../types/penahumas';
import { ResponsiveModal } from '../ui/ResponsiveModal';
import { SketchButton } from '../ui/SketchButton';
import { SketchInput, SketchTextarea } from '../ui/SketchInput';

interface NewCampaignModalProps {
  open: boolean;
  onClose: () => void;
}

export const NewCampaignModal: React.FC<NewCampaignModalProps> = ({
  open,
  onClose,
}) => {
  const { createCampaign, setActivePage } = useApp();
  const { isMobile } = useBreakpoint();

  const [wizardStep, setWizardStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [objective, setObjective] = useState('');
  const [audienceAge, setAudienceAge] = useState('');
  const [audienceInterests, setAudienceInterests] = useState('');
  const [targetPlatforms, setTargetPlatforms] = useState<Platform[]>([
    'Instagram',
    'Website/Siaran Pers',
  ]);
  const [kpiReach, setKpiReach] = useState('10000');
  const [kpiEngagementRate, setKpiEngagementRate] = useState('4.0');
  const [kpiClicks, setKpiClicks] = useState('350');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setWizardStep(1);
    setName('');
    setDescription('');
    setObjective('');
    setAudienceAge('');
    setAudienceInterests('');
    setTargetPlatforms(['Instagram', 'Website/Siaran Pers']);
    setKpiReach('10000');
    setKpiEngagementRate('4.0');
    setKpiClicks('350');
    setErrors({});
  };

  const togglePlatform = (p: Platform) => {
    setTargetPlatforms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const validateStep1 = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Nama kampanye wajib diisi ya!';
    if (!objective.trim()) next.objective = 'Tujuan kampanye belum ditulis.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateAll = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Nama kampanye wajib diisi ya!';
    if (!objective.trim()) next.objective = 'Tujuan kampanye belum ditulis.';
    if (!audienceAge.trim()) next.audienceAge = 'Rentang usia audiens perlu diisi.';
    if (targetPlatforms.length === 0)
      next.platforms = 'Pilih minimal 1 platform target.';
    if (Number(kpiReach) <= 0) next.kpiReach = 'Target jangkauan harus > 0.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) return;

    createCampaign({
      name,
      description: description || objective,
      goals: {
        objective: objective.trim(),
        audienceAge: audienceAge.trim(),
        audienceInterests:
          audienceInterests.trim() || 'Informasi Publik & Komunitas',
        targetPlatforms,
        kpiReach: Number(kpiReach) || 10000,
        kpiEngagementRate: Number(kpiEngagementRate) || 4.0,
        kpiClicks: Number(kpiClicks) || 350,
      },
    });
    resetForm();
    onClose();
    setActivePage('campaigns');
  };

  const showStep1 = !isMobile || wizardStep === 1;
  const showStep2 = !isMobile || wizardStep === 2;

  return (
    <ResponsiveModal
      open={open}
      onClose={() => {
        resetForm();
        onClose();
      }}
      title="Mulai Kampanye Konten Baru"
      subtitle={
        isMobile
          ? `Langkah ${wizardStep} dari 2 — ${
              wizardStep === 1 ? 'Identitas & Tujuan' : 'Audiens & Target KPI'
            }`
          : 'Langkah 1 & 2: Tentukan identitas kampanye, audiens, dan target KPI'
      }
      maxWidthClass="max-w-2xl"
      footer={
        isMobile ? (
          <div className="flex items-center gap-2">
            {wizardStep === 2 && (
              <SketchButton
                variant="white"
                onClick={() => setWizardStep(1)}
                className="flex-1"
              >
                Kembali
              </SketchButton>
            )}
            {wizardStep === 1 ? (
              <SketchButton
                variant="pink"
                fullWidth
                onClick={() => {
                  if (validateStep1()) setWizardStep(2);
                }}
              >
                Lanjut ke Audiens & KPI
              </SketchButton>
            ) : (
              <SketchButton
                variant="pink"
                onClick={handleSubmit}
                className="flex-1"
              >
                Simpan Kampanye
              </SketchButton>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-end gap-3">
            <SketchButton
              variant="white"
              onClick={() => {
                resetForm();
                onClose();
              }}
            >
              Batal
            </SketchButton>
            <SketchButton variant="pink" onClick={handleSubmit}>
              Buat Kampanye & Lanjut
            </SketchButton>
          </div>
        )
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {showStep1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <SketchInput
                label="Nama Kampanye / Proyek Konten"
                required
                placeholder="Contoh: Sosialisasi Beasiswa Daerah 2026"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
              />
            </div>

            <div className="md:col-span-2">
              <SketchTextarea
                label="Ringkasan Singkat Proyek"
                placeholder="Ceritakan konteks singkat kampanye humas ini..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>

            <div className="md:col-span-2">
              <SketchTextarea
                label="Tujuan Utama Kampanye"
                required
                placeholder="Contoh: Meningkatkan partisipasi pendaftar sebesar 30% dan memberi pemahaman syarat resmi."
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                error={errors.objective}
                rows={2}
              />
            </div>
          </div>
        )}

        {showStep2 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SketchInput
              label="Target Usia Audiens"
              required
              placeholder="Contoh: 18–35 tahun"
              value={audienceAge}
              onChange={(e) => setAudienceAge(e.target.value)}
              error={errors.audienceAge}
            />

            <SketchInput
              label="Minat / Topik Audiens"
              placeholder="Contoh: Pendidikan, Karier, Layanan Publik"
              value={audienceInterests}
              onChange={(e) => setAudienceInterests(e.target.value)}
            />

            <div className="md:col-span-2 space-y-1.5">
              <span className="font-heading text-base md:text-lg text-[#2d2d2d]">
                Platform Target <span className="text-[#EF3D8B]">*</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((p) => {
                  const selected = targetPlatforms.includes(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => togglePlatform(p)}
                      className={`min-h-11 px-3 py-1.5 border-2 border-[#2d2d2d] text-sm font-bold cursor-pointer ${
                        selected ? 'bg-[#E8F7D0]' : 'bg-white'
                      }`}
                      style={{
                        borderRadius: WOBBLY_RADIUS.wobblySm,
                        boxShadow: selected ? '2px 2px 0px #2d2d2d' : 'none',
                      }}
                    >
                      {selected ? '✓ ' : '+ '}
                      {p}
                    </button>
                  );
                })}
              </div>
              {errors.platforms && (
                <p className="text-sm font-bold text-[#EF3D8B]">
                  {errors.platforms}
                </p>
              )}
            </div>

            <SketchInput
              label="Target KPI Jangkauan"
              type="number"
              inputMode="numeric"
              min={100}
              value={kpiReach}
              onChange={(e) => setKpiReach(e.target.value)}
              error={errors.kpiReach}
            />

            <div className="grid grid-cols-2 gap-3">
              <SketchInput
                label="Target ER (%)"
                type="number"
                inputMode="decimal"
                step="0.1"
                min={0.1}
                value={kpiEngagementRate}
                onChange={(e) => setKpiEngagementRate(e.target.value)}
              />
              <SketchInput
                label="Target Klik"
                type="number"
                inputMode="numeric"
                min={1}
                value={kpiClicks}
                onChange={(e) => setKpiClicks(e.target.value)}
              />
            </div>
          </div>
        )}
      </form>
    </ResponsiveModal>
  );
};
