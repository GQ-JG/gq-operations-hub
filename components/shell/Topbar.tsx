'use client';

import {useEffect,useRef} from 'react';
import type {RefObject} from 'react';
import type {Actor} from '../../lib/server/identity';
import {Bell,ChevronDown,Menu,Search} from '../Icons';
import styles from './ApplicationShell.module.css';

function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join('') || 'GQ';
}

export default function Topbar({
  person,
  mobileOpen,
  userMenuOpen,
  signingOut,
  mobileMenuButtonRef,
  onOpenMobile,
  onOpenSearch,
  onToggleUserMenu,
  onCloseUserMenu,
  onSignOut,
}: {
  person: Actor;
  mobileOpen: boolean;
  userMenuOpen: boolean;
  signingOut: boolean;
  mobileMenuButtonRef: RefObject<HTMLButtonElement | null>;
  onOpenMobile: () => void;
  onOpenSearch: () => void;
  onToggleUserMenu: () => void;
  onCloseUserMenu: () => void;
  onSignOut: () => void;
}) {
  const accountRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const accountTrigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!userMenuOpen) return;
    menuRef.current?.focus();
    function outside(event: PointerEvent) {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) onCloseUserMenu();
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [userMenuOpen, onCloseUserMenu]);

  return (
    <header className={styles.topbar}>
      <button ref={mobileMenuButtonRef} className={styles.mobileMenuButton} type="button" aria-label="Open navigation" aria-controls="workspace-sidebar" aria-expanded={mobileOpen} onClick={onOpenMobile}>
        <Menu size={21}/>
      </button>

      <button className={styles.searchTrigger} type="button" onClick={onOpenSearch} aria-label="Search authorized pages">
        <Search size={18}/>
        <span>Search pages and navigation</span>
      </button>

      <div className={styles.topbarActions}>
        <div className={styles.notificationSlot} aria-label="Notifications — Planned">
          <Bell size={18}/>
          <span>Planned</span>
        </div>
        <div className={styles.account} ref={accountRef} onKeyDown={event => {
          if (event.key === 'Escape' && userMenuOpen) {
            onCloseUserMenu();
            accountTrigger.current?.focus();
          }
        }}>
          <button ref={accountTrigger} className={styles.accountTrigger} type="button" aria-label={`Account for ${person.display_name}`} aria-expanded={userMenuOpen} aria-haspopup="dialog" onClick={onToggleUserMenu}>
            <span className={styles.avatar}>{initials(person.display_name)}</span>
            <span className={styles.accountText}><strong>{person.display_name}</strong><small>{person.operational_role}</small></span>
            <ChevronDown size={16}/>
          </button>
          {userMenuOpen ? (
            <div className={styles.userMenu} role="dialog" aria-label="Account menu" tabIndex={-1} ref={menuRef}>
              <div className={styles.userMenuIdentity}>
                <span className={styles.avatarLarge}>{initials(person.display_name)}</span>
                <div><strong>{person.display_name}</strong><span>{person.email}</span></div>
              </div>
              <dl className={styles.accountDetails}>
                <div><dt>Operational role</dt><dd>{person.operational_role}</dd></div>
                <div><dt>Additional access</dt><dd>{person.permissions.length ? person.permissions.join(', ') : 'None'}</dd></div>
              </dl>
              <p className={styles.securityNote}>Security administration is not configured.</p>
              <button className={styles.signOutButton} type="button" onClick={onSignOut} disabled={signingOut}>
                {signingOut ? 'Signing out…' : 'Sign out'}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
