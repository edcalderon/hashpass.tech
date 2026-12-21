import React from 'react';
import {Composition} from 'remotion';
import {AppTutorial} from './compositions/AppTutorial';
import {AppTutorialNarrated} from './compositions/AppTutorialNarrated';
import {BslShowcase} from './compositions/BslShowcase';
import {CLIP_FRAMES, FPS, HEIGHT, INTRO_FRAMES, OUTRO_FRAMES, WIDTH} from './constants';
import {appTutorialStepsEn, appTutorialStepsEs, bslShowcaseClips} from './content/clips';
import {bslNarrationEn, bslNarrationEs, narrationEn, narrationEs} from './content/narration';
import {layoutClips} from './lib/clip-layout';
import {OpenProof} from './compositions/OpenProof';
import {BslColombiaHeroLoop} from './compositions/BslColombiaHeroLoop';
import {EventHeroLoop} from './compositions/EventHeroLoop';
import {DiscoveryCoverLoop} from './compositions/DiscoveryCoverLoop';
import {PartnersCoverLoop} from './compositions/PartnersCoverLoop';
import BslCampaignFilm from './compositions/BslCampaignFilm';
import {BslCampaignWelcome} from './compositions/BslCampaignWelcome';
import {BSL_CAMPAIGN, validateBslCampaign} from './lib/bsl-campaign';
import type {BslCampaignFilmConfig} from './types/BslCampaign.types';
import {
  EVENT_HERO_DURATION_IN_FRAMES,
  eventHeroSpecs,
  type EventHeroSpec,
} from './content/event-hero-specs';
import {LukasWhyExplainer} from './compositions/LukasWhyExplainer';
import {
  LUKAS_WHY_DURATION_IN_FRAMES,
  LUKAS_WHY_LOCALES,
} from './content/lukas-why';
import type {LukasWhyLocale} from './types/LukasWhy.types';

// Real recordings vary a lot in length (a landing scroll vs. a 30s OTP
// sign-in with a manual-entry pause), so each composition's duration and
// per-clip Sequence placement are computed from the actual recorded file
// lengths via calculateMetadata, not a fixed per-clip slot. See
// src/lib/clip-layout.ts. The `durationInFrames` prop below is just the
// required initial value before calculateMetadata resolves.

