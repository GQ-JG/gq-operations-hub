import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import People from '../../../components/identity/People';
import Refresh from '../../../components/identity/Refresh';
import {config} from '../../../lib/server/config';
import {actor,requires} from '../../../lib/server/identity';
import {Provider} from '../../../lib/server/provider';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export default async function Page() {
  const jar = await cookies();
  let person;
  let canSendAlternate = false;
  try {
    const settings = config();
    person = await actor(new Provider(settings), jar.get('gq_access')?.value || '');
    canSendAlternate = person.operational_role === 'manager' && Boolean(settings.alternateInviteDelivery);
  } catch {
    if (jar.get('gq_refresh')) return <Refresh/>;
    redirect('/login');
  }
  try {
    requires(person, 'employees.manage');
  } catch {
    redirect('/workspace');
  }
  return <People canSendAlternate={canSendAlternate}/>;
}
