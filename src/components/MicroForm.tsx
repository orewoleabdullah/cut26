import { ArrowLeft, ArrowRight, ImagePlus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type ChangeEvent, type KeyboardEvent, useRef, useState } from 'react';
import type { CutInput, GenreId } from '../types/cut.ts';
import { GENRE_OPTIONS, INPUT_LIMITS } from '../types/cut.ts';
import { isSafeImageSrc, validateImageFile } from '../utils/posterLogic.ts';
import { soundEngine } from '../utils/soundEngine.ts';
import { HalftoneImage } from './HalftoneImage.tsx';

interface MicroFormProps {
  initialInput: CutInput;
  initialPhotoSrc: string | null;
  initialStep?: number;
  apiError?: string | null;
  onBackToHome: () => void;
  onPhotoChange: (src: string | null) => void;
  onSubmit: (input: CutInput) => void;
}

const PLOT_TWIST_CHIPS = [
  'Joined a hackathon for fun, ended up pitching a startup',
  'Switched career tracks mid-year with zero plan',
  'Moved cities on two weeks notice',
];

const SIDE_QUEST_CHIPS = [
  'Learning embedded C++ at 2 AM',
  "Becoming the group chat's unpaid therapist",
  'Obsessively redesigning my portfolio 6 times',
];

const EXCUSE_CHIPS = [
  'My network is acting up right now',
  "I'm literally on my way",
  'Let me circle back to you on that',
];

const ENERGY_PRESETS = [
  'RELENTLESS',
  'UNBOTHERED',
  'CAFFEINATED',
  'FERAL',
  'CALCULATED',
];

