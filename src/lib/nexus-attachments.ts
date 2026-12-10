import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { isOwner } from './nexus-access';

export const ATTACHMENT_BUCKET = 'nexus-attachments';
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024 - 28;
export const ATTACHMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'text/plain', 'text/csv', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/zip'];
export const attachmentSchema = z.object({
  path: z.string().regex(/^[a-zA-Z0-9-]+\/[a-f0-9-]+$/),
  name: z.string().min(1).max(255), size: z.number().int().positive().max(MAX_ATTACHMENT_BYTES),
  type: z.enum(ATTACHMENT_TYPES as [string, ...string[]]), encrypted: z.boolean(),
});
export type Attachment = z.infer<typeof attachmentSchema>;

export function attachmentError(files: Pick<File, 'size' | 'type' | 'name'>[], existing = 0) {
  if (files.length + existing > 5) return 'Attach up to 5 files per record.';
  if (files.some(file => !file.size || file.size > MAX_ATTACHMENT_BYTES)) return 'Each file must be non-empty and smaller than 10 MB.';
  if (files.some(file => !ATTACHMENT_TYPES.includes(file.type))) return 'Use PDF, images, text, CSV, Word, Excel, or ZIP files.';
  if (files.some(file => file.name.length > 255)) return 'File names must be at most 255 characters.';
  return '';
}

async function ownerId() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !isOwner(data.user) || !data.user) throw new Error('Owner sign-in required.');
  return data.user.id;
}

export async function encryptAttachment(bytes: ArrayBuffer, key: CryptoKey) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes);
  const packed = new Uint8Array(12 + encrypted.byteLength);
  packed.set(iv); packed.set(new Uint8Array(encrypted), 12);
  return packed.buffer;
}

export async function decryptAttachment(bytes: ArrayBuffer, key: CryptoKey) {
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12));
}

export async function uploadAttachments(files: File[], hidden: boolean, key: CryptoKey | null) {
  const validation = attachmentError(files);
  if (validation) throw new Error(validation);
  if (hidden && !key) throw new Error('Unlock your vault before attaching private files.');
  const id = await ownerId();
  const uploaded: Attachment[] = [];
  try {
    for (const file of files) {
      const path = `${id}/${crypto.randomUUID()}`;
      const body = hidden && key ? new Blob([await encryptAttachment(await file.arrayBuffer(), key)], { type: 'application/octet-stream' }) : file;
      const { error } = await supabase.storage.from(ATTACHMENT_BUCKET).upload(path, body, { contentType: body.type, upsert: false });
      if (error) throw new Error(`Could not upload ${file.name}. Please try again.`);
      uploaded.push({ path, name: file.name, size: file.size, type: file.type, encrypted: hidden });
    }
    return uploaded;
  } catch (error) {
    await removeAttachments(uploaded);
    throw error;
  }
}

export async function removeAttachments(files: Attachment[]) {
  if (!files.length) return;
  const id = await ownerId();
  if (files.some(file => !file.path.startsWith(`${id}/`))) throw new Error('Owner file access required.');
  const { error } = await supabase.storage.from(ATTACHMENT_BUCKET).remove(files.map(file => file.path));
  if (error) throw new Error('Some files could not be removed from storage.');
}

export async function downloadAttachment(file: Attachment, key: CryptoKey | null) {
  const id = await ownerId();
  if (!file.path.startsWith(`${id}/`)) throw new Error('Owner file access required.');
  if (file.encrypted && !key) throw new Error('Unlock your vault to download this file.');
  if (!file.encrypted) {
    const { data, error } = await supabase.storage.from(ATTACHMENT_BUCKET).createSignedUrl(file.path, 60, { download: file.name });
    if (error || !data) throw new Error('Could not download this file.');
    window.location.assign(data.signedUrl);
    return;
  }
  const { data, error } = await supabase.storage.from(ATTACHMENT_BUCKET).download(file.path);
  if (error || !data || !key) throw new Error('Could not download this file.');
  const blob = new Blob([await decryptAttachment(await data.arrayBuffer(), key)], { type: file.type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = file.name;
  document.body.appendChild(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}