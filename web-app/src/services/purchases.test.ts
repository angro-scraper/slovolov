import { Capacitor } from '@capacitor/core';
import { describe, expect, it, vi } from 'vitest';
import {
  GOOGLE_PLAY_PREMIUM_MONTHLY_PRODUCT_ID,
  IOS_PREMIUM_MONTHLY_PRODUCT_ID,
  createDefaultPurchaseGateway,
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

  it('koristi aktivnu Google Play pretplatu kao subscription, ne stari jednokratni SKU', () => {
    expect(GOOGLE_PLAY_PREMIUM_MONTHLY_PRODUCT_ID).toBe('rs.slovolov.app.premium.monthly');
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

  it('pretvara App Store grešku u poruku koju roditelj može da razume', () => {
    expect(friendlyStoreMessage('Product not found in AppStore. #400')).toMatch(/ponovite proveru/i);
    expect(friendlyStoreMessage('Product not found in AppStore. #400')).not.toContain('#400');
  });

  it('web fallback tačno objašnjava da se Premium kupuje u iOS ili Android aplikaciji', async () => {
    vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('web');
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(false);
    const offer = await createDefaultPurchaseGateway().initialize();
    expect(offer.available).toBe(false);
    expect(offer.reason).toMatch(/samo u instaliranoj iOS ili Android aplikaciji/i);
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
        ProductType: { PAID_SUBSCRIPTION: 'paid subscription', NON_CONSUMABLE: 'non consumable' },
        ErrorCode: { PAYMENT_CANCELLED: 1 },
        store
      });
      document.dispatchEvent(new Event('deviceready'));
      await expect(initializing).resolves.toMatchObject({ available: true, price: '3,99 €', trialDays: 7 });
      expect(store.initialize).toHaveBeenCalledTimes(1);
      expect(store.register).toHaveBeenCalledWith(expect.objectContaining({ id: IOS_PREMIUM_MONTHLY_PRODUCT_ID }));
      expect(store.register).toHaveBeenCalledWith(expect.objectContaining({ type: 'paid subscription' }));
    } finally {
      vi.unstubAllGlobals();
      platformSpy.mockRestore();
    }
  });

  it('registruje Google Play Premium SKU sa tipom PAID_SUBSCRIPTION', async () => {
    vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('android');
    vi.stubGlobal('CdvPurchase', undefined);
    let premiumOwned = false;
    let legacyOwned = true;
    let receiptsReady: (() => void) | undefined;
    const whenApi = {
      receiptsReady: vi.fn((listener: () => void) => { receiptsReady = listener; return whenApi; }),
      receiptUpdated: vi.fn(() => whenApi),
      approved: vi.fn(() => whenApi)
    };
    const basePlanOffer = {
      id: `${GOOGLE_PLAY_PREMIUM_MONTHLY_PRODUCT_ID}@mesecno`,
      pricingPhases: [{ price: '3,99 €', billingPeriod: 'P1M', paymentMode: 'PayAsYouGo' }]
    };
    const trialOffer = {
      id: `${GOOGLE_PLAY_PREMIUM_MONTHLY_PRODUCT_ID}@mesecno@trial-7-days`,
      pricingPhases: [
        { price: '0,00 €', billingPeriod: 'P1W', paymentMode: 'FreeTrial' },
        { price: '3,99 €', billingPeriod: 'P1M', paymentMode: 'PayAsYouGo' }
      ]
    };
    const product = {
      pricing: { price: '3,99 €' },
      offers: [basePlanOffer, trialOffer],
      getOffer: (id?: string) => id
        ? product.offers.find((offer) => offer.id === id)
        : product.offers.find((offer) => offer.id === basePlanOffer.id)
    };
    const store = {
      register: vi.fn(),
      initialize: vi.fn(async () => { queueMicrotask(() => receiptsReady?.()); return []; }),
      update: vi.fn().mockResolvedValue(undefined),
      get: vi.fn(() => product),
      owned: vi.fn((purchase: { id: string }) => purchase.id === 'slovolov_family_unlock' ? legacyOwned : premiumOwned),
      when: vi.fn(() => whenApi),
      off: vi.fn(),
      order: vi.fn(async () => { premiumOwned = true; return undefined; }),
      restorePurchases: vi.fn(),
      minTimeBetweenUpdates: 600_000
    };
    try {
      const native = createNativePurchaseGatewayWhenReady(1_000);
      const initializing = native.initialize();
      vi.stubGlobal('CdvPurchase', {
        Platform: { GOOGLE_PLAY: 'google-play' },
        ProductType: { PAID_SUBSCRIPTION: 'paid subscription', NON_CONSUMABLE: 'non consumable' },
        ErrorCode: { PAYMENT_CANCELLED: 1 },
        store
      });
      document.dispatchEvent(new Event('deviceready'));
      await expect(initializing).resolves.toMatchObject({ available: true, owned: true, price: '3,99 €', trialDays: 7 });
      expect(store.register).toHaveBeenCalledWith({
        id: GOOGLE_PLAY_PREMIUM_MONTHLY_PRODUCT_ID,
        type: 'paid subscription',
        platform: 'google-play'
      });
      expect(store.register).toHaveBeenCalledWith({
        id: 'slovolov_family_unlock',
        type: 'non consumable',
        platform: 'google-play'
      });
      legacyOwned = false;
      premiumOwned = false;
      await expect(native.purchase()).resolves.toEqual({ state: 'verified' });
      expect(store.order).toHaveBeenCalledWith(trialOffer);

      premiumOwned = false;
      product.offers = [basePlanOffer];
      await expect(native.initialize()).resolves.toMatchObject({ available: true, price: '3,99 €' });
      expect((await native.initialize()).trialDays).toBeUndefined();
      store.order.mockClear();
      await expect(native.purchase()).resolves.toEqual({ state: 'verified' });
      expect(store.order).toHaveBeenCalledWith(basePlanOffer);
    } finally {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    }
  });

  it('ne zaključava postojeći Premium ako restore završi pre učitavanja računa', async () => {
    vi.useFakeTimers();
    vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('android');
    const whenApi = {
      receiptsReady: vi.fn(() => whenApi),
      receiptUpdated: vi.fn(() => whenApi),
      approved: vi.fn(() => whenApi)
    };
    const store = {
      register: vi.fn(),
      initialize: vi.fn().mockResolvedValue([]),
      update: vi.fn().mockResolvedValue(undefined),
      get: vi.fn(() => ({
        pricing: { price: '3,99 €' },
        getOffer: () => ({ pricingPhases: [{ price: '3,99 €', paymentMode: 'PayAsYouGo' }] })
      })),
      owned: vi.fn(() => false),
      when: vi.fn(() => whenApi),
      off: vi.fn(),
      order: vi.fn(),
      restorePurchases: vi.fn().mockResolvedValue(undefined),
      minTimeBetweenUpdates: 600_000
    };
    vi.stubGlobal('CdvPurchase', {
      Platform: { GOOGLE_PLAY: 'google-play' },
      ProductType: { PAID_SUBSCRIPTION: 'paid subscription', NON_CONSUMABLE: 'non consumable' },
      ErrorCode: { PAYMENT_CANCELLED: 1 },
      store
    });
    try {
      const syncAccess = vi.fn();
      const manager = createPurchaseManager(createNativePurchaseGatewayWhenReady(1_000), syncAccess);
      const restoring = manager.restore();
      await vi.runAllTimersAsync();
      expect(await restoring).toMatchObject({ owned: false, ownershipChecked: false });
      expect(store.restorePurchases).toHaveBeenCalledOnce();
      expect(syncAccess).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
      vi.useRealTimers();
    }
  });
});
