export type Module = 'finance' | 'tasks' | 'budget' | 'portfolio' | 'notes' | 'goals' | 'invoices';
export type RecordData = { amount?: number; currency?: string; type?: string; date?: string; status?: string; priority?: string; notes?: string; hours?: number; spent?: number; pair?: string; lot?: number; entry?: number; exit?: number; strategy?: string; emotion?: string; url?: string; tags?: string; target?: number; recurring?: string };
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
export const demoRecords: NexusRecord[] = [
  ...[
    ['Web application development','Dev',4800,'income','2026-12-02',48],
    ['EUR/USD · London session','Forex',2450,'income','2026-12-04',18],
    ['Network infrastructure setup','IT',1840,'income','2026-12-05',20],
    ['Brand consulting','Other',1200,'income','2026-12-03',10],
    ['Client milestone payment','Dev',2550,'income','2026-12-06',22],
    ['Equipment & subscriptions','IT',1280,'expense','2026-12-03',0],
    ['GBP/USD · Stop loss','Forex',680,'loss','2026-12-04',0],
    ['Operating expenses','Other',1500,'expense','2026-12-06',0],
  ].map((a,i) => ({id:`f${i}`,module:'finance',title:String(a[0]),category:String(a[1]),data:{amount:Number(a[2]),type:String(a[3]),date:String(a[4]),hours:Number(a[5]),currency:'USD'},hidden:false,encrypted:null,deleted_at:null})),
  ...[
    ['Deploy client dashboard','Dev','High','2026-12-07','In progress'],
    ['Review London session trades','Forex','Medium','2026-12-07','To do'],
    ['Complete office network audit','IT','High','2026-12-06','To do'],
    ['Send invoice to Acme Studio','Dev','Medium','2026-12-08','To do'],
  ].map((a,i)=>({id:`t${i}`,module:'tasks',title:String(a[0]),category:String(a[1]),data:{priority:String(a[2]),date:String(a[3]),status:String(a[4])},hidden:false,encrypted:null,deleted_at:null})),
  {id:'b1',module:'budget',title:'Trading capital',category:'Forex',data:{amount:5000,spent:3200,currency:'USD',date:'2026-12-31'},hidden:false,encrypted:null,deleted_at:null},
  {id:'b2',module:'budget',title:'Workspace upgrade',category:'IT',data:{amount:1500,spent:1240,currency:'USD',date:'2026-12-10'},hidden:false,encrypted:null,deleted_at:null},
  {id:'p1',module:'portfolio',title:'Client analytics platform',category:'Dev',data:{notes:'A real-time business analytics dashboard. React · TypeScript · PostgreSQL',status:'Active',amount:4800,currency:'USD'},hidden:false,encrypted:null,deleted_at:null},
  {id:'n1',module:'notes',title:'Trading rules: protect the downside',category:'Forex',data:{notes:'Risk no more than 1% per trade. Stop after two consecutive losses. Journal every entry before the next session.',tags:'discipline, risk'},hidden:false,encrypted:null,deleted_at:null},
];
