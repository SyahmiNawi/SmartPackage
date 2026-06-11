/**
 * StorageChargeService — pure functions, no side effects.
 *
 * Tiered pricing per locker size:
 *   Days  1–5  : 1× base rate
 *   Days  6–10 : 2× base rate
 *   Days 11+   : 3× base rate
 *
 * Base daily rates (USD):
 *   Small  $1 / day
 *   Medium $2 / day
 *   Large  $3 / day
 */

const DAILY_RATES = {
  small: 1,
  medium: 2,
  large: 3,
};

/**
 * Calculates the total storage charge for a package.
 *
 * @param {string} packageSize - 'small' | 'medium' | 'large'
 * @param {number} days        - number of days the package stayed in the locker
 * @returns {number}           - total charge in USD
 */
function calculateCharge(packageSize, days) {
  const baseRate = DAILY_RATES[packageSize];
  if (baseRate === undefined) {
    throw new Error(`Unknown package size: "${packageSize}"`);
  }
  if (days < 0) {
    throw new Error('Days cannot be negative');
  }

  const tier1Days = Math.min(days, 5);
  const tier2Days = Math.min(Math.max(days - 5, 0), 5);
  const tier3Days = Math.max(days - 10, 0);

  return tier1Days * baseRate
    + tier2Days * baseRate * 2
    + tier3Days * baseRate * 3;
}

module.exports = { calculateCharge, DAILY_RATES };
