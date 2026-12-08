import {describe,it,expect} from 'vitest';
import {isOwner,passwordChangeError} from '@/lib/nexus-access';
describe('Owner-only access',()=>{
 it('does not grant anonymous access',()=>{expect(isOwner(null)).toBe(false);expect(isOwner(undefined)).toBe(false);});
 it('does not grant another account access',()=>{expect(isOwner({email:'someone@example.com'})).toBe(false);});
 it('recognizes only the confirmed owner email',()=>{expect(isOwner({email:'chanelfx14@gmail.com'})).toBe(true);});
 it('requires the current password for a signed-in change',()=>{expect(passwordChangeError('','a-long-new-password','a-long-new-password')).toBe('Enter your current password.');});
 it('rejects mismatched new passwords',()=>{expect(passwordChangeError('current','a-long-new-password','another-password')).toBe('Your new passwords do not match.');});
 it('accepts a confirmed new password with a current password',()=>{expect(passwordChangeError('current','a-long-new-password','a-long-new-password')).toBe('');});
});
