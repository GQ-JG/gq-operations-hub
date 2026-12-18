'use client';

import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import type {KeyboardEvent as ReactKeyboardEvent} from 'react';
import type {Actor} from '../../lib/server/identity';
import {searchNavigation} from '../../lib/navigation';
import {ChevronRight,Search,X} from '../Icons';
import styles from '../shell/ApplicationShell.module.css';

export default function NavigationSearch({person,onClose}:{person:Actor;onClose:()=>void}) {
  const [query,setQuery]=useState('');
  const dialogRef=useRef<HTMLDivElement>(null);
  const inputRef=useRef<HTMLInputElement>(null);
  const results=searchNavigation(query,person);

  useEffect(()=>{
    inputRef.current?.focus();
  },[]);

  function trapFocus(event:ReactKeyboardEvent<HTMLDivElement>){
    if(event.key!=='Tab')return;
    const items=dialogRef.current?.querySelectorAll<HTMLElement>('button,a[href],input');
    if(!items?.length)return;
    const first=items[0],last=items[items.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }

  return <div className={styles.overlayBackdrop} role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)onClose();}}>
    <div className={styles.searchDialog} role="dialog" aria-modal="true" aria-labelledby="navigation-search-title" ref={dialogRef} onKeyDown={trapFocus}>
      <div className={styles.searchDialogHeader}>
        <div><span className={styles.dialogEyebrow}>Navigation search</span><h2 id="navigation-search-title">Where would you like to go?</h2></div>
        <button className={styles.closeButton} type="button" aria-label="Close search" onClick={onClose}><X size={20}/></button>
      </div>
      <label className={styles.searchField}><Search size={19}/><span className={styles.visuallyHidden}>Search pages</span><input ref={inputRef} value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search authorized pages…"/></label>
      <div className={styles.searchResults} aria-live="polite">
        {results.length ? results.map(item=><Link className={styles.searchResult} href={item.href} prefetch={false} key={item.id} onNavigate={onClose}><strong>{item.label}</strong><ChevronRight size={17}/></Link>):<p className={styles.searchEmpty}>No authorized pages match your search.</p>}
      </div>
      <p className={styles.searchScope}>Search currently covers navigation only. Operational records are not indexed.</p>
    </div>
  </div>;
}
