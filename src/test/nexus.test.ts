import {describe,it,expect} from 'vitest';
import {totals,isOverdue,budgetWarning,type NexusRecord} from '@/lib/nexus-data';
const records: NexusRecord[] = [
 {id:'income',module:'finance',title:'Income',category:'Dev',data:{amount:12840,type:'income',currency:'USD',date:'2026-12-02'},hidden:false,encrypted:null,deleted_at:null},
 {id:'expense',module:'finance',title:'Expense',category:'IT',data:{amount:3460,type:'expense',currency:'USD',date:'2026-12-03'},hidden:false,encrypted:null,deleted_at:null},
 {id:'t2',module:'tasks',title:'Task',category:'Dev',data:{status:'To do',date:'2026-12-06'},hidden:false,encrypted:null,deleted_at:null},
 {id:'b2',module:'budget',title:'Budget',category:'IT',data:{amount:100,spent:80,date:'2026-12-10'},hidden:false,encrypted:null,deleted_at:null},
 {id:'b1',module:'budget',title:'Budget',category:'Forex',data:{amount:100,spent:10,date:'2026-12-31'},hidden:false,encrypted:null,deleted_at:null},
];
describe('NEXUS owner rules',()=>{
 it('calculates income less losses and expenses',()=>{expect(totals(records,'2026-12','USD')).toMatchObject({income:12840,expense:3460,profit:9380});});
 it('never mixes currencies',()=>{expect(totals(records,'2026-12','RWF').income).toBe(0);});
 it('excludes hidden finance from visible totals',()=>{expect(totals(records.map(r=>({...r,hidden:true})),'2026-12','USD').income).toBe(0);});
 it('does not mark completed tasks overdue',()=>{const r=records.find(x=>x.id==='t2')!; expect(isOverdue(r,'2026-12-07')).toBe(true); expect(isOverdue({...r,data:{...r.data,status:'Done'}},'2026-12-07')).toBe(false);});
 it('warns when 80 percent of a budget is used',()=>{const r=records.find(x=>x.id==='b2')!;expect(budgetWarning(r,'2026-12-01')).toBe(true);});
 it('warns when deadline is within 3 days',()=>{const r=records.find(x=>x.id==='b1')!;expect(budgetWarning(r,'2026-12-29')).toBe(true);expect(budgetWarning(r,'2026-12-15')).toBe(false);});
});
