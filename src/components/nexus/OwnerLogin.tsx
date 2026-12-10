import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ShieldCheck, Terminal, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { OWNER_EMAIL, isOwner, passwordChangeError } from '@/lib/nexus-access';
import './owner-login.css';

export function OwnerLogin() {
  const qc = useQueryClient();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError('');
    const password = String(new FormData(e.currentTarget).get('password'));
    try {
      const result = await supabase.auth.signInWithPassword({ email: OWNER_EMAIL, password });
      if (result.error || !isOwner(result.data.user)) {
        setError('Access denied. Check your owner password.');
        return;
      }
      qc.setQueryData(['identity'], result.data.user);
    } catch {
      setError('Unable to sign in. Please try again.');
    } finally { setBusy(false); }
  }
  return <main className="owner-login"><section className="owner-access-card">
    <div className="owner-brand"><Terminal size={26}/><span>NEXUS<span>//</span>OS</span></div>
    <div className="owner-access-status"><span className="status-dot"/> PRIVATE SYSTEM · OWNER ONLY</div>
    <div className="auth-intro"><ShieldCheck size={42}/><h1>Your system.<br/><span>Your eyes only.</span></h1><p>Sign in to your private command center.</p></div>
    <form onSubmit={submit}>
      <label>Owner email<input type="email" value={OWNER_EMAIL} readOnly autoComplete="username"/></label>
      <label>Password<div className="password-field"><input name="password" type={show?'text':'password'} required autoComplete="current-password" placeholder="Enter your owner password"/><button type="button" aria-label={show?'Hide password':'Show password'} onClick={()=>setShow(!show)}>{show?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>
      {error&&<p className="form-message" role="alert">{error}</p>}
      <button className="primary-button full" disabled={busy}><LockKeyhole size={16}/>{busy?'AUTHENTICATING...':'SIGN IN →'}</button>
    </form>
    <p className="dialog-footnote">NO PUBLIC REGISTRATION · NO SHARED ACCESS</p>
    <details className="install-nexus"><summary>Install NEXUS on your device</summary><p>Open the published site in your browser. On iPhone or iPad, choose Share → Add to Home Screen. On Android or desktop, choose Install app or Add to Home Screen from your browser menu.</p><p>An internet connection is required. Owner sign-in still protects your workspace.</p></details>
  </section><p className="owner-login-footer">PROTECT YOUR TIME. COMPOUND YOUR PROGRESS.</p></main>;
}

export function ChangePassword() {
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form=e.currentTarget;
    const f=new FormData(form);
    const current=String(f.get('current_password'));
    const password=String(f.get('new_password'));
    const error=passwordChangeError(current,password,String(f.get('confirm_password')));
    if(error){setMessage(error);return;}
    setBusy(true);setMessage('');
    try {
      const {error}=await supabase.auth.updateUser({password,current_password:current});
      if(error){setMessage('Password could not be changed. Check your current password and try again.');return;}
      form.reset();setMessage('Your password has been changed.');
    } catch {setMessage('Unable to change your password. Please try again.');}
    finally {setBusy(false);}
  }
  return <details className="owner-password-change"><summary>Change password</summary><form onSubmit={submit}>
    <label>Current password<input name="current_password" type="password" required autoComplete="current-password"/></label>
    <label>New password<input name="new_password" type="password" minLength={12} required autoComplete="new-password"/></label>
    <label>Confirm new password<input name="confirm_password" type="password" minLength={12} required autoComplete="new-password"/></label>
    {message&&<p role="status" className="form-message">{message}</p>}
    <button className="primary-button full" disabled={busy}>{busy?'CHANGING...':'CHANGE PASSWORD →'}</button>
  </form></details>;
}