export const RemotionRoot: React.FC = () => {
  validateBslCampaign();
  return (
    <>
      <Composition
        id="BslCampaign-welcome"
        component={BslCampaignWelcome}
        durationInFrames={50 * FPS}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{locale: 'es' as const, content: BSL_CAMPAIGN.welcomeLocales.es}}
      />
      <Composition
        id="BslCampaign-welcome-en"
        component={BslCampaignWelcome}
        durationInFrames={50 * FPS}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{locale: 'en' as const, content: BSL_CAMPAIGN.welcomeLocales.en}}
      />
      {BSL_CAMPAIGN.films.filter((film: BslCampaignFilmConfig) => film.id !== 'welcome').map((film: BslCampaignFilmConfig) => (
        <Composition
          key={film.id}
          id={`BslCampaign-${film.id}`}
          component={BslCampaignFilm}
          durationInFrames={film.durationSeconds * FPS}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          defaultProps={{film, audioFile: film.id === 'walkthrough' ? 'audio/narration/es/bsl-agenda-browse.mp3' : 'audio/narration/es/bsl-meeting-request.mp3'}}
        />
      ))}
      <Composition id="OpenProof" component={OpenProof} durationInFrames={2520} fps={30} width={1920} height={1080}/>
      <Composition id="BslColombiaHeroLoop" component={BslColombiaHeroLoop} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT}/>
      <Composition id="HashpassDiscoveryCoverLoop" component={DiscoveryCoverLoop} durationInFrames={360} fps={FPS} width={WIDTH} height={HEIGHT}/>
      <Composition id="HashpassPartnersCoverLoop" component={PartnersCoverLoop} durationInFrames={360} fps={FPS} width={WIDTH} height={HEIGHT}/>
      {LUKAS_WHY_LOCALES.map((locale: LukasWhyLocale) => (
        <Composition
          key={`lukas-why-${locale}`}
          id={`LukasWhy-${locale}`}
          component={LukasWhyExplainer}
          durationInFrames={LUKAS_WHY_DURATION_IN_FRAMES}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          defaultProps={{locale}}
        />
      ))}
      {eventHeroSpecs.map((hero: EventHeroSpec) => (
        <Composition
          key={hero.id}
          id={hero.compositionId}
          component={EventHeroLoop}
          durationInFrames={EVENT_HERO_DURATION_IN_FRAMES}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          defaultProps={hero}
        />
      ))}
      <Composition
        id="BslShowcase"
        component={BslShowcase}
        durationInFrames={INTRO_FRAMES + bslShowcaseClips.length * CLIP_FRAMES + OUTRO_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{layout: []}}
        calculateMetadata={async () => {
          const layout = await layoutClips(bslShowcaseClips);
          return {
            durationInFrames: INTRO_FRAMES + layout.totalDuration + OUTRO_FRAMES,
            props: {layout: layout.items},
          };
        }}
      />
      <Composition
        id="AppTutorialEN"
        component={AppTutorial}
        durationInFrames={INTRO_FRAMES + appTutorialStepsEn.length * CLIP_FRAMES + OUTRO_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          layout: [],
          introTitle: 'HASHPASS Walkthrough',
          introSubtitle: 'Getting started',
          outroTitle: 'Digital Event Platform',
          outroSubtitle: 'Your Event · Your Community · Your Rewards',
        }}
        calculateMetadata={async () => {
          const layout = await layoutClips(appTutorialStepsEn);
          return {
            durationInFrames: INTRO_FRAMES + layout.totalDuration + OUTRO_FRAMES,
            props: {
              layout: layout.items,
              introTitle: 'HASHPASS Walkthrough',
              introSubtitle: 'Getting started',
              outroTitle: 'Digital Event Platform',
              outroSubtitle: 'Your Event · Your Community · Your Rewards',
            },
          };
        }}
      />
      <Composition
        id="AppTutorialES"
        component={AppTutorial}
        durationInFrames={INTRO_FRAMES + appTutorialStepsEs.length * CLIP_FRAMES + OUTRO_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          layout: [],
          introTitle: 'Guía de HASHPASS',
          introSubtitle: 'Primeros pasos',
          outroTitle: 'Plataforma Digital de Eventos',
          outroSubtitle: 'Tu Evento · Tu Comunidad · Tus Beneficios',
        }}
        calculateMetadata={async () => {
          const layout = await layoutClips(appTutorialStepsEs);
          return {
            durationInFrames: INTRO_FRAMES + layout.totalDuration + OUTRO_FRAMES,
            props: {
              layout: layout.items,
              introTitle: 'Guía de HASHPASS',
              introSubtitle: 'Primeros pasos',
              outroTitle: 'Plataforma Digital de Eventos',
              outroSubtitle: 'Tu Evento · Tu Comunidad · Tus Beneficios',
            },
          };
        }}
      />
      <Composition
        id="AppTutorialNarratedEN"
        component={AppTutorialNarrated}
        durationInFrames={INTRO_FRAMES + appTutorialStepsEn.length * CLIP_FRAMES + OUTRO_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          layout: [],
          narration: narrationEn,
          locale: 'en' as const,
          introTitle: 'HASHPASS Walkthrough',
          introSubtitle: 'Getting started',
          outroTitle: 'Digital Event Platform',
          outroSubtitle: 'Your Event · Your Community · Your Rewards',
        }}
        calculateMetadata={async () => {
          const layout = await layoutClips(appTutorialStepsEn);
          return {
            durationInFrames: INTRO_FRAMES + layout.totalDuration + OUTRO_FRAMES,
            props: {
              layout: layout.items,
              narration: narrationEn,
              locale: 'en' as const,
              introTitle: 'HASHPASS Walkthrough',
              introSubtitle: 'Getting started',
              outroTitle: 'Digital Event Platform',
              outroSubtitle: 'Your Event · Your Community · Your Rewards',
            },
          };
        }}
      />
      <Composition
        id="AppTutorialNarratedES"
        component={AppTutorialNarrated}
        durationInFrames={INTRO_FRAMES + appTutorialStepsEs.length * CLIP_FRAMES + OUTRO_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          layout: [],
          narration: narrationEs,
          locale: 'es' as const,
          introTitle: 'Guía de HASHPASS',
          introSubtitle: 'Primeros pasos',
          outroTitle: 'Plataforma Digital de Eventos',
          outroSubtitle: 'Tu Evento · Tu Comunidad · Tus Beneficios',
        }}
        calculateMetadata={async () => {
          const layout = await layoutClips(appTutorialStepsEs);
          return {
            durationInFrames: INTRO_FRAMES + layout.totalDuration + OUTRO_FRAMES,
            props: {
              layout: layout.items,
              narration: narrationEs,
              locale: 'es' as const,
              introTitle: 'Guía de HASHPASS',
              introSubtitle: 'Primeros pasos',
              outroTitle: 'Plataforma Digital de Eventos',
              outroSubtitle: 'Tu Evento · Tu Comunidad · Tus Beneficios',
            },
          };
        }}
      />
      {/*
        BslShowcaseNarrated reuses AppTutorialNarrated directly rather than a
        separate component — that component isn't actually tutorial-specific
        (it just renders whatever `layout`/`narration` props it's given over
        BrandBumper + RecordingSlot + the music/SFX beds), and the BSL
        recordings aren't split into separate EN/ES visual captures the way
        appTutorialSteps are — both narrated locales dub the same English-UI
        recording, same as demo.tsx's caption translations for non-EN/ES
        locales on the app-tutorial page.
      */}
      <Composition
        id="BslShowcaseNarratedEN"
        component={AppTutorialNarrated}
        durationInFrames={INTRO_FRAMES + bslShowcaseClips.length * CLIP_FRAMES + OUTRO_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          layout: [],
          narration: bslNarrationEn,
          locale: 'en' as const,
          introTitle: 'BSL On Tour',
          introSubtitle: 'Powered by HASHPASS',
          outroTitle: 'Get your pass',
          outroSubtitle: 'hashpass.tech/attending/bsl',
        }}
        calculateMetadata={async () => {
          const layout = await layoutClips(bslShowcaseClips);
          return {
            durationInFrames: INTRO_FRAMES + layout.totalDuration + OUTRO_FRAMES,
            props: {
              layout: layout.items,
              narration: bslNarrationEn,
              locale: 'en' as const,
              introTitle: 'BSL On Tour',
              introSubtitle: 'Powered by HASHPASS',
              outroTitle: 'Get your pass',
              outroSubtitle: 'hashpass.tech/attending/bsl',
            },
          };
        }}
      />
      <Composition
        id="BslShowcaseNarratedES"
        component={AppTutorialNarrated}
        durationInFrames={INTRO_FRAMES + bslShowcaseClips.length * CLIP_FRAMES + OUTRO_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          layout: [],
          narration: bslNarrationEs,
          locale: 'es' as const,
          introTitle: 'BSL On Tour',
          introSubtitle: 'Con tecnología de HASHPASS',
          outroTitle: 'Consigue tu pase',
          outroSubtitle: 'hashpass.tech/attending/bsl',
        }}
        calculateMetadata={async () => {
          const layout = await layoutClips(bslShowcaseClips);
          return {
            durationInFrames: INTRO_FRAMES + layout.totalDuration + OUTRO_FRAMES,
            props: {
              layout: layout.items,
              narration: bslNarrationEs,
              locale: 'es' as const,
              introTitle: 'BSL On Tour',
              introSubtitle: 'Con tecnología de HASHPASS',
              outroTitle: 'Consigue tu pase',
              outroSubtitle: 'hashpass.tech/attending/bsl',
            },
          };
        }}
      />
    </>
  );
};
