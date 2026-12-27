/** Global tuning values. Balance the game here. */
export const CONFIG = {
  width: 1280,
  height: 720,
  startMoney: 500,
  daySeconds: 150,
  closingGraceSeconds: 40,
  /** Rush windows as fractions of the day. */
  rushes: [
    { from: 0.22, to: 0.4, name: 'Lunch rush' },
    { from: 0.66, to: 0.86, name: 'Evening rush' },
  ],
  openingHour: 10,
  closingHour: 21,
  /** Seconds before a finished pitha turns cold, then stale. */
  coldAfter: 55,
  staleAfter: 120,
  rent: 80,
  utilitiesPerBurner: 12,
  maintenancePerUpgrade: 5,
  otherExpenses: 15,
  /** Cost inflation per festival year. */
  inflation: 0.1,

  // Customers
  /** Seconds before the first guest of a day arrives. */
  firstArrival: 2.5,
  /** Base and shortest gap between arrivals, in seconds. */
  arrivalGap: 15,
  minArrivalGap: 5,
  /** Arrival gaps are multiplied by this during a rush. */
  rushGapFactor: 0.62,
  /** Price above fair value (as a ratio) at which guests may walk away. */
  priceTolerance: 1.2,

  // Cooking
  /** Fraction of a stage after which acting counts as early instead of ignored. */
  earlyFrom: 0.7,
  /** Seconds of the "perfect" and "late" windows, plus the gain per brass level. */
  perfectWindow: 3,
  lateWindow: 4,
  brassPerfectBonus: 0.9,
  brassLateBonus: 1.4,
};
