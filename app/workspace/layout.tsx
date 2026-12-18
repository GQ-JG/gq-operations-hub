import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import type {ReactNode} from 'react';
import ApplicationShell from '../../components/shell/ApplicationShell';
import Refresh from '../../components/identity/Refresh';
import {config} from '../../lib/server/config';
import {actor} from '../../lib/server/identity';
import {Provider} from '../../lib/server/provider';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export default async function WorkspaceLayout({children}:{children:ReactNode}) {
  const jar = await cookies();
  let person;
  try {
    person = await actor(new Provider(config()), jar.get('gq_access')?.value || '');
  } catch {
    if (jar.get('gq_refresh')) return <Refresh/>;
    redirect('/login');
  }
  return <ApplicationShell person={person}>{children}</ApplicationShell>;
}
