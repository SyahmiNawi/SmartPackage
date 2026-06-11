const { calculateCharge, DAILY_RATES } = require('../../src/services/StorageChargeService');

describe('StorageChargeService', () => {
  describe('calculateCharge', () => {
    // ── Zero days ────────────────────────────────────────────────────────────
    it('returns 0 for 0 days regardless of size', () => {
      expect(calculateCharge('small', 0)).toBe(0);
      expect(calculateCharge('medium', 0)).toBe(0);
      expect(calculateCharge('large', 0)).toBe(0);
    });

    // ── Tier 1: days 1–5 at 1× base rate ────────────────────────────────────
    it('charges 1× base rate for 1 day (small = $1)', () => {
      expect(calculateCharge('small', 1)).toBe(1);
    });

    it('charges 1× base rate for 5 days (small = $5)', () => {
      expect(calculateCharge('small', 5)).toBe(5);
    });

    it('charges correct base rates for medium and large on day 1', () => {
      expect(calculateCharge('medium', 1)).toBe(DAILY_RATES.medium);
      expect(calculateCharge('large', 1)).toBe(DAILY_RATES.large);
    });

    // ── Tier 2: days 6–10 at 2× base rate ───────────────────────────────────
    it('charges 2× base rate for day 6 (small: 5×$1 + 1×$2 = $7)', () => {
      expect(calculateCharge('small', 6)).toBe(7);
    });

    it('charges correctly for 10 days (small: 5×$1 + 5×$2 = $15)', () => {
      expect(calculateCharge('small', 10)).toBe(15);
    });

    // ── Tier 3: days 11+ at 3× base rate ────────────────────────────────────
    it('charges 3× base rate for day 11 (small: 5+10+3 = $18)', () => {
      expect(calculateCharge('small', 11)).toBe(18);
    });

    it('charges correctly for 15 days (small: 5+10+15 = $30)', () => {
      // Tier1: 5×1=5, Tier2: 5×2=10, Tier3: 5×3=15 → total $30
      expect(calculateCharge('small', 15)).toBe(30);
    });

    it('charges correctly for medium over 11 days', () => {
      // base=2, Tier1: 5×2=10, Tier2: 5×4=20, Tier3: 1×6=6 → $36
      expect(calculateCharge('medium', 11)).toBe(36);
    });

    it('charges correctly for large over 11 days', () => {
      // base=3, Tier1: 5×3=15, Tier2: 5×6=30, Tier3: 1×9=9 → $54
      expect(calculateCharge('large', 11)).toBe(54);
    });

    // ── Error cases ──────────────────────────────────────────────────────────
    it('throws for an unknown package size', () => {
      expect(() => calculateCharge('xl', 1)).toThrow('Unknown package size: "xl"');
    });

    it('throws for negative days', () => {
      expect(() => calculateCharge('small', -1)).toThrow('Days cannot be negative');
    });
  });
});
