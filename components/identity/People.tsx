'use client';
import {useEffect,useState} from 'react';
import {identityRequest} from './request';
import PageHeader from '../shell/PageHeader';
export type Staff={id:string;display_name:string;email:string;department:string;operational_role:string;active:boolean;registered:boolean;can_manage:boolean;invitation_status:string};
type AccountFilter = 'active' | 'inactive' | 'all';

async function updatePeople(path: string, body: object) {
 const response = await identityRequest(path, {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify(body),
 });
 const result = await response.json();
 if (!response.ok) throw new Error(result.error || 'The request could not be completed.');
}

export default function People({canSendAlternate}:{canSendAlternate:boolean}){
 const [people,setPeople]=useState<Staff[]>([]),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[edit,setEdit]=useState<Staff|null>(null),[creating,setCreating]=useState(false),[filter,setFilter]=useState('');
 const [accountFilter, setAccountFilter] = useState<AccountFilter>('active');
 async function load(){try{const r=await identityRequest('/api/people');const d=await r.json();if(!r.ok)throw new Error(d.error);setPeople(d);}catch(e){setMessage(e instanceof Error?e.message:'Unable to load Staff.');}}
 useEffect(()=>{void load();},[]);
 async function runAction(path: string, body: object, success: string) {
  setBusy(true);
  setMessage('');
  try {
   await updatePeople(path, body);
   setMessage(success);
   await load();
  } catch (error) {
   setMessage(error instanceof Error ? error.message : 'The request could not be completed.');
  } finally {
   setBusy(false);
  }
 }

 function invitationAction(person: Staff, action: 'invite' | 'revoke-invitation') {
  const revoking = action === 'revoke-invitation';
  const prompt = revoking
   ? `Revoke the invitation for ${person.display_name} (${person.email})? The current link will stop working.`
   : `Send a development invitation to ${person.email}?`;
  if (!window.confirm(prompt)) return;
  void runAction(`/api/people/${person.id}/${action}`, {},
   revoking ? 'Invitation revoked.' : 'Invitation submitted to the development email service.');
 }

 function changeStatus(person: Staff) {
  const active = !person.active;
  const description = `${person.display_name} (${person.email})`;
  const prompt = active
   ? `Reactivate ${description}? A registered user will need to sign in again.`
   : `Remove ${description}? Hub access and outstanding invitations will be revoked. The profile and its history will be retained.`;
  if (!window.confirm(prompt)) return;
  if (edit?.id === person.id) setEdit(null);
  void runAction(`/api/people/${person.id}`, {
   display_name: person.display_name,
   department: person.department,
   active,
  }, active ? 'User reactivated.' : 'User removed. The profile and its history are retained.');
 }

 async function save(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const profile = {display_name: data.get('display_name'), department: data.get('department')};
  setBusy(true);
  setMessage('');
  try {
   if (edit) await updatePeople(`/api/people/${edit.id}`, {...profile, active: edit.active});
   else await updatePeople('/api/people', {...profile, email: data.get('email')});
   setEdit(null);
   setCreating(false);
   setMessage('Staff profile saved.');
   await load();
  } catch (error) {
   setMessage(error instanceof Error ? error.message : 'Unable to save profile.');
  } finally {
   setBusy(false);
  }
 }

 const query = filter.trim().toLowerCase();
 const departments = [...new Set(people.map(person => person.department).filter(value => value.trim()))];
 const currentDepartment = edit?.department ?? '';
 if (currentDepartment && !departments.includes(currentDepartment)) departments.push(currentDepartment);
 departments.sort((first, second) => first.localeCompare(second));
 const visiblePeople = people.filter(person =>
  (accountFilter === 'all' || person.active === (accountFilter === 'active'))
  && `${person.display_name} ${person.email}`.toLowerCase().includes(query));
 return <section><PageHeader eyebrow="People" title="Employee Management" description="Manage employee profiles, account status, and invitations." actions={<button className="button" onClick={()=>{setCreating(true);setEdit(null);}} disabled={busy}>Add test profile</button>}/><div className="inline-note">New profiles start as Employee. Role changes, permission grants, and privileged-account changes are reserved for security administration, which is not configured.</div>
 <label>Account status <select value={accountFilter} onChange={event=>setAccountFilter(event.target.value as AccountFilter)}>
  <option value="active">Active users</option><option value="inactive">Deactivated users</option><option value="all">All users</option>
 </select></label>
 <input className="people-filter" value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Find a test profile…" aria-label="Filter Staff profiles"/>{message&&<p className="form-message" role="status">{message}</p>}
 {(creating || edit) && <section className="panel staff-editor">
  <h2>{edit ? 'Edit basic profile' : 'Create a test profile'}</h2>
  <form key={edit?.id || 'new'} onSubmit={save}>
   <label>Full name<input name="display_name" required maxLength={160} defaultValue={edit?.display_name}/></label>
   {!edit && <label>Test email<input name="email" type="email" required placeholder="person@example.test"/></label>}
   <label>Department
    <select name="department" defaultValue={currentDepartment}>
     <option value="">No department</option>
     {departments.map(department => <option key={department} value={department}>{department}</option>)}
    </select>
   </label>
   <div className="form-actions">
    <button className="button" disabled={busy}>Save profile</button>
    <button className="subtle-button" type="button" onClick={()=>{setEdit(null);setCreating(false);}}>Cancel</button>
   </div>
  </form>
  {canSendAlternate && edit && edit.can_manage && edit.active && !edit.registered && (
   <form key={`${edit.id}-alternate`} onSubmit={event=>{
    event.preventDefault();
    if (busy) return;
    const email = new FormData(event.currentTarget).get('alternate_email');
    if (!window.confirm(`Send the initial setup invitation for ${edit.display_name} to ${email}?`)) return;
    void runAction(`/api/people/${edit.id}/alternate-invitation`, {email}, 'Alternate invitation sent. Primary verification follows after the recipient confirms.');
   }}>
    <h3>Alternate invitation</h3>
    <p>The employee will verify their primary email before setting a password.</p>
    <label>Alternate recipient email<input name="alternate_email" type="email" required maxLength={254}/></label>
    <button className="button" disabled={busy}>Send alternate invitation</button>
   </form>
  )}
 </section>}
 <div className="panel table-panel table-scroll" tabIndex={0} role="region" aria-label="Employee accounts">
  <table>
   <thead><tr><th>Team member</th><th>Role</th><th>Account</th><th>Invitation</th><th>Actions</th></tr></thead>
   <tbody>{visiblePeople.map(person => {
    const pending = ['sending', 'sent'].includes(person.invitation_status);
    const resend = ['sent', 'expired', 'failed', 'revoked'].includes(person.invitation_status);
    const unavailable = busy || !person.can_manage;
    return <tr key={person.id}>
     <td><strong>{person.display_name}</strong><small className="block">{person.email}</small><small className="block">{person.department}</small></td>
     <td>{person.operational_role}</td>
     <td><span className="tag">{person.active ? (person.registered ? 'Registered' : 'Not registered') : 'Deactivated'}</span></td>
     <td>{person.invitation_status}</td>
     <td><div className="row-actions">
      <button type="button" disabled={unavailable} onClick={()=>{setEdit(person);setCreating(false);}}>Edit</button>
      {!person.registered && person.active && <>
       <button type="button" disabled={unavailable || person.invitation_status === 'sending'} onClick={()=>invitationAction(person, 'invite')}>{resend ? 'Resend invitation' : 'Invite'}</button>
       {pending && <button type="button" disabled={unavailable} onClick={()=>invitationAction(person, 'revoke-invitation')}>Revoke invitation</button>}
      </>}
      <button type="button" disabled={unavailable} onClick={()=>changeStatus(person)}>{person.active ? 'Remove User' : 'Reactivate'}</button>
      {!person.can_manage && <small>Security-managed</small>}
     </div></td>
    </tr>;
   })}</tbody>
  </table>
  {visiblePeople.length === 0 && <p className="small">No profiles match the selected status and search.</p>}
 </div></section>;
}
