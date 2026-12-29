import { useEffect, useState } from "react";
import { firstOpened, forgetDevice } from "@/lib/device-notes";
import { refreshPlates } from "@/hooks/use-plates";
import { useLowData } from "@/hooks/use-low-data";
import {useMutation,useQueryClient} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {deleteMyData} from "@/lib/responsible.functions";
import {getOwnerKey} from "@/lib/owner-key";
import {useI18n} from "@/hooks/use-i18n";
import {usePreferences} from "@/hooks/use-preferences";
import {Button} from "./ui/button";
import {ShieldCheck,Trash2,Volume2,Leaf} from "lucide-react";
import {Link,useNavigate} from "@tanstack/react-router";
export function Consent(){const {t}=useI18n(),{mutation}=usePreferences();useEffect(()=>{firstOpened();},[]);return <section className="mx-auto max-w-md space-y-5 p-6"><h1 className="flex gap-2 text-3xl font-bold"><ShieldCheck aria-hidden/>{t.consentTitle}</h1><p className="text-xl leading-relaxed">{t.consentBody}</p><Button size="big" disabled={mutation.isPending} onClick={()=>mutation.mutate({data:{ownerKey:getOwnerKey(),consent:true,firstOpened:firstOpened()}})}><ShieldCheck aria-hidden/>{t.agree}</Button><Button asChild variant="outline" size="big"><Link to="/auth">{t.expertEntry}</Link></Button>{mutation.isError&&<p role="alert">{t.saveFailed}</p>}</section>;}
export function VoiceSetting(){const {t}=useI18n(),{query,mutation}=usePreferences(),[draft,setDraft]=useState<boolean|null>(null);return <div><label className="flex min-h-14 gap-3 items-center text-xl font-bold"><Volume2 aria-hidden/><input type="checkbox" checked={draft??query.data?.voice_enabled??true} disabled={query.isPending||mutation.isPending} onChange={e=>{const value=e.target.checked;setDraft(value);if(!value&&"speechSynthesis" in window)window.speechSynthesis.cancel();mutation.mutate({data:{ownerKey:getOwnerKey(),voice:value}},{onSuccess:()=>setDraft(null),onError:()=>setDraft(null)});}} className="size-6 accent-primary"/>{t.voiceReading}</label>{mutation.isSuccess&&<p role="status">{t.feedbackSaved}</p>}{mutation.isError&&<p role="alert">{t.saveFailed}</p>}</div>;}

export function DeleteData(){const {t}=useI18n(),client=useQueryClient(),navigate=useNavigate(),remove=useServerFn(deleteMyData);const m=useMutation({mutationFn:()=>remove({data:{ownerKey:getOwnerKey()}}),onSuccess:async()=>{forgetDevice();refreshPlates();await client.cancelQueries();client.clear();await navigate({to:"/"});}});return <div className="space-y-3"><Button type="button" size="big" variant="outline" disabled={m.isPending} onClick={()=>{if(window.confirm(t.deleteConfirm))m.mutate();}}><Trash2 aria-hidden/>{t.deleteData}</Button>{m.isError&&<p role="alert">{t.saveFailed}</p>}</div>;}

export function LowDataSetting(){const {t}=useI18n(),{lowData,setLowData}=useLowData();return <div><label className="flex min-h-14 gap-3 items-center text-xl font-bold"><Leaf aria-hidden/><input type="checkbox" checked={lowData} onChange={e=>setLowData(e.target.checked)} className="size-6 accent-primary"/>{t.lowData}</label><p className="text-base text-muted-foreground">{t.lowDataNote}</p></div>;}
/** The same switch as in Settings, small enough for the header. */
export function LowDataToggle(){const {t}=useI18n(),{lowData,setLowData}=useLowData();return <button type="button" aria-pressed={lowData} onClick={()=>setLowData(!lowData)} className={`flex min-h-12 items-center gap-1 rounded-full px-3 text-sm font-bold ${lowData?"bg-primary":"bg-secondary"}`}><Leaf aria-hidden className="size-5 shrink-0"/>{t.lowData}</button>;}
