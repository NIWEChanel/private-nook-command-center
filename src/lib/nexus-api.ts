import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { isOwner } from './nexus-access';
import { attachmentSchema } from './nexus-attachments';

async function ownerContext() {
 const {data,error}=await supabase.auth.getUser();
 if(error || !data.user || !isOwner(data.user)) throw new Error('Owner sign-in required.');
 return {supabase,userId:data.user.id};
}

const recordSchema=z.object({id:z.string().uuid().optional(),module:z.enum(['finance','tasks','budget','portfolio','notes','goals','invoices']),title:z.string().trim().min(1).max(200),category:z.string().max(50),data:z.object({attachments:z.array(attachmentSchema).max(5).optional(),amount:z.number().nonnegative().optional(),currency:z.enum(['USD','RWF']).optional(),type:z.enum(['income','expense','loss']).optional(),date:z.string().optional(),status:z.string().optional(),priority:z.string().optional(),notes:z.string().max(10000).optional(),hours:z.number().nonnegative().optional(),spent:z.number().nonnegative().optional(),pair:z.string().optional(),lot:z.number().nonnegative().optional(),entry:z.number().nonnegative().optional(),exit:z.number().nonnegative().optional(),strategy:z.string().optional(),emotion:z.string().optional(),url:z.string().optional(),tags:z.string().optional(),target:z.number().optional(),recurring:z.string().optional()}),hidden:z.boolean(),encrypted:z.string().nullable()});
export async function loadWorkspace(){
 const context=await ownerContext();
 const [records,profile,vault,audit]=await Promise.all([context.supabase.from('nexus_records').select('*').eq('user_id',context.userId).order('created_at',{ascending:false}).limit(1000),context.supabase.from('profiles').select('*').eq('id',context.userId).single(),context.supabase.from('nexus_vault').select('*').eq('user_id',context.userId).maybeSingle(),context.supabase.from('nexus_audit').select('*').eq('user_id',context.userId).order('created_at',{ascending:false}).limit(20)]);
 if(records.error || profile.error || vault.error || audit.error) throw new Error('Could not load your workspace. Please try again.');
 return {records:records.data,profile:profile.data,vault:vault.data,audit:audit.data};
}
export async function saveRecord(input:{data:z.input<typeof recordSchema>}){
 const data=recordSchema.parse(input.data);const context=await ownerContext();
 if(data.data.attachments?.some(file=>!file.path.startsWith(`${context.userId}/`) || file.encrypted)) throw new Error('Attachments must belong to the owner; encrypted files must stay in hidden records.');
 if(data.hidden && (!data.encrypted || data.title!=='Encrypted record' || Object.keys(data.data).length)) throw new Error('Hidden records must be encrypted before saving.');
 const payload={module:data.module,title:data.title,category:data.category,data:data.data,hidden:data.hidden,encrypted:data.encrypted,user_id:context.userId,updated_at:new Date().toISOString()};
 const result=data.id ? await context.supabase.from('nexus_records').update(payload).eq('id',data.id).eq('user_id',context.userId).select('id').single() : await context.supabase.from('nexus_records').insert(payload).select('id').single();
 if(result.error) throw new Error('Your record could not be saved.');
 await context.supabase.from('nexus_audit').insert({user_id:context.userId,action:data.id?'record.update':'record.create'});
 return {ok:true,id:result.data?.id};
}
const trashRecordSchema=z.object({id:z.string().uuid(),restore:z.boolean()});
export async function trashRecord(input:{data:z.input<typeof trashRecordSchema>}){
 const data=trashRecordSchema.parse(input.data);const context=await ownerContext();
 const {error}=await context.supabase.from('nexus_records').update({deleted_at:data.restore?null:new Date().toISOString()}).eq('id',data.id).eq('user_id',context.userId); if(error) throw new Error('Could not update trash.');
 await context.supabase.from('nexus_audit').insert({user_id:context.userId,action:data.restore?'record.restore':'record.delete'}); return {ok:true};
}
const saveProfileSchema=z.object({name:z.string().trim().min(1).max(80),accept:z.boolean()});
export async function saveProfile(input:{data:z.input<typeof saveProfileSchema>}){
 const data=saveProfileSchema.parse(input.data);const context=await ownerContext();
 const {error}=await context.supabase.from('profiles').update({display_name:data.name,...(data.accept?{terms_accepted_at:new Date().toISOString()}:{})}).eq('id',context.userId); if(error) throw new Error('Could not save profile.'); return {ok:true};
}
const createVaultSchema=z.object({salt:z.string(),verifier:z.string()});
export async function createVault(input:{data:z.input<typeof createVaultSchema>}){
 const data=createVaultSchema.parse(input.data);const context=await ownerContext();
 const {error}=await context.supabase.from('nexus_vault').insert({...data,user_id:context.userId}); if(error) throw new Error('Could not initialize vault.'); return {ok:true};
}
const logActivitySchema=z.object({action:z.enum(['vault.unlock','export','login'])});
export async function logActivity(input:{data:z.input<typeof logActivitySchema>}){
 const data=logActivitySchema.parse(input.data);const context=await ownerContext();await context.supabase.from('nexus_audit').insert({...data,user_id:context.userId});return {ok:true};}
export async function askAssistant({data}:{data:{question:string;month:string}}) {
 z.object({question:z.string().trim().min(1).max(2000),month:z.string()}).parse(data);
 await ownerContext();
 return {answer:'AI assistant is off. No records are sent to an AI service. Your workspace remains available without a private Lovable key.'};
}
