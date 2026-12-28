import { allInvoices } from '../db/client.js';

export function totalFor(customer) {
  return allInvoices()
    .filter((invoice) => invoice.customer === customer)
    .reduce((sum, invoice) => sum + invoice.cents, 0);
}
