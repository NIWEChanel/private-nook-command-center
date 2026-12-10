import { Download, Paperclip, X } from 'lucide-react';
import { ATTACHMENT_TYPES, attachmentError, downloadAttachment, type Attachment } from '@/lib/nexus-attachments';

export function RecordAttachments({ attachments, files, onAttachments, onFiles, onError, vaultKey, disabled }: {
  attachments: Attachment[]; files: File[]; onAttachments: (value: Attachment[]) => void;
  onFiles: (value: File[]) => void; onError: (message: string) => void;
  vaultKey: CryptoKey | null; disabled: boolean;
}) {
  return <section className="record-attachments" aria-label="Record attachments">
    <label><span><Paperclip size={14}/> File attachments</span>
      <input type="file" multiple accept={ATTACHMENT_TYPES.join(',')} disabled={disabled} onChange={event => {
        const picked = Array.from(event.target.files ?? []);
        const next = [...files, ...picked];
        const error = attachmentError(next, attachments.length);
        if (error) onError(error); else { onFiles(next); onError(''); }
        event.target.value = '';
      }}/>
    </label>
    <p className="attachment-help">Up to 5 files · Under 10 MB each · Owner-only access. Hidden record files are encrypted with your vault key.</p>
    {attachments.map(file => <div className="attachment-row" key={file.path}>
      <span>{file.name}<small>{(file.size / 1024).toFixed(1)} KB · {file.encrypted ? 'Vault encrypted' : 'Private'}</small></span>
      <button type="button" className="icon-button" aria-label={`Download ${file.name}`} disabled={disabled} onClick={() => void downloadAttachment(file, vaultKey).catch(error => onError(error instanceof Error ? error.message : 'Could not download file.'))}><Download size={16}/></button>
      <button type="button" className="icon-button" aria-label={`Remove ${file.name}`} disabled={disabled} onClick={() => onAttachments(attachments.filter(item => item.path !== file.path))}><X size={16}/></button>
    </div>)}
    {files.map((file, index) => <div className="attachment-row" key={`${file.name}-${index}`}><span>{file.name}<small>Ready to upload when saved</small></span><button type="button" className="icon-button" aria-label={`Remove pending ${file.name}`} disabled={disabled} onClick={() => onFiles(files.filter((_, i) => i !== index))}><X size={16}/></button></div>)}
  </section>;
}