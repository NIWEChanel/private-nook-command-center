import { webcrypto } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { attachmentError, MAX_ATTACHMENT_BYTES, encryptAttachment, decryptAttachment } from '@/lib/nexus-attachments';

describe('Record attachment rules', () => {
  const file = { name: 'receipt.txt', type: 'text/plain', size: 100 };
  it('accepts a supported file within the limit', () => {
    expect(attachmentError([file])).toBe('');
  });
  it('limits each record to five attachments including saved files', () => {
    expect(attachmentError([file], 5)).toBe('Attach up to 5 files per record.');
  });
  it('rejects oversized files', () => {
    expect(attachmentError([{ ...file, size: MAX_ATTACHMENT_BYTES + 1 }])).toContain('smaller than 10 MB');
  });
  it('rejects empty files', () => {
    expect(attachmentError([{ ...file, size: 0 }])).toContain('non-empty');
  });
  it('rejects executable files', () => {
    expect(attachmentError([{ ...file, type: 'application/x-msdownload' }])).toContain('Use PDF');
  });
  it('encrypts hidden file content and refuses a different key', async () => {
    const original = globalThis.crypto;
    Object.defineProperty(globalThis, 'crypto', { configurable: true, value: webcrypto });
    try {
      const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      const wrongKey = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      const bytes = new TextEncoder().encode('Private attachment content').buffer;
      const encrypted = await encryptAttachment(bytes, key);
      expect(new TextDecoder().decode(encrypted)).not.toContain('Private attachment content');
      expect(new TextDecoder().decode(await decryptAttachment(encrypted, key))).toBe('Private attachment content');
      await expect(decryptAttachment(encrypted, wrongKey)).rejects.toThrow();
    } finally { Object.defineProperty(globalThis, 'crypto', { configurable: true, value: original }); }
  });
});