import {createFileRoute,useNavigate,Link} from "@tanstack/react-router";
import {useState} from "react";
import {useMutation} from "@tanstack/react-query";
import {supabase} from "@/integrations/supabase/client";
import {useI18n} from "@/hooks/use-i18n";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {LogIn,Mail,Lock} from "lucide-react";
export const Route=createFileRoute("/auth")({head:()=>({meta:[{title:"Expert sign in | KitchenToKart"},{name:"description",content:"Experts help home cooks with reviewed advice."},{property:"og:title",content:"KitchenToKart experts"},{property:"og:description",content:"Sign in to help home cooks."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),component:Auth});
function Auth(){const {t}=useI18n(),navigate=useNavigate(),[signup,setSignup]=useState(false),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[confirmed,setConfirmed]=useState(false);
 const m=useMutation({mutationFn:async()=>{const r=signup?await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+"/auth"}}):await supabase.auth.signInWithPassword({email,password});if(r.error)throw r.error;return r.data;},onSuccess:data=>{if(data.session)navigate({to:"/experts"});else setConfirmed(true);}});
 return <div className="space-y-5 py-6"><h1 className="flex gap-3 text-3xl font-bold"><LogIn aria-hidden/>{t.expertEntry}</h1><form className="space-y-4 rounded-3xl border-2 p-5" onSubmit={e=>{e.preventDefault();m.mutate();}}><label className="block text-lg font-bold"><span className="flex gap-2"><Mail aria-hidden/>{t.email}</span><Input className="h-14 text-xl" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label className="block text-lg font-bold"><span className="flex gap-2"><Lock aria-hidden/>{t.password}</span><Input className="h-14 text-xl" type="password" autoComplete={signup?"new-password":"current-password"} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></label><Button size="big" disabled={m.isPending}>{m.isPending?t.loading:signup?t.signUp:t.signIn}</Button>{m.isError&&<p role="alert">{t.saveFailed}</p>}{confirmed&&<p role="status">{t.confirmEmail}</p>}<Button type="button" variant="outline" size="big" onClick={()=>{setSignup(!signup);m.reset();setConfirmed(false);}}>{signup?t.signIn:t.signUp}</Button></form><Button asChild variant="outline"><Link to="/experts">{t.expertDashboard}</Link></Button></div>;
}
