import { rupees } from '../dom';

/** A "Back"-style button handled by each panel's `back` action. */
export const backButton = (label = 'Back') =>
  `<button class="btn" data-do="back">${label}</button>`;

/** One label and amount line of a money table. */
export const moneyRow = (label: string, value: number) =>
  `<tr><td>${label}</td><td>${rupees(value)}</td></tr>`;
