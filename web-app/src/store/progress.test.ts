import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Capacitor } from '@capacitor/core';
import { useProgressStore } from './progress';

describe('lokalni napredak', () => {
  beforeEach(() => useProgressStore.getState().reset());
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('dodeljuje jednu zvezdicu samo jednom po slovu', () => {
    useProgressStore.getState().learnLetter('А');
    useProgressStore.getState().learnLetter('А');
    expect(useProgressStore.getState().profile.learnedLetters).toEqual(['А']);
    expect(useProgressStore.getState().profile.stars).toBe(1);
  });

  it('dodeljuje jednu zvezdicu samo jednom po naučenom broju', () => {
    useProgressStore.getState().learnNumber(3);
    useProgressStore.getState().learnNumber(3);
    expect(useProgressStore.getState().profile.learnedNumbers).toEqual([3]);
    expect(useProgressStore.getState().profile.stars).toBe(1);
  });

  it('nagrađuje završeni nivo čitanja samo jednom', () => {
    useProgressStore.getState().completeReading('prica-sova');
    useProgressStore.getState().completeReading('prica-sova');
    expect(useProgressStore.getState().profile.completedReading).toEqual(['prica-sova']);
    expect(useProgressStore.getState().profile.stars).toBe(1);
  });

  it('pamti mesto slušanja bajke po profilu', () => {
    useProgressStore.getState().setStoryBookmark('zmaj-4-6', 3);
    expect(useProgressStore.getState().profile.storyBookmarks['zmaj-4-6']).toBe(3);
  });

  it('dnevni izazov daje tri zvezdice samo jednom dnevno', () => {
    useProgressStore.getState().completeDailyChallenge('2026-07-26');
    useProgressStore.getState().completeDailyChallenge('2026-07-26');
    expect(useProgressStore.getState().profile.completedDailyChallenges).toEqual(['2026-07-26']);
    expect(useProgressStore.getState().profile.stars).toBe(3);
  });

  it('čuva roditeljski nivo težine po profilu', () => {
    useProgressStore.getState().setDifficulty('challenge');
    expect(useProgressStore.getState().profile.difficulty).toBe('challenge');
  });

  it('podrazumevano isključuje anonimnu statistiku i čuva roditeljsku odluku', () => {
    expect(useProgressStore.getState().analyticsConsent).toBe(false);
    useProgressStore.getState().setAnalyticsConsent(true);
    expect(useProgressStore.getState().analyticsConsent).toBe(true);
  });

  it('šalje aktivaciju tek kada je igra stvarno završena uz pristanak', async () => {
    sessionStorage.clear();
    vi.stubEnv('VITE_SLOVOLOV_GROWTH_RELAY_URL', 'https://slovolov-growth-relay.onrender.com');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 202 })));
    useProgressStore.getState().completeGame('no-consent');
    expect(fetch).not.toHaveBeenCalled();

    useProgressStore.getState().setAnalyticsConsent(true);
    useProgressStore.getState().completeGame('first-consented-game');
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    useProgressStore.getState().completeGame('first-consented-game');
    useProgressStore.getState().completeGame('second-consented-game');
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(vi.mocked(fetch).mock.calls.map((call) => JSON.parse(String(call[1]?.body)).event_name)).toEqual(['visitor', 'activation']);
  });

  it('podržava više lokalnih profila', () => {
    useProgressStore.getState().grantFamilyAccess('store');
    useProgressStore.getState().addProfile('Лука', '🐉');
    expect(useProgressStore.getState().profiles).toHaveLength(2);
    expect(useProgressStore.getState().profile.name).toBe('Лука');
  });

  it('čuva uneto ime i omogućava kasniju promenu imena', () => {
    useProgressStore.getState().grantFamilyAccess('store');
    expect(useProgressStore.getState().addProfile('  Лука  ', '🐉')).toBe(true);
    const profileId = useProgressStore.getState().profile.id;

    expect(useProgressStore.getState().profile.name).toBe('Лука');
    expect(useProgressStore.getState().renameProfile(profileId, '  Лазар  ')).toBe(true);
    expect(useProgressStore.getState().profile.name).toBe('Лазар');
  });

  it('ne prihvata prazno ime deteta', () => {
    expect(useProgressStore.getState().addProfile('   ', '🐉')).toBe(false);
    expect(useProgressStore.getState().profiles).toHaveLength(1);
    expect(useProgressStore.getState().renameProfile('local-child', '')).toBe(false);
    expect(useProgressStore.getState().profile.name).toBe('Мила');
  });

  it('ograničava drugi profil samo u store izdanju bez porodičnog prava', () => {
    vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('ios');
    vi.stubEnv('VITE_IOS_PREMIUM_ENABLED', 'true');
    expect(useProgressStore.getState().addProfile('Лука', '🐉')).toBe(false);
    useProgressStore.getState().grantFamilyAccess('store');
    expect(useProgressStore.getState().addProfile('Лука', '🐉')).toBe(true);
  });

  it('dozvoljava preimenovanje postojećeg profila i bez Premium-a', () => {
    vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('android');
    vi.stubEnv('VITE_COMMERCE_ENABLED', 'true');
    expect(useProgressStore.getState().renameProfile('local-child', 'Luka')).toBe(true);
    expect(useProgressStore.getState().profile.name).toBe('Luka');
  });

  it('lokalno pamti tačnost, vreme učenja i postavke pristupačnosti', () => {
    const store = useProgressStore.getState();

    store.recordSkillAttempt('letter:А', false);
    store.recordSkillAttempt('letter:А', true);
    store.addLearningSeconds(95);
    store.setAccessibility({
      reducedMotion: true,
      highContrast: true,
      largeText: true,
      dyslexiaFriendly: true
    });

    const state = useProgressStore.getState();
    expect(state.profile.skillStats['letter:А']).toMatchObject({ attempts: 2, successes: 1 });
    expect(state.profile.learningSeconds).toBe(95);
    expect(state.accessibility).toEqual({
      reducedMotion: true,
      highContrast: true,
      largeText: true,
      dyslexiaFriendly: true
    });
  });

  it('čuva kreativni rad bez mreže i nagrađuje završenu adaptivnu lekciju samo jednom', () => {
    const store = useProgressStore.getState();

    store.saveCreation('Мој змај лети изнад шуме.');
    store.completeLearningPath('2026-07-27');
    store.completeLearningPath('2026-07-27');

    const profile = useProgressStore.getState().profile;
    expect(profile.savedCreations).toContain('Мој змај лети изнад шуме.');
    expect(profile.completedLearningPaths).toEqual(['2026-07-27']);
    expect(profile.stars).toBe(3);
  });

  it('porodično otključavanje je globalno za sve profile i reset napretka ga ne briše', () => {
    expect(useProgressStore.getState().familyAccess.isUnlocked).toBe(false);
    useProgressStore.getState().grantFamilyAccess('store');
    useProgressStore.getState().addProfile('Лука', '🐉');
    expect(useProgressStore.getState().familyAccess).toMatchObject({
      isUnlocked: true,
      source: 'store'
    });
    useProgressStore.getState().resetLearningProgress();
    expect(useProgressStore.getState().familyAccess.isUnlocked).toBe(true);
  });
});
