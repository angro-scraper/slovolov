import { Capacitor } from '@capacitor/core';
import { describe, expect, it, vi } from 'vitest';
import {
  ANDROID_PREMIUM_MONTHLY_PRODUCT_ID,
  ANDROID_PREMIUM_TRIAL_OFFER_ID,
  FAMILY_PRODUCT_ID,
  IOS_PREMIUM_MONTHLY_PRODUCT_ID,
  createNativePurchaseGatewayWhenReady,
  createPurchaseManager,
  friendlyStoreMessage,
  purchaseOfferFromProduct,
  type PurchaseGateway
} from './purchases';

function gateway(overrides: Partial<PurchaseGateway> = {}): PurchaseGateway {
  return {
    initialize: vi.fn().mockResolvedValue({ available: true, owned: false, ownershipChecked: true, price: '3,99 €' }),
    purchase: vi.fn().mockResolvedValue({ state: 'cancelled' }),
    restore: vi.fn().mockResolvedValue({ owned: false, ownershipChecked: true }),
    ...overrides
  };
}

describe('Slovolov Premium pretplata', () => {
  it('koristi stabilan iOS subscription product ID', () => {
    expect(IOS_PREMIUM_MONTHLY_PRODUCT_ID).toBe('rs.slovolov.app.premium.monthly');
  });

  it('prikazuje cenu i probni period koje StoreKit stvarno vrati', () => {
    expect(purchaseOfferFromProduct({
      getOffer: () => ({ pricingPhases: [
        { price: '0,00 €', billingPeriod: 'P1W', paymentMode: 'FreeTrial' },
        { price: '3,99 €', billingPeriod: 'P1M', paymentMode: 'PayAsYouGo' }
      ] })
    }, false)).toEqual({ available: true, owned: false, ownershipChecked: true, price: '3,99 €', trialDays: 7 });
    expect(purchaseOfferFromProduct({
      getOffer: () => ({ pricingPhases: [{ price: '3,99 €', billingPeriod: 'P1M', paymentMode: 'PayAsYouGo' }] })
    }, false)).toEqual({ available: true, owned: false, ownershipChecked: true, price: '3,99 €' });
    expect(purchaseOfferFromProduct({ getOffer: () => ({ pricingPhases: [] }) }, false))
      .toMatchObject({ available: false, owned: false, retryable: true });
  });

  it('na Androidu bira aktivnu 7-dnevnu ponudu, a inače osnovni plan', () => {
    const platformSpy = vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('android');
    const trialOffer = { canPurchase: true, pricingPhases: [
      { price: '0,00 €', billingPeriod: 'P1W', paymentMode: 'FreeTrial' },
      { price: '3,99 €', billingPeriod: 'P1M', paymentMode: 'PayAsYouGo' }
    ] };
    const basePlan = { canPurchase: true, pricingPhases: [
      { price: '3,99 €', billingPeriod: 'P1M', paymentMode: 'PayAsYouGo' }
    ] };
    try {
      expect(purchaseOfferFromProduct({
        getOffer: (id) => id === ANDROID_PREMIUM_TRIAL_OFFER_ID ? trialOffer : basePlan
      }, false)).toMatchObject({ available: true, price: '3,99 €', trialDays: 7 });
      expect(ANDROID_PREMIUM_TRIAL_OFFER_ID)
        .toBe(`${ANDROID_PREMIUM_MONTHLY_PRODUCT_ID}@mesecno@trial-7-days`);

      expect(purchaseOfferFromProduct({
        getOffer: (id) => id === ANDROID_PREMIUM_TRIAL_OFFER_ID
          ? { ...trialOffer, canPurchase: false }
          : basePlan
      }, false)).toMatchObject({ available: true, price: '3,99 €' });
      expect(ANDROID_PREMIUM_MONTHLY_PRODUCT_ID).toBe(IOS_PREMIUM_MONTHLY_PRODUCT_ID);
    } finally {
      platformSpy.mockRestore();
    }
  });

  it('pretvara App Store grešku u poruku koju roditelj može da razume', () => {
    expect(friendlyStoreMessage('Product not found in AppStore. #400')).toMatch(/ponovite proveru/i);
    expect(friendlyStoreMessage('Product not found in AppStore. #400')).not.toContain('#400');
  });

  it('ne otključava sadržaj kada kupovina nije potvrđena', async () => {
    const syncAccess = vi.fn();
    const cancelled = createPurchaseManager(gateway(), syncAccess);
    expect(await cancelled.purchase()).toMatchObject({ state: 'cancelled' });
    const pending = createPurchaseManager(gateway({
      purchase: vi.fn().mockResolvedValue({ state: 'pending' })
    }), syncAccess);
    expect(await pending.purchase()).toMatchObject({ state: 'pending' });
    expect(syncAccess).not.toHaveBeenCalled();
  });

  it('otključava tek posle potvrđene kupovine', async () => {
    const syncAccess = vi.fn();
    const manager = createPurchaseManager(gateway({
      purchase: vi.fn().mockResolvedValue({ state: 'verified' })
    }), syncAccess);
    await manager.purchase();
    expect(syncAccess).toHaveBeenCalledWith(true);
  });

  it('pouzdana provera uključuje ili zaključava Premium prema StoreKit stanju', async () => {
    const syncAccess = vi.fn();
    const active = createPurchaseManager(gateway({
      initialize: vi.fn().mockResolvedValue({ available: true, owned: true, ownershipChecked: true })
    }), syncAccess);
    await active.initialize();
    expect(syncAccess).toHaveBeenCalledWith(true);

    syncAccess.mockClear();
    const expired = createPurchaseManager(gateway({
      initialize: vi.fn().mockResolvedValue({ available: true, owned: false, ownershipChecked: true })
    }), syncAccess);
    await expired.initialize();
    expect(syncAccess).toHaveBeenCalledWith(false);
  });

  it('ne zaključava tokom privremene StoreKit ili mrežne greške', async () => {
    const syncAccess = vi.fn();
    const manager = createPurchaseManager(gateway({
      initialize: vi.fn().mockResolvedValue({ available: false, owned: false, ownershipChecked: false }),
      restore: vi.fn().mockResolvedValue({ owned: false, ownershipChecked: false, message: 'Privremena greška' })
    }), syncAccess);
    await manager.initialize();
    await manager.restore();
    expect(syncAccess).not.toHaveBeenCalled();
  });

  it('vraćanje sinhronizuje i pronađenu pretplatu i pouzdano odsutnu pretplatu', async () => {
    const syncAccess = vi.fn();
    const restored = createPurchaseManager(gateway({
      restore: vi.fn().mockResolvedValue({ owned: true, ownershipChecked: true })
    }), syncAccess);
    expect(await restored.restore()).toMatchObject({ owned: true, ownershipChecked: true });
    expect(syncAccess).toHaveBeenCalledWith(true);

    syncAccess.mockClear();
    const missing = createPurchaseManager(gateway({
      restore: vi.fn().mockResolvedValue({ owned: false, ownershipChecked: true })
    }), syncAccess);
    await missing.restore();
    expect(syncAccess).toHaveBeenCalledWith(false);
  });

  it('sinhronizuje kasnije StoreKit događaje, uključujući pouzdano isteklo pravo', () => {
    const syncAccess = vi.fn();
    let ownershipListener: ((owned: boolean) => void) | undefined;
    const manager = createPurchaseManager(gateway({
      subscribeOwnership: (listener) => {
        ownershipListener = listener;
        return () => undefined;
      }
    }), syncAccess);
    manager.subscribeOwnership();
    ownershipListener?.(true);
    ownershipListener?.(false);
    expect(syncAccess.mock.calls).toEqual([[true], [false]]);
  });

  it('čeka iOS deviceready umesto da trajno zapamti web gateway', async () => {
    const platformSpy = vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('ios');
    vi.stubGlobal('CdvPurchase', undefined);
    let receiptsReady: (() => void) | undefined;
    const product = {
      pricing: { price: '3,99 €' },
      getOffer: () => ({ pricingPhases: [
        { price: '0,00 €', billingPeriod: 'P1W', paymentMode: 'FreeTrial' },
        { price: '3,99 €', billingPeriod: 'P1M', paymentMode: 'PayAsYouGo' }
      ] })
    };
    const whenApi = {
      receiptsReady: vi.fn((listener: () => void) => { receiptsReady = listener; return whenApi; }),
      receiptUpdated: vi.fn(() => whenApi),
      approved: vi.fn(() => whenApi)
    };
    const store = {
      register: vi.fn(),
      initialize: vi.fn(async () => { queueMicrotask(() => receiptsReady?.()); return []; }),
      update: vi.fn().mockResolvedValue(undefined),
      get: vi.fn(() => product),
      owned: vi.fn(() => false),
      when: vi.fn(() => whenApi),
      off: vi.fn(),
      order: vi.fn(),
      restorePurchases: vi.fn(),
      minTimeBetweenUpdates: 600_000
    };
    try {
      const native = createNativePurchaseGatewayWhenReady(1_000);
      const initializing = native.initialize();
      vi.stubGlobal('CdvPurchase', {
        Platform: { APPLE_APPSTORE: 'ios-appstore' },
        ProductType: { PAID_SUBSCRIPTION: 'paid subscription' },
        ErrorCode: { PAYMENT_CANCELLED: 1 },
        store
      });
      document.dispatchEvent(new Event('deviceready'));
      await expect(initializing).resolves.toMatchObject({ available: true, price: '3,99 €', trialDays: 7 });
      expect(store.initialize).toHaveBeenCalledTimes(1);
      expect(store.register).toHaveBeenCalledWith(expect.arrayContaining([
        expect.objectContaining({
          id: IOS_PREMIUM_MONTHLY_PRODUCT_ID,
          type: 'paid subscription',
          platform: 'ios-appstore'
        })
      ]));
    } finally {
      vi.unstubAllGlobals();
      platformSpy.mockRestore();
    }
  });

  it('registruje Android mesečnu pretplatu i čuva pristup za raniji jednokratni paket', async () => {
    const platformSpy = vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('android');
    vi.stubGlobal('CdvPurchase', {
      Platform: { GOOGLE_PLAY: 'google-play' },
      ProductType: { PAID_SUBSCRIPTION: 'paid subscription', NON_CONSUMABLE: 'non-consumable' },
      ErrorCode: { PAYMENT_CANCELLED: 1 },
      store: {
        register: vi.fn(),
        initialize: vi.fn(async () => []),
        update: vi.fn().mockResolvedValue(undefined),
        get: vi.fn(() => ({ getOffer: () => undefined })),
        owned: vi.fn(({ id }: { id: string }) => id === FAMILY_PRODUCT_ID),
        when: vi.fn(() => ({
          receiptsReady: (listener: () => void) => { queueMicrotask(listener); return { receiptUpdated: () => ({ approved: () => ({}) }) }; },
          receiptUpdated: () => ({ approved: () => ({}) }),
          approved: () => ({})
        })),
        off: vi.fn(),
        order: vi.fn(),
        restorePurchases: vi.fn(),
        minTimeBetweenUpdates: 600_000
      }
    });
    const store = (globalThis as typeof globalThis & { CdvPurchase: { store: Record<string, unknown> } }).CdvPurchase.store;
    try {
      const native = createNativePurchaseGatewayWhenReady(1_000);
      const offer = await native.initialize();
      expect(store.register).toHaveBeenCalledWith(expect.arrayContaining([
        expect.objectContaining({
          id: ANDROID_PREMIUM_MONTHLY_PRODUCT_ID,
          type: 'paid subscription',
          platform: 'google-play'
        }),
        expect.objectContaining({
          id: FAMILY_PRODUCT_ID,
          type: 'non-consumable',
          platform: 'google-play'
        })
      ]));
      expect(offer.owned).toBe(true);
    } finally {
      vi.unstubAllGlobals();
      platformSpy.mockRestore();
    }
  });
});
