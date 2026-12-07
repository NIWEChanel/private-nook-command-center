import {describe,it,expect} from 'vitest';
import {totals,isOverdue,budgetWarning,demoRecords} from '@/lib/nexus-data';
describe('NEXUS owner rules',()=>{
 it('calculates income less losses and expenses',()=>{expect(totals(demoRecords,'2026-12','USD')).toMatchObject({income:12840,expense:3460,profit:9380});});
 it('never mixes currencies',()=>{expect(totals(demoRecords,'2026-12','RWF').income).toBe(0);});
 it('excludes hidden finance from visible totals',()=>{expect(totals(demoRecords.map(r=>({...r,hidden:true})),'2026-12','USD').income).toBe(0);});
 it('does not mark completed tasks overdue',()=>{const r=demoRecords.find(x=>x.id==='t2')!; expect(isOverdue(r,'2026-12-07')).toBe(true); expect(isOverdue({...r,data:{...r.data,status:'Done'}},'2026-12-07')).toBe(false);});
 it('warns when 80 percent of a budget is used',()=>{const r=demoRecords.find(x=>x.id==='b2')!;expect(budgetWarning(r,'2026-12-01')).toBe(true);});
 it('warns when deadline is within 3 days',()=>{const r=demoRecords.find(x=>x.id==='b1')!;expect(budgetWarning(r,'2026-12-29')).toBe(true);expect(budgetWarning(r,'2026-12-15')).toBe(false);});
});
