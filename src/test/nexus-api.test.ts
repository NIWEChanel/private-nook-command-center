import { beforeEach, describe, expect, it, vi } from 'vitest';
import { askAssistant, loadWorkspace, saveRecord } from '@/lib/nexus-api';

const { getUser, from } = vi.hoisted(() => ({ getUser: vi.fn(), from: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { auth: { getUser }, from },
}));

describe('Independent workspace operations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getUser.mockResolvedValue({ data: { user: { id: 'owner-id', email: 'chanelfx14@gmail.com' } }, error: null });
  });

  it('rejects a non-owner before reading workspace records', async () => {
    getUser.mockResolvedValue({ data: { user: { id: 'other-id', email: 'other@example.com' } }, error: null });
    await expect(loadWorkspace()).rejects.toThrow('Owner sign-in required.');
    expect(from).not.toHaveBeenCalled();
  });

  it('refuses plaintext hidden records before any write', async () => {
    await expect(saveRecord({ data: {
      module: 'notes', title: 'Private note', category: 'personal',
      data: { notes: 'Sensitive content' }, hidden: true, encrypted: null,
    } })).rejects.toThrow('Hidden records must be encrypted before saving.');
    expect(from).not.toHaveBeenCalled();
  });

  it('refuses a hidden record carrying only undefined-valued plaintext fields', async () => {
    await expect(saveRecord({ data: {
      module: 'finance', title: 'Encrypted record', category: 'Private',
      data: { currency: undefined, type: undefined }, hidden: true, encrypted: 'aW5pdg==.Y2lwaGVy',
    } })).rejects.toThrow('Hidden records must be encrypted before saving.');
    expect(from).not.toHaveBeenCalled();
  });

  it('saves a hidden record whose plaintext lives only in the ciphertext', async () => {
    from.mockImplementation((table: string) => table === 'nexus_records'
      ? { insert: () => ({ select: () => ({ single: async () => ({ data: { id: 'record-id' }, error: null }) }) }) }
      : { insert: async () => ({ error: null }) });
    const result = await saveRecord({ data: {
      module: 'notes', title: 'Encrypted record', category: 'Private',
      data: {}, hidden: true, encrypted: 'aW5pdg==.Y2lwaGVy',
    } });
    expect(result).toEqual({ ok: true, id: 'record-id' });
    expect(from).toHaveBeenCalledWith('nexus_records');
  });

  it('keeps the assistant off without reading any records', async () => {
    const result = await askAssistant({ data: { question: 'Summarize my records', month: '2026-12' } });
    expect(result.answer).toContain('AI assistant is off. No records are sent to an AI service.');
    expect(from).not.toHaveBeenCalled();
  });

  it('rejects attachments outside the verified owner folder before saving', async () => {
    await expect(saveRecord({ data: {
      module: 'notes', title: 'Receipt', category: 'Other', hidden: false, encrypted: null,
      data: { attachments: [{ path: 'other-id/12345678-abcd', name: 'receipt.txt', size: 12, type: 'text/plain', encrypted: false }] },
    } })).rejects.toThrow('Attachments must belong to the owner');
    expect(from).not.toHaveBeenCalled();
  });
});