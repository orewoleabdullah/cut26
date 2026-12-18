import { useEffect, useState } from 'react';
import { EditorialLoader } from './components/EditorialLoader.tsx';
import { LandingHero } from './components/LandingHero.tsx';
import { MicroForm } from './components/MicroForm.tsx';
import { PosterStudio } from './components/PosterStudio.tsx';
import { TopBar } from './components/TopBar.tsx';
import { generateCutPosterCopy } from './services/geminiService.ts';
import type {
  AspectRatioId,
  ColorwayId,
  CutInput,
  PosterCopy,
  PosterThemeId,
  ShaderMode,
  StampId,
} from './types/cut.ts';
import { DEFAULT_COLORWAY } from './types/cut.ts';
import {
  SAMPLE_CUT_INPUT,
  SAMPLE_POSTER_COPY,
  toggleStampSelection,
} from './utils/posterLogic.ts';
import { soundEngine } from './utils/soundEngine.ts';

type AppScreen = 'landing' | 'form' | 'loading' | 'studio';

const EMPTY_INPUT: CutInput = {
  genre: 'Psychological Thriller',
  plotTwist: '',
  sideQuest: '',
  signatureExcuse: '',
  leadName: '',
  energyWord: '',
  rerollSeed: 0,
};

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('landing');
  const [input, setInput] = useState<CutInput>(EMPTY_INPUT);
  const [formInitialStep, setFormInitialStep] = useState(0);
  const [posterCopy, setPosterCopy] = useState<PosterCopy | null>(null);
  const [activeTheme, setActiveTheme] = useState<PosterThemeId>('swiss');
  const [aspectRatio, setAspectRatio] = useState<AspectRatioId>('9:16');
  const [colorways, setColorways] = useState<Record<PosterThemeId, ColorwayId>>({
    ...DEFAULT_COLORWAY,
  });
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const [shaderMode, setShaderMode] = useState<ShaderMode>('duotone');
  const [activeStamps, setActiveStamps] = useState<StampId[]>([]);
  const [fxEnabled, setFxEnabled] = useState(true);
  const [droneEnabled, setDroneEnabled] = useState(false);

  const [apiError, setApiError] = useState<string | null>(null);
  const [rerollError, setRerollError] = useState<string | null>(null);
  const [isRerolling, setIsRerolling] = useState(false);
  const [isSampleMode, setIsSampleMode] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setScreen('form');
    } else if (params.get('demo') === 'studio') {
      setInput(SAMPLE_CUT_INPUT);
      setPosterCopy(SAMPLE_POSTER_COPY);
      setIsSampleMode(true);
      setScreen('studio');
    }

    return () => {
      soundEngine.setAmbientDrone(false);
    };
  }, []);

  const handleToggleFx = () => {
    const next = !fxEnabled;
    setFxEnabled(next);
    soundEngine.setFxEnabled(next);
  };

  const handleToggleDrone = () => {
    const next = !droneEnabled;
    setDroneEnabled(next);
    soundEngine.setAmbientDrone(next);
  };

  const handleStartFromHero = () => {
    setApiError(null);
    setFormInitialStep(0);
    setIsSampleMode(false);
    setScreen('form');
  };

  const handleInspectSample = (theme: PosterThemeId) => {
    setInput(SAMPLE_CUT_INPUT);
    setPosterCopy(SAMPLE_POSTER_COPY);
    setActiveTheme(theme);
    setIsSampleMode(true);
    setRerollError(null);
    setScreen('studio');
  };

  const handleSubmitForm = async (submitted: CutInput) => {
    const nextInput: CutInput = { ...submitted, rerollSeed: 0 };
    setInput(nextInput);
    setApiError(null);
    setRerollError(null);
    setIsSampleMode(false);
    setScreen('loading');

    try {
      const generated = await generateCutPosterCopy(nextInput);
      setPosterCopy(generated);
      setScreen('studio');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Could not generate your 2026 cut. Please try again.';
      setApiError(message);
      setFormInitialStep(4);
      setScreen('form');
    }
  };

  const handleReroll = async () => {
    if (isRerolling) return;
    setIsRerolling(true);
    setRerollError(null);
    const nextSeed = (input.rerollSeed ?? 0) + 1;
    const nextInput: CutInput = { ...input, rerollSeed: nextSeed };

    try {
      const generated = await generateCutPosterCopy(nextInput);
      setInput(nextInput);
      setPosterCopy(generated);
      setIsSampleMode(false);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Could not re-roll copy. Please try again.';
      setRerollError(message);
    } finally {
      setIsRerolling(false);
    }
  };

  const handleEditAnswers = () => {
    setApiError(null);
    setRerollError(null);
    setFormInitialStep(0);
    setScreen('form');
  };

  const handleChangeColorway = (theme: PosterThemeId, colorway: ColorwayId) => {
    setColorways((prev) => ({ ...prev, [theme]: colorway }));
  };

  const handleToggleStamp = (stampId: StampId) => {
    setActiveStamps((prev) => toggleStampSelection(prev, stampId, 2));
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#0D0D0D] text-[#F7F7F2]">
      <TopBar
        onGoHome={() => {
          setApiError(null);
          setScreen('landing');
        }}
        showHomeAction={screen !== 'landing'}
        fxEnabled={fxEnabled}
        onToggleFx={handleToggleFx}
      />

      {screen === 'landing' && (
        <LandingHero
          onStart={handleStartFromHero}
          onInspectSample={handleInspectSample}
        />
      )}

      {screen === 'form' && (
        <MicroForm
          initialInput={input}
          initialPhotoSrc={photoSrc}
          initialStep={formInitialStep}
          apiError={apiError}
          onBackToHome={() => setScreen('landing')}
          onPhotoChange={setPhotoSrc}
          onSubmit={handleSubmitForm}
        />
      )}

      {screen === 'loading' && <EditorialLoader />}

      {screen === 'studio' && posterCopy && (
        <PosterStudio
          input={input}
          copy={posterCopy}
          activeTheme={activeTheme}
          aspectRatio={aspectRatio}
          colorways={colorways}
          photoSrc={photoSrc}
          shaderMode={shaderMode}
          activeStamps={activeStamps}
          fxEnabled={fxEnabled}
          droneEnabled={droneEnabled}
          isRerolling={isRerolling}
          isSampleMode={isSampleMode}
          rerollError={rerollError}
          onChangeTheme={setActiveTheme}
          onChangeAspectRatio={setAspectRatio}
          onChangeColorway={handleChangeColorway}
          onPhotoChange={setPhotoSrc}
          onChangeShaderMode={setShaderMode}
          onToggleStamp={handleToggleStamp}
          onToggleFx={handleToggleFx}
          onToggleDrone={handleToggleDrone}
          onReroll={handleReroll}
          onEditAnswers={handleEditAnswers}
        />
      )}
    </div>
  );
}
