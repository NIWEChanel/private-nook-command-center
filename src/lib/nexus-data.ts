import type { Attachment } from './nexus-attachments';
export type Module = 'finance' | 'tasks' | 'budget' | 'portfolio' | 'notes' | 'goals' | 'invoices';
export type RecordData = { attachments?: Attachment[]; amount?: number; currency?: string; type?: string; date?: string; status?: string; priority?: string; notes?: string; hours?: number; spent?: number; pair?: string; lot?: number; entry?: number; exit?: number; strategy?: string; emotion?: string; url?: string; tags?: string; target?: number; recurring?: string };
export type NexusRecord = { id: string; module: string; title: string; category: string; data: RecordData; hidden: boolean; encrypted: string | null; deleted_at: string | null };
export const money = (n: number, currency = 'USD') => new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n);
export function totals(records: NexusRecord[], month: string, currency: string) {
  const finance = records.filter(r => r.module === 'finance' && !r.hidden && !r.deleted_at && r.data.currency === currency && (r.data.date ?? '').startsWith(month));
  const income = finance.filter(r => r.data.type === 'income').reduce((sum,r) => sum + (r.data.amount ?? 0),0);
  const expense = finance.filter(r => r.data.type !== 'income').reduce((sum,r) => sum + (r.data.amount ?? 0),0);
  const hours = finance.reduce((sum,r) => sum + (r.data.hours ?? 0),0);
  return { income, expense, profit: income - expense, hours, hourly: hours > 0 ? income / hours : 0 };
}
export function isOverdue(record: NexusRecord, today: string) { return record.module === 'tasks' && record.data.status !== 'Done' && !!record.data.date && record.data.date < today; }
export function budgetWarning(record: NexusRecord, today: string) { const ratio = (record.data.spent ?? 0) / (record.data.amount || 1); const days = (Date.parse(record.data.date ?? '') - Date.parse(today)) / 86400000; return ratio >= .8 || (days >= 0 && days <= 3); }
