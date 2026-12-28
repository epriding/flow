import { totalFor } from '../core/invoices.js';

export function summary(customer) {
  return `${customer} owes ${(totalFor(customer) / 100).toFixed(2)}`;
}
