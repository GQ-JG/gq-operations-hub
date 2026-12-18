'use client';

import {useCallback,useEffect,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import type {Actor} from '../../lib/server/identity';
import NavigationSearch from '../overlays/NavigationSearch';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import styles from './ApplicationShell.module.css';

export default function ApplicationShell({person,children}:{person:Actor;children:ReactNode}) {
  const pathname=usePathname();
  const [collapsed,setCollapsed]=useState(false);
  const [mobileOpen,setMobileOpen]=useState(false);
  const [searchOpen,setSearchOpen]=useState(false);
  const [userMenuOpen,setUserMenuOpen]=useState(false);
  const [signingOut,setSigningOut]=useState(false);
  const [message,setMessage]=useState('');
  const mobileMenuButtonRef=useRef<HTMLButtonElement>(null);
  const searchReturnFocus=useRef<HTMLElement|null>(null);

  const closeMobile=useCallback((restoreFocus=true)=>{setMobileOpen(false);if(restoreFocus)requestAnimationFrame(()=>mobileMenuButtonRef.current?.focus());},[]);
  const closeUserMenu=useCallback(()=>setUserMenuOpen(false),[]);
  const openSearch=useCallback(()=>{
    searchReturnFocus.current=document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSearchOpen(true);
    setUserMenuOpen(false);
  },[]);
  const closeSearch=useCallback(()=>{
    setSearchOpen(false);
    requestAnimationFrame(()=>searchReturnFocus.current?.focus());
  },[]);

  useEffect(()=>{setMobileOpen(false);setSearchOpen(false);setUserMenuOpen(false);},[pathname]);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 761px)');
    function onResize() { if (desktop.matches) setMobileOpen(false); }
    desktop.addEventListener('change', onResize);
    return () => desktop.removeEventListener('change', onResize);
  }, []);
  useEffect(() => {
    if (!mobileOpen && !searchOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [mobileOpen, searchOpen]);
  useEffect(()=>{
    function key(event:KeyboardEvent){
      if(event.key==='Escape'){if(searchOpen)closeSearch();else if(mobileOpen)closeMobile(true);return;}
      const target=event.target as HTMLElement|null;
      const typing=target?.matches('input,textarea,select,[contenteditable="true"]');
      if(!typing && !mobileOpen && !searchOpen && !userMenuOpen && (event.metaKey||event.ctrlKey) && event.key.toLowerCase()==='k'){event.preventDefault();openSearch();}
    }
    document.addEventListener('keydown',key);
    return()=>document.removeEventListener('keydown',key);
  },[closeMobile,closeSearch,openSearch,mobileOpen,searchOpen,userMenuOpen]);

  async function signOut(){
    setSigningOut(true);setMessage('');
    try{
      const response=await fetch('/api/auth/sign-out',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
      if(!response.ok)throw new Error('Remote session revocation could not be confirmed. Local cookies were cleared.');
      window.location.assign('/login');
    }catch(error){setMessage(error instanceof Error?error.message:'Sign-out could not complete.');setSigningOut(false);}
  }

  return <div className={`${styles.shell} ${collapsed?styles.shellCollapsed:''} gq-foundation gq-shell`}>
    <a className="gq-skip-link" href="#workspace-main" inert={mobileOpen || searchOpen}>Skip to content</a>
    <div className={styles.sidebarColumn} inert={searchOpen}><Sidebar person={person} collapsed={collapsed} mobileOpen={mobileOpen} onToggleCollapsed={()=>setCollapsed(value=>!value)} onCloseMobile={closeMobile}/></div>
    {mobileOpen?<div className={styles.mobileScrim} aria-hidden="true" onClick={()=>closeMobile(true)}/>:null}
    <div className={styles.workspaceColumn} inert={mobileOpen || searchOpen}>
      <Topbar person={person} mobileOpen={mobileOpen} userMenuOpen={userMenuOpen} signingOut={signingOut} mobileMenuButtonRef={mobileMenuButtonRef} onOpenMobile={()=>setMobileOpen(true)} onOpenSearch={openSearch} onToggleUserMenu={()=>setUserMenuOpen(value=>!value)} onCloseUserMenu={closeUserMenu} onSignOut={signOut}/>
      {message?<p className={styles.shellMessage} role="status">{message}</p>:null}
      <main className={styles.main} id="workspace-main" tabIndex={-1}><div className={styles.content}>{children}</div></main>
    </div>
    {searchOpen && <NavigationSearch person={person} onClose={closeSearch}/>}
  </div>;
}
