/**
 * Fat–Protein Unit (FPU) insulin dose calculations.
 *
 * Implements the Warsaw / Pankowska method for estimating an extended
 * (dual-wave / square-wave) bolus from dietary fat and protein, given the
 * user's Insulin-to-Carb Ratio (ICR).
 *
 * Glossary
 * --------
 * - ICR (Insulin-to-Carb Ratio): grams of carbohydrate covered by 1 unit of
 *   rapid-acting insulin. In this codebase the UI state is named `icr`; the
 *   `calcInsulinDose` parameter is historically misspelled `irc` — both mean ICR.
 * - FPU / fatProteinUnit: total kilocalories from fat and protein
 *   (fat × 9 kcal/g + protein × 4 kcal/g). Not yet divided into 100-kcal units.
 * - ckal: Fat–Protein Units expressed as 100-kcal blocks
 *   (`fatProteinUnit / 100`, rounded to 1 decimal). Naming follows the
 *   Warsaw / Pankowska spreadsheet convention.
 * - carbConversion: carbohydrate-equivalent grams derived from FPU
 *   (10 g carbohydrate per 100 kcal of fat+protein energy, rounded to nearest integer).
 * - insulinDose: rapid-acting insulin units for the fat/protein portion
 *   (`carbConversion / ICR`, rounded to 1 decimal place).
 * - duration: suggested extended-bolus length in hours, tiered by `ckal`.
 *
 * Empty string (`""`) is the sentinel used throughout for "no valid result"
 * (mirroring the original spreadsheet IFS branches that return blank cells).
 */

/**
 * Calculate total kilocalories from fat and protein (the raw FPU energy total).
 *
 * Formula (kcal): `(fat_g × 9) + (protein_g × 4)`.
 *
 * Spreadsheet equivalent: `[B5] = IF(B1>0, ((B1*9)+(B2*4)), "")`
 *
 * @param {number|string} fat - Fat in grams.
 * @param {number|string} protein - Protein in grams.
 * @returns {number|""} Total kilocalories from fat + protein, or `""` when
 *   `fat <= 0` (edge case: missing/non-positive fat yields no result).
 */
export const calcFatProteinUnit = (fat, protein) => {
  // Edge case: non-positive fat → blank (matches spreadsheet IF(B1>0, …, ""))
  if (fat <= 0) return "";

  return fat * 9 + protein * 4;
};

/**
 * Convert the raw FPU kilocalorie total into 100-kcal Fat–Protein Units (`ckal`).
 *
 * Formula: `round(fatProteinUnit / 100, 1 decimal place)`.
 *
 * Spreadsheet equivalent:
 * `[B7] = IFS(B5="", "", B5>0, ROUND(B5/100, 1))`
 *
 * @param {number|""} fatProteinUnit - Output of {@link calcFatProteinUnit}
 *   (total kcal from fat + protein).
 * @returns {number|""} Fat–Protein Units as 100-kcal blocks (`ckal`), or `""`
 *   when `fatProteinUnit` is blank or not greater than 0.
 */
export const calcCKal = (fatProteinUnit) => {
  if (fatProteinUnit === "") return "";

  if (fatProteinUnit > 0) {
    // Round to 1 decimal place (Warsaw / Pankowska 100-kcal FPU count)
    // return Math.round(fatProteinUnit / 100).toFixed(1);
    return Number((fatProteinUnit / 100).toFixed(1));
  }

  return "";
};

/**
 * Convert the raw FPU kilocalorie total into a carbohydrate-equivalent (grams).
 *
 * Convention: 10 g carbohydrate equivalent per 100 kcal of fat+protein energy,
 * i.e. `round(fatProteinUnit / 10)` to the nearest integer.
 *
 * Spreadsheet equivalent:
 * `[B9] = IFS(B5="", "", B5>0, ROUND(B5/10, 0))`
 *
 * @param {number|""} fatProteinUnit - Output of {@link calcFatProteinUnit}
 *   (total kcal from fat + protein).
 * @returns {string|""} Carbohydrate-equivalent grams as an integer string
 *   (from `Number#toFixed()` with no fraction digits), or `""` when
 *   `fatProteinUnit` is blank or not greater than 0.
 */
export const calcCarbConversion = (fatProteinUnit) => {
  if (fatProteinUnit === "") return "";

  if (fatProteinUnit > 0) {
    // Round to nearest integer gram of carbohydrate equivalent
    return Math.round(fatProteinUnit / 10).toFixed();
  }

  return "";
};

/**
 * Calculate the rapid-acting insulin dose (units) for the fat/protein portion.
 *
 * Formula: `round(carbConversion / ICR, 1 decimal place)`.
 *
 * Spreadsheet equivalent:
 * `[B11] = IFS(AND(B3="", B9=""), "", AND(B3>0, B9>0), ROUND(B9/B3, 1))`
 *
 * @param {number|string} irc - Insulin-to-Carb Ratio (ICR): grams of carbohydrate
 *   covered by 1 unit of rapid-acting insulin. Parameter name `irc` is a
 *   historical typo for `icr`; do not rename without a coordinated refactor.
 * @param {number|string|""} carbConversion - Carbohydrate-equivalent grams from
 *   {@link calcCarbConversion}.
 * @returns {number|""} Insulin dose in units (1 decimal), or `""` when either
 *   input is blank, or when `ICR <= 0` / `carbConversion <= 0` (edge cases).
 */
export const calcInsulinDose = (irc, carbConversion) => {
  if (irc === "" || carbConversion === "") return "";

  // Edge case: ICR or carb conversion not positive → blank
  if (irc > 0 && carbConversion > 0) {
    // Round to 1 decimal place
    // return Math.round(carbConversion / irc).toFixed(1);
    return Number((carbConversion / irc).toFixed(1));
  }

  return "";
};

/**
 * Suggest extended-bolus duration in hours from the 100-kcal FPU count (`ckal`).
 *
 * Duration tiers (Warsaw / Pankowska method):
 * - `1 ≤ ckal < 2` → 3 hours
 * - `2 ≤ ckal < 3` → 4 hours
 * - `3 ≤ ckal < 4` → 5 hours
 * - `ckal ≥ 4`     → 8 hours
 *
 * Spreadsheet equivalent:
 * `[B13] = IFS(B7="", "", B7>4, "8", AND(B7>=3,B7<4), "5",
 *              AND(B7>=2,B7<3), "4", AND(B7>=1,B7<2), "3")`
 *
 * Note: the spreadsheet uses `B7>4` for the top tier; this implementation uses
 * `ckal >= 4`, so a value of exactly 4 returns 8 hours here.
 *
 * @param {number|""} cKal - 100-kcal Fat–Protein Units from {@link calcCKal}.
 * @returns {number|""} Duration in hours, or `""` when `cKal` is blank or
 *   `ckal < 1` (below the lowest duration tier).
 */
export const calcDuration = (cKal) => {
  if (cKal === "") return "";

  if (cKal >= 4) return 8;

  if (cKal >= 3 && cKal < 4) return 5;

  if (cKal >= 2 && cKal < 3) return 4;

  if (cKal >= 1 && cKal < 2) return 3;

  // Edge case: ckal < 1 → no suggested extended-bolus duration
  return "";
};