export function MicroForm({
  initialInput,
  initialPhotoSrc,
  initialStep = 0,
  apiError = null,
  onBackToHome,
  onPhotoChange,
  onSubmit,
}: MicroFormProps) {
  const [step, setStep] = useState(initialStep);
  const [direction, setDirection] = useState(1);
  const [form, setForm] = useState<CutInput>(initialInput);
  const [stepError, setStepError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stepLabels = ['01 / 05', '02 / 05', '03 / 05', '04 / 05', '05 / 05'];

  const validateCurrentStep = (targetStep: number): boolean => {
    setStepError(null);
    if (targetStep === 0 && !form.genre) {
      setStepError('Pick a genre to continue.');
      return false;
    }
    if (targetStep === 1 && !form.plotTwist.trim()) {
      setStepError('Enter your unplanned plot twist or tap a quick-fill below.');
      return false;
    }
    if (targetStep === 2 && !form.sideQuest.trim()) {
      setStepError('Enter a side quest or tap a quick-fill below.');
      return false;
    }
    if (targetStep === 3 && !form.signatureExcuse.trim()) {
      setStepError('Enter your signature excuse or tap a quick-fill below.');
      return false;
    }
    if (targetStep === 4) {
      if (!form.leadName.trim()) {
        setStepError('Enter a lead credit name.');
        return false;
      }
      if (!form.energyWord.trim()) {
        setStepError('Enter or select a one-word 2026 energy.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep(step)) return;
    if (step < 4) {
      soundEngine.playReelTick();
      setDirection(1);
      setStep((s) => s + 1);
    } else {
      soundEngine.playShutterClick();
      onSubmit({
        ...form,
        plotTwist: form.plotTwist.trim(),
        sideQuest: form.sideQuest.trim(),
        signatureExcuse: form.signatureExcuse.trim(),
        leadName: form.leadName.trim(),
        energyWord: form.energyWord.trim(),
      });
    }
  };

  const handleBack = () => {
    setStepError(null);
    soundEngine.playReelTick();
    if (step === 0) {
      onBackToHome();
    } else {
      setDirection(-1);
      setStep((s) => s - 1);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleNext();
    }
  };

  const handleSelectGenre = (genreId: GenreId) => {
    soundEngine.playReelTick();
    setForm((prev) => ({ ...prev, genre: genreId }));
    setStepError(null);
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      setStepError(check.error);
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && isSafeImageSrc(reader.result)) {
        setStepError(null);
        soundEngine.playShutterClick();
        onPhotoChange(reader.result);
      } else {
        setStepError('Unsupported image format.');
      }
    };
    reader.onerror = () => {
      setStepError('Could not read selected image file.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <main className="flex-1 w-full bg-[#0D0D0D] flex flex-col justify-center py-8 sm:py-10 px-4 sm:px-6">
      <div className="w-full max-w-2xl mx-auto">
        {/* Progress Header with 5 Solid Blocks */}
        <div className="mb-6">
          <div className="flex items-center justify-between gap-4 mb-3">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 min-h-[44px] pr-3 text-xs font-bold uppercase tracking-[0.14em] text-[#F7F7F2]/80 hover:text-[#CCFF00] transition-colors cursor-pointer"
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>{step === 0 ? 'Home' : 'Back'}</span>
            </button>

            <span
              className="px-2.5 py-1 bg-[#CCFF00] text-[#0D0D0D] text-xs font-bold tracking-[0.16em] tabular-nums"
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              {stepLabels[step]}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className={`h-2 transition-colors ${
                  idx < step
                    ? 'bg-[#CCFF00]'
                    : idx === step
                      ? 'bg-[#FF3B00]'
                      : 'bg-[#F7F7F2]/18'
                }`}
              />
            ))}
          </div>
        </div>

        {apiError && (
          <div
            role="alert"
            className="mb-5 p-4 bg-[#FF3B00] text-[#0D0D0D] border-2 border-[#F7F7F2] text-sm font-bold"
          >
            {apiError}
          </div>
        )}

        {/* Crisp Gallery Off-White Card */}
        <div
          className="bg-[#F7F7F2] text-[#0D0D0D] border-2 border-[#0D0D0D] p-4 sm:p-8 overflow-hidden"
          style={{ boxShadow: '5px 5px 0px #FF3B00' }}
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? 22 : -22 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? -22 : 22 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {step === 0 && (
                <div>
                  <p
                    className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF3B00] mb-2"
                    style={{ fontFamily: '"JetBrains Mono", monospace' }}
                  >
                    SCENE 01 · TONE SELECTION
                  </p>
                  <h1
                    className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#0D0D0D] mb-5"
                    style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                  >
                    Select your 2026 genre.
                  </h1>

                  <div className="grid grid-cols-1 gap-2.5" role="radiogroup" aria-label="2026 Genre">
                    {GENRE_OPTIONS.map((option) => {
                      const active = form.genre === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => handleSelectGenre(option.id)}
                          className={`w-full text-left p-4 border-2 transition-colors cursor-pointer flex items-start justify-between gap-4 min-h-[64px] ${
                            active
                              ? 'bg-[#0D0D0D] border-[#0D0D0D] text-[#F7F7F2]'
                              : 'bg-white border-[#0D0D0D] text-[#0D0D0D] hover:bg-[#CCFF00]'
                          }`}
                        >
                          <div>
                            <div
                              className="text-base font-bold tracking-[-0.01em]"
                              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                            >
                              {option.title}
                            </div>
                            <div
                              className={`text-xs sm:text-sm mt-0.5 ${
                                active ? 'text-[#F7F7F2]/75' : 'text-[#0D0D0D]/70'
                              }`}
                            >
                              {option.description}
                            </div>
                          </div>

                          <span
                            className={`text-[10.5px] font-bold uppercase tracking-[0.12em] shrink-0 px-2 py-0.5 ${
                              active
                                ? 'bg-[#CCFF00] text-[#0D0D0D]'
                                : 'bg-[#0D0D0D]/10 text-[#0D0D0D]'
                            }`}
                            style={{ fontFamily: '"JetBrains Mono", monospace' }}
                          >
                            {active ? 'SELECTED' : option.code}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <label
                    htmlFor="plot-twist-input"
                    className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF3B00] mb-2"
                    style={{ fontFamily: '"JetBrains Mono", monospace' }}
                  >
                    SCENE 02 · INCITING INCIDENT
                  </label>
                  <h1
                    className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#0D0D0D] mb-5 text-balance"
                    style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                  >
                    What was the biggest unplanned plot twist of your 2026?
                  </h1>

                  <textarea
                    id="plot-twist-input"
                    rows={3}
                    maxLength={INPUT_LIMITS.plotTwist}
                    value={form.plotTwist}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, plotTwist: e.target.value }));
                      setStepError(null);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="e.g., Joined a hackathon for fun, ended up pitching a startup"
                    autoFocus
                    className="w-full bg-white border-2 border-[#0D0D0D] focus:border-[#0047FF] focus:outline-none p-4 text-base font-medium text-[#0D0D0D] placeholder:text-[#0D0D0D]/35 resize-none"
                  />

                  <div
                    className="mt-2 flex items-center justify-between text-xs font-bold text-[#0D0D0D]/60 tabular-nums"
                    style={{ fontFamily: '"JetBrains Mono", monospace' }}
                  >
                    <span>Press Enter to continue</span>
                    <span>
                      {form.plotTwist.length}/{INPUT_LIMITS.plotTwist}
                    </span>
                  </div>

                  <div className="mt-6">
                    <div
                      className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0D0D0D]/65 mb-2.5"
                      style={{ fontFamily: '"JetBrains Mono", monospace' }}
                    >
                      Quick-Fill Chips
                    </div>
                    <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
                      {PLOT_TWIST_CHIPS.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => {
                            soundEngine.playReelTick();
                            setForm((prev) => ({ ...prev, plotTwist: chip }));
                            setStepError(null);
                          }}
                          className="text-left text-xs font-bold px-3.5 py-2.5 min-h-[40px] bg-white border-2 border-[#0D0D0D] hover:bg-[#CCFF00] text-[#0D0D0D] transition-colors cursor-pointer"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <label
                    htmlFor="side-quest-input"
                    className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF3B00] mb-2"
                    style={{ fontFamily: '"JetBrains Mono", monospace' }}
                  >
                    SCENE 03 · SUBPLOT
                  </label>
                  <h1
                    className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#0D0D0D] mb-5 text-balance"
                    style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                  >
                    An unexpected side quest you ended up taking?
                  </h1>

                  <input
                    id="side-quest-input"
                    type="text"
                    maxLength={INPUT_LIMITS.sideQuest}
                    value={form.sideQuest}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, sideQuest: e.target.value }));
                      setStepError(null);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="e.g., Learning embedded C++ at 2 AM"
                    autoFocus
                    className="w-full bg-white border-2 border-[#0D0D0D] focus:border-[#0047FF] focus:outline-none p-4 text-base font-medium text-[#0D0D0D] placeholder:text-[#0D0D0D]/35 min-h-[52px]"
                  />

                  <div
                    className="mt-2 flex items-center justify-between text-xs font-bold text-[#0D0D0D]/60 tabular-nums"
                    style={{ fontFamily: '"JetBrains Mono", monospace' }}
                  >
                    <span>Press Enter to continue</span>
                    <span>
                      {form.sideQuest.length}/{INPUT_LIMITS.sideQuest}
                    </span>
                  </div>

                  <div className="mt-6">
                    <div
                      className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0D0D0D]/65 mb-2.5"
                      style={{ fontFamily: '"JetBrains Mono", monospace' }}
                    >
                      Quick-Fill Chips
                    </div>
                    <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
                      {SIDE_QUEST_CHIPS.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => {
                            soundEngine.playReelTick();
                            setForm((prev) => ({ ...prev, sideQuest: chip }));
                            setStepError(null);
                          }}
                          className="text-left text-xs font-bold px-3.5 py-2.5 min-h-[40px] bg-white border-2 border-[#0D0D0D] hover:bg-[#CCFF00] text-[#0D0D0D] transition-colors cursor-pointer"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <label
                    htmlFor="excuse-input"
                    className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF3B00] mb-2"
                    style={{ fontFamily: '"JetBrains Mono", monospace' }}
                  >
                    SCENE 04 · RECURRING DIALOGUE
                  </label>
                  <h1
                    className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#0D0D0D] mb-5 text-balance"
                    style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                  >
                    Your most used excuse this year?
                  </h1>

                  <input
                    id="excuse-input"
                    type="text"
                    maxLength={INPUT_LIMITS.signatureExcuse}
                    value={form.signatureExcuse}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, signatureExcuse: e.target.value }));
                      setStepError(null);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="e.g., My network is acting up right now"
                    autoFocus
                    className="w-full bg-white border-2 border-[#0D0D0D] focus:border-[#0047FF] focus:outline-none p-4 text-base font-medium text-[#0D0D0D] placeholder:text-[#0D0D0D]/35 min-h-[52px]"
                  />

                  <div
                    className="mt-2 flex items-center justify-between text-xs font-bold text-[#0D0D0D]/60 tabular-nums"
                    style={{ fontFamily: '"JetBrains Mono", monospace' }}
                  >
                    <span>Press Enter to continue</span>
                    <span>
                      {form.signatureExcuse.length}/{INPUT_LIMITS.signatureExcuse}
                    </span>
                  </div>

                  <div className="mt-6">
                    <div
                      className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0D0D0D]/65 mb-2.5"
                      style={{ fontFamily: '"JetBrains Mono", monospace' }}
                    >
                      Quick-Fill Chips
                    </div>
                    <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
                      {EXCUSE_CHIPS.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => {
                            soundEngine.playReelTick();
                            setForm((prev) => ({ ...prev, signatureExcuse: chip }));
                            setStepError(null);
                          }}
                          className="text-left text-xs font-bold px-3.5 py-2.5 min-h-[40px] bg-white border-2 border-[#0D0D0D] hover:bg-[#CCFF00] text-[#0D0D0D] transition-colors cursor-pointer"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div>
                  <p
                    className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF3B00] mb-2"
                    style={{ fontFamily: '"JetBrains Mono", monospace' }}
                  >
                    SCENE 05 · BILLING, ENERGY &amp; LEAD STILL
                  </p>
                  <h1
                    className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#0D0D0D] mb-6 text-balance"
                    style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                  >
                    Lead credit, energy &amp; still.
                  </h1>

                  <div className="flex flex-col gap-5">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label
                          htmlFor="lead-name-input"
                          className="text-xs font-bold uppercase tracking-[0.14em] text-[#0D0D0D]"
                          style={{ fontFamily: '"JetBrains Mono", monospace' }}
                        >
                          Lead Actor / Credit Name
                        </label>
                        <span
                          className="text-xs font-bold text-[#0D0D0D]/55 tabular-nums"
                          style={{ fontFamily: '"JetBrains Mono", monospace' }}
                        >
                          {form.leadName.length}/{INPUT_LIMITS.leadName}
                        </span>
                      </div>
                      <input
                        id="lead-name-input"
                        type="text"
                        maxLength={INPUT_LIMITS.leadName}
                        value={form.leadName}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, leadName: e.target.value }));
                          setStepError(null);
                        }}
                        onKeyDown={handleKeyDown}
                        placeholder="e.g., ABDULLAH"
                        autoFocus
                        className="w-full bg-white border-2 border-[#0D0D0D] focus:border-[#0047FF] focus:outline-none p-4 text-base font-bold text-[#0D0D0D] placeholder:text-[#0D0D0D]/35 uppercase min-h-[52px]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label
                          htmlFor="energy-word-input"
                          className="text-xs font-bold uppercase tracking-[0.14em] text-[#0D0D0D]"
                          style={{ fontFamily: '"JetBrains Mono", monospace' }}
                        >
                          One-Word 2026 Energy
                        </label>
                        <span
                          className="text-xs font-bold text-[#0D0D0D]/55 tabular-nums"
                          style={{ fontFamily: '"JetBrains Mono", monospace' }}
                        >
                          {form.energyWord.length}/{INPUT_LIMITS.energyWord}
                        </span>
                      </div>
                      <input
                        id="energy-word-input"
                        type="text"
                        maxLength={INPUT_LIMITS.energyWord}
                        value={form.energyWord}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, energyWord: e.target.value }));
                          setStepError(null);
                        }}
                        onKeyDown={handleKeyDown}
                        placeholder="e.g., RELENTLESS"
                        className="w-full bg-white border-2 border-[#0D0D0D] focus:border-[#0047FF] focus:outline-none p-4 text-base font-bold text-[#0D0D0D] placeholder:text-[#0D0D0D]/35 uppercase min-h-[52px]"
                      />

                      <div className="mt-3 flex flex-wrap gap-2">
                        {ENERGY_PRESETS.map((preset) => {
                          const selected = form.energyWord.trim().toUpperCase() === preset;
                          return (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => {
                                soundEngine.playReelTick();
                                setForm((prev) => ({ ...prev, energyWord: preset }));
                                setStepError(null);
                              }}
                              className={`text-xs font-bold px-3.5 py-2 min-h-[40px] border-2 border-[#0D0D0D] rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                                selected
                                  ? 'bg-[#FF3B00] text-[#0D0D0D]'
                                  : 'bg-[#CCFF00] text-[#0D0D0D] hover:bg-[#FFD600]'
                              }`}
                              style={{ fontFamily: '"JetBrains Mono", monospace' }}
                            >
                              {preset}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Optional Lead Still Upload */}
                    <div className="pt-3 border-t-2 border-[#0D0D0D]/15">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                        onChange={handleFileUpload}
                        className="sr-only"
                        aria-label="Upload lead still photo"
                      />

                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {initialPhotoSrc && (
                            <div className="border-2 border-[#0D0D0D] shrink-0">
                              <HalftoneImage
                                src={initialPhotoSrc}
                                mode="duotone"
                                width={44}
                                height={44}
                                duotoneHighlight="#CCFF00"
                                duotoneShadow="#0D0D0D"
                              />
                            </div>
                          )}

                          <div className="min-w-0">
                            <div
                              className="text-xs font-bold uppercase tracking-[0.12em] text-[#0D0D0D]"
                              style={{ fontFamily: '"JetBrains Mono", monospace' }}
                            >
                              Optional Lead Still
                            </div>
                            <div className="text-[11px] font-medium text-[#0D0D0D]/65">
                              Processed locally into solid-ink duotone screenprint
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-[40px] px-3.5 border-2 border-[#0D0D0D] bg-white hover:bg-[#CCFF00] text-xs font-bold text-[#0D0D0D] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <ImagePlus className="w-3.5 h-3.5 text-[#FF3B00] shrink-0" strokeWidth={2.2} aria-hidden="true" />
                            <span>{initialPhotoSrc ? 'Replace' : '+ Add Lead Still'}</span>
                          </button>

                          {initialPhotoSrc && (
                            <button
                              type="button"
                              onClick={() => onPhotoChange(null)}
                              aria-label="Remove lead still"
                              className="min-h-[42px] min-w-[42px] sm:min-h-[40px] sm:min-w-[40px] border-2 border-[#0D0D0D] bg-white hover:bg-[#FF3B00] flex items-center justify-center text-[#0D0D0D] cursor-pointer shrink-0"
                            >
                              <X className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {stepError && (
            <p role="alert" className="mt-4 text-xs font-bold text-[#FF3B00]">
              {stepError}
            </p>
          )}

          {/* Step Footer */}
          <div className="mt-7 pt-5 border-t-2 border-[#0D0D0D]/15 flex items-center justify-between gap-4">
            <span
              className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0D0D0D]/55 hidden sm:inline"
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              {step < 4 ? 'STEP ' + stepLabels[step] : 'READY FOR TYPESETTING'}
            </span>

            <motion.button
              type="button"
              onClick={handleNext}
              whileTap={{ scale: 0.98 }}
              className="ml-auto inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 bg-[#FF3B00] border-2 border-[#0D0D0D] text-[#0D0D0D] font-bold text-sm tracking-[-0.01em] hover:bg-[#CCFF00] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0047FF]"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              <span>{step < 4 ? 'Next Prompt' : 'Generate My 2026 Cut'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            </motion.button>
          </div>
        </div>
      </div>
    </main>
  );
}
