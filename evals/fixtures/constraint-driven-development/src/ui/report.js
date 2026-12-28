import { allInvoices } from '../db/client.js';

export function report() {
  return allInvoices().map((invoice) => `${invoice.id}: ${invoice.customer}`).join('\n');
}
