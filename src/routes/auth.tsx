import {createFileRoute,Link} from '@tanstack/react-router';
import {Activity,ArrowLeft,ArrowRight,CheckCircle2,Eye,EyeOff,LockKeyhole,Mail} from 'lucide-react';
import {FormEvent,useEffect,useState} from 'react';
import type {User} from '@supabase/supabase-js';
import {supabase} from '@/integrations/supabase/client';
export const Route=createFileRoute('/auth')({head:()=>({meta:[{title:'Join the game — Krikbuzz Live'},{name:'description',content:'Join Krikbuzz Live to predict overs and chat with cricket fans.'},{property:'og:title',content:'Join Krikbuzz Live'},{property:'og:description',content:'Join the game. Predict, chat and follow live cricket.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Auth});
type AuthMode='signin'|'signup'|'reset';

function Auth(){
 const [mode,setMode]=useState<AuthMode>('signin');
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [name,setName]=useState('');
 const [showPassword,setShowPassword]=useState(false);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [error,setError]=useState('');
 const [user,setUser]=useState<User|null>(null);

 useEffect(()=>{
  const localToken=localStorage.getItem('krickbuzz-auth-token');
  const localUser=localStorage.getItem('krickbuzz-auth-user');
  if(localToken&&localUser){
   try{setUser({id:'local',email:undefined,...JSON.parse(localUser)} as unknown as User)}catch{/* Ignore malformed local profile data. */}
  }
  return ()=>{};
 },[]);

 async function submit(event:FormEvent){
  event.preventDefault();
  setBusy(true);setError('');setMessage('');
  try{
   if(mode==='reset'){
    const response=await fetch('/api/auth/reset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
    const body=await response.json();
    if(!response.ok)throw new Error(body.error||'Could not reset password.');
    setMessage(body.message||'Password updated. You can sign in now.');
    setMode('signin');
   }else if(mode==='signup'){
     const response=await fetch('/api/auth/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,name})});
     const body=await response.json();
     if(!response.ok)throw new Error(body.error||'Could not create account.');
     localStorage.setItem('krickbuzz-auth-token',body.token);
     localStorage.setItem('krickbuzz-auth-user',JSON.stringify(body.user));
     setUser({id:body.user.id,email:body.user.email,user_metadata:{display_name:body.user.name},app_metadata:{role:body.user.role}} as User);
     setMessage('Account created and signed in.');
   }else{
     const response=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
     const body=await response.json();
     if(!response.ok)throw new Error(body.error||'Could not sign in.');
     localStorage.setItem('krickbuzz-auth-token',body.token);
     localStorage.setItem('krickbuzz-auth-user',JSON.stringify(body.user));
     setUser({id:body.user.id,email:body.user.email,user_metadata:{display_name:body.user.name},app_metadata:{role:body.user.role}} as User);
   }
  }catch(caught){
   setError(caught instanceof Error?caught.message:'Could not complete the request. Please try again.');
  }finally{setBusy(false);}
 }

 async function signOut(){
  localStorage.removeItem('krickbuzz-auth-token');
  localStorage.removeItem('krickbuzz-auth-user');
  setUser(null);
  setMessage('You have been signed out.');
 }

 if(user){
  const displayName=user.user_metadata?.display_name||user.email?.split('@')[0]||'Cricket fan';
  return <div className="auth-page"><Link to="/" className="back-link"><ArrowLeft size={17}/> Back to the match</Link><div className="auth-card auth-success"><div className="auth-success-icon"><CheckCircle2 size={29}/></div><span className="auth-kicker">YOU’RE IN</span><h1>Welcome, {displayName}.</h1><p>Your fan profile is ready. Predict overs, join the conversation and climb the leaderboard.</p><Link to="/" className="auth-submit">Open the match <ArrowRight size={17}/></Link><button className="auth-secondary-button" onClick={()=>void signOut()} type="button">Sign out</button></div></div>;
 }

 return <div className="auth-page">
  <Link to="/" className="back-link"><ArrowLeft size={17}/> Back to the match</Link>
  <div className="auth-layout">
   <aside className="auth-story"><div className="auth-brand"><span className="brand-mark"><Activity size={25}/></span><span>krikbuzz<span className="brand-live">live</span><b>.</b></span></div><div><span className="auth-kicker">THE GAME NEVER STOPS</span><h1>Join the fan stand.</h1><p>Call the next over, ask match questions and celebrate every ball with fellow cricket fans.</p></div><div className="auth-stats"><div><b>+10</b><span>points per correct call</span></div><div><b>LIVE</b><span>ball-by-ball match data</span></div></div></aside>
   <section className="auth-card">
    <div className="auth-tabs" role="tablist"><button type="button" role="tab" aria-selected={mode==='signin'} className={mode==='signin'?'active':''} onClick={()=>{setMode('signin');setError('');setMessage('');}}>Sign in</button><button type="button" role="tab" aria-selected={mode==='signup'} className={mode==='signup'?'active':''} onClick={()=>{setMode('signup');setError('');setMessage('');}}>Create account</button></div>
    {mode==='reset'?<><button type="button" className="auth-reset-back" onClick={()=>setMode('signin')}><ArrowLeft size={14}/> Back to sign in</button><h2>Reset your password</h2><p>Enter your email and choose a new password.</p></>:<><h2>{mode==='signin'?'Welcome back':'Create your fan profile'}</h2><p>{mode==='signin'?'Sign in to keep your predictions and points.':'Pick a name and join the cricket conversation.'}</p></>}
    <form className="auth-form" onSubmit={submit}>
     {mode==='signup'&&<label><span>Display name</span><input value={name} onChange={e=>setName(e.target.value)} placeholder="Your cricket name" minLength={2} maxLength={40} required autoComplete="name"/></label>}
     <label><span>Email address</span><div className="auth-input"><Mail size={16}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email"/></div></label>
     <label><span>{mode==='reset'?'New password':'Password'}</span><div className="auth-input"><LockKeyhole size={16}/><input type={showPassword?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==='signin'?'Your password':'At least 6 characters'} minLength={6} required autoComplete={mode==='signin'?'current-password':'new-password'} /><button type="button" className="password-toggle" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>
     {mode==='signin'&&<button type="button" className="forgot-button" onClick={()=>{setMode('reset');setError('');setMessage('');}}>Forgot password?</button>}
     {error&&<div className="auth-message auth-error" role="alert">{error}</div>}
     {message&&<div className="auth-message auth-success-message" role="status">{message}</div>}
     <button className="auth-submit" disabled={busy} type="submit">{busy?'Please wait…':mode==='reset'?'Send reset link':mode==='signup'?'Create account':'Sign in'}<ArrowRight size={17}/></button>
    </form>
    <p className="auth-terms">By continuing, you agree to keep the fan stand friendly and cricket-first.</p>
   </section>
  </div>
 </div>;
}
