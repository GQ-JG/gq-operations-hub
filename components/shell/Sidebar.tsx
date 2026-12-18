'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useRef} from 'react';
import type {Actor} from '../../lib/server/identity';
import {visibleNavigationGroups} from '../../lib/navigation';
import type {NavigationIcon} from '../../lib/navigation';
import {
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Clock3,
  Globe2,
  LayoutDashboard,
  Layers3,
  Menu,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from '../Icons';
import type {LucideIcon} from '../Icons';
import styles from './ApplicationShell.module.css';

const icons: Record<NavigationIcon, LucideIcon> = {
  overview: LayoutDashboard,
  employees: Users,
  attendance: Clock3,
  knowledge: BookOpen,
  tasks: ClipboardList,
  communications: Bell,
  properties: Building2,
  reservations: CalendarDays,
  revenue: Wallet,
  assistant: Layers3,
  integrations: Globe2,
  administration: ShieldCheck,
};

export default function Sidebar({
  person,
  collapsed,
  mobileOpen,
  onToggleCollapsed,
  onCloseMobile,
}: {
  person: Actor;
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onCloseMobile: (restoreFocus?: boolean) => void;
}) {
  const pathname = usePathname();
  const groups = visibleNavigationGroups(person);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (mobileOpen) closeButton.current?.focus();
  }, [mobileOpen]);

  return (
    <aside id="workspace-sidebar" className={`${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : ''} ${mobileOpen ? styles.sidebarMobileOpen : ''}`} aria-label="Primary navigation" role={mobileOpen ? 'dialog' : undefined} aria-modal={mobileOpen || undefined} onKeyDown={event => {
      if (!mobileOpen || event.key !== 'Tab') return;
      const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button'))
        .filter(element => element.getClientRects().length > 0);
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }}>
      <div className={styles.sidebarHeader}>
        <Link className={styles.brand} href="/workspace" aria-label="GQ Operations Hub overview" onClick={() => onCloseMobile(false)}>
          <img src="/brand/logo/gq-monogram.png" alt="" width="40" height="40"/>
          <span className={styles.brandName}>Operations<br/>Hub</span>
        </Link>
        <button ref={closeButton} className={styles.mobileClose} type="button" aria-label="Close navigation" onClick={() => onCloseMobile(true)}>
          <X size={20}/>
        </button>
      </div>

      <nav className={styles.navigation} aria-label="Workspace modules">
        {groups.map(group => (
          <section className={styles.navigationGroup} key={group.id} aria-labelledby={`navigation-${group.id}`}>
            <h2 id={`navigation-${group.id}`} className={styles.navigationLabel}>{group.label}</h2>
            <div className={styles.navigationItems}>
              {group.items.map(item => {
                const Icon = icons[item.icon];
                if (item.status === 'planned') {
                  return (
                    <div className={`${styles.navigationItem} ${styles.navigationPlanned}`} key={item.id} aria-label={`${item.label} — Planned`} title={`${item.label} — Planned`}>
                      <Icon size={19}/>
                      <span className={styles.navigationText}>{item.label}</span>
                      <span className={styles.plannedBadge}>Planned</span>
                    </div>
                  );
                }
                const active = pathname === item.href;
                return (
                  <Link
                    className={`${styles.navigationItem} ${active ? styles.navigationActive : ''}`}
                    href={item.href}
                    prefetch={false}
                    key={item.id}
                    aria-label={item.label}
                    aria-current={active ? 'page' : undefined}
                    title={item.label}
                    onClick={() => onCloseMobile(false)}
                  >
                    <Icon size={19}/>
                    <span className={styles.navigationText}>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </nav>

      <div className={styles.sidebarFooter}>
        <button className={styles.collapseButton} type="button" onClick={onToggleCollapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {collapsed ? <Menu size={19}/> : <ChevronRight className={styles.collapseIcon} size={18}/>}
          <span className={styles.navigationText}>{collapsed ? 'Expand' : 'Collapse'}</span>
        </button>
      </div>
    </aside>
  );
}
