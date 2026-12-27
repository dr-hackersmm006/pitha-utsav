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
};
