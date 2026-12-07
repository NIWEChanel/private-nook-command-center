// Only derived keys are held in memory. No secret code is persisted.
const encode = (a: Uint8Array) => btoa(String.fromCharCode(...a));
const decode = (s: string) => Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export function newSalt() { return encode(crypto.getRandomValues(new Uint8Array(16))); }
export async function deriveKey(code: string, salt: string) {
 const material = await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:decode(salt),iterations:310000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function encrypt(text: string,key: CryptoKey) { const iv=crypto.getRandomValues(new Uint8Array(12)); const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(text)); return `${encode(iv)}.${encode(new Uint8Array(cipher))}`; }
export async function decrypt(text: string,key: CryptoKey) { const [iv, cipher]=text.split('.'); if(!iv || !cipher) throw new Error('Invalid encrypted record'); const value=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(iv)},key,decode(cipher)); return new TextDecoder().decode(value); }
