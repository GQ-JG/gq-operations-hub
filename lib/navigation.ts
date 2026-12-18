import type {Permission} from './permissions';

export type NavigationIcon =
  | 'overview'
  | 'employees'
  | 'attendance'
  | 'knowledge'
  | 'tasks'
  | 'communications'
  | 'properties'
  | 'reservations'
  | 'revenue'
  | 'assistant'
  | 'integrations'
  | 'administration';

type NavigationBase = {
  id: string;
  label: string;
  icon: NavigationIcon;
  keywords: readonly string[];
  requiredPermissions?: readonly Permission[];
};

export type AvailableNavigationItem = NavigationBase & {
  status: 'available';
  href: '/workspace' | '/workspace/employees';
};

export type PlannedNavigationItem = NavigationBase & {
  status: 'planned';
  href?: never;
};

export type NavigationItem = AvailableNavigationItem | PlannedNavigationItem;

export type NavigationGroup = {
  id: string;
  label: string;
  items: readonly NavigationItem[];
};

export type NavigationIdentity = {
  permissions: readonly string[];
};

export const navigationGroups: readonly NavigationGroup[] = [
  {
    id: 'workspace',
    label: 'Workspace',
    items: [
      {id: 'overview', label: 'Overview', icon: 'overview', keywords: ['home', 'workspace'], status: 'available', href: '/workspace'},
    ],
  },
  {
    id: 'people',
    label: 'People',
    items: [
      {id: 'employees', label: 'Employee Management', icon: 'employees', keywords: ['people', 'staff', 'access'], requiredPermissions: ['employees.manage'], status: 'available', href: '/workspace/employees'},
      {id: 'attendance', label: 'Attendance & Time Off', icon: 'attendance', keywords: ['attendance', 'leave', 'time off'], status: 'planned'},
    ],
  },
  {
    id: 'procedures',
    label: 'Procedures',
    items: [
      {id: 'knowledge', label: 'Knowledge Base', icon: 'knowledge', keywords: ['procedures', 'articles', 'guidance'], status: 'planned'},
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    items: [
      {id: 'tasks', label: 'Tasks & Operations', icon: 'tasks', keywords: ['tasks', 'workflows'], status: 'planned'},
      {id: 'communications', label: 'Communications', icon: 'communications', keywords: ['messages', 'announcements'], status: 'planned'},
    ],
  },
  {
    id: 'property-business',
    label: 'Property Business',
    items: [
      {id: 'properties', label: 'Properties', icon: 'properties', keywords: ['homes', 'units'], status: 'planned'},
      {id: 'reservations', label: 'Reservations', icon: 'reservations', keywords: ['bookings', 'stays'], status: 'planned'},
      {id: 'revenue', label: 'Revenue & Pricing', icon: 'revenue', keywords: ['rates', 'pricing', 'revenue'], status: 'planned'},
    ],
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    items: [
      {id: 'assistant', label: 'AI Assistant', icon: 'assistant', keywords: ['ai', 'assistant'], status: 'planned'},
    ],
  },
  {
    id: 'system',
    label: 'System',
    items: [
      {id: 'integrations', label: 'Integrations', icon: 'integrations', keywords: ['connections', 'apps'], status: 'planned'},
      {id: 'administration', label: 'Administration', icon: 'administration', keywords: ['system', 'settings'], status: 'planned'},
    ],
  },
];

export function canAccessNavigationItem(item: NavigationItem, identity: NavigationIdentity): boolean {
  return !item.requiredPermissions?.some(permission => !identity.permissions.includes(permission));
}

export function visibleNavigationGroups(identity: NavigationIdentity): NavigationGroup[] {
  return navigationGroups
    .map(group => ({...group, items: group.items.filter(item => canAccessNavigationItem(item, identity))}))
    .filter(group => group.items.length > 0);
}

export function searchableNavigation(identity: NavigationIdentity): AvailableNavigationItem[] {
  return navigationGroups.flatMap(group => group.items).filter(
    (item): item is AvailableNavigationItem => item.status === 'available' && canAccessNavigationItem(item, identity),
  );
}

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase('en-US');
}

export function searchNavigation(query: string, identity: NavigationIdentity): AvailableNavigationItem[] {
  const needle = normalize(query);
  const available = searchableNavigation(identity);
  if (!needle) return available;
  return available.filter(item => [item.label, ...item.keywords].some(value => normalize(value).includes(needle)));
}
