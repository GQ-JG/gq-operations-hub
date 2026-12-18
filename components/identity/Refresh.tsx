'use client';
import {useEffect} from 'react';
let inFlight:Promise<Response>|undefined;
export default function Refresh(){useEffect(()=>{inFlight??=fetch('/api/auth/refresh',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});void inFlight.then(r=>{window.location.replace(r.ok?'/workspace':'/login');}).catch(()=>window.location.replace('/login'));},[]);return <main className="gq-foundation session-refresh"><h1>Checking your session…</h1><p>Please wait while your development session is refreshed.</p></main>;}
