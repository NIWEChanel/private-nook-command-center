import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
const {updateUser}=vi.hoisted(()=>({updateUser:vi.fn()}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{auth:{updateUser}}}));
import {ChangePassword} from '@/components/nexus/OwnerLogin';
afterEach(cleanup);
beforeEach(()=>{updateUser.mockReset();updateUser.mockResolvedValue({error:null});});
function submit(password:string,confirmation:string){
 render(<ChangePassword/>);
 fireEvent.click(screen.getByText('Change password',{selector:'summary'}));
 fireEvent.change(screen.getByLabelText('Current password'),{target:{value:'test-current-password'}});
 fireEvent.change(screen.getByLabelText('New password'),{target:{value:password}});
 fireEvent.change(screen.getByLabelText('Confirm new password'),{target:{value:confirmation}});
 fireEvent.click(screen.getByRole('button',{name:'CHANGE PASSWORD →'}));
}
describe('Signed-in password changes',()=>{
 it('sends the current password with the new password to Cloud Auth',async()=>{
  submit('test-new-password','test-new-password');
  await waitFor(()=>expect(updateUser).toHaveBeenCalledWith({password:'test-new-password',current_password:'test-current-password'}));
  await waitFor(()=>expect(screen.getByRole('status')).toHaveTextContent('Your password has been changed.'));
 });
 it('does not update when new passwords differ',()=>{
  submit('test-new-password','test-other-password');
  expect(updateUser).not.toHaveBeenCalled();
 });
});
