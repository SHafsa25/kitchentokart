import {useState} from "react";
import {useQuery,useMutation,useQueryClient} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {getEvidence,sendFeedback} from "@/lib/responsible.functions";
import {getOwnerKey} from "@/lib/owner-key";
import {useI18n} from "@/hooks/use-i18n";
import {reportSchema} from "@/lib/money";
import {z} from "zod";
import {Button} from "./ui/button";
import {ThumbsUp,ThumbsDown,Flag,UserRound,Info} from "lucide-react";
export function AnswerControls({id}:{id:string}){const {t,lang}=useI18n(),client=useQueryClient(),load=useServerFn(getEvidence),send=useServerFn(sendFeedback),[open,setOpen]=useState(false),[report,setReport]=useState(false);
 const evidence=useQuery({queryKey:["evidence",id],enabled:open,queryFn:()=>load({data:{ownerKey:getOwnerKey(),id}})});
 const m=useMutation({mutationFn:(v:{kind:"up"|"down"|"report"|"human";reason?:"wrong_numbers"|"wrong_language"|"not_helpful"|"unsafe"})=>send({data:{ownerKey:getOwnerKey(),id,...v}}),onSuccess:()=>{client.invalidateQueries({queryKey:["recent-advice"]});client.invalidateQueries({queryKey:["expert-groups"]});setReport(false);}});
 const saved=reportSchema.safeParse(evidence.data?.money_report);
 const raw=z.object({dishes:z.array(z.object({name:z.string(),cost:z.number().nullable(),price:z.number().nullable()})),fees:z.array(z.object({app_name:z.string(),rate:z.number(),source_url:z.string(),last_checked:z.string()}))}).safeParse(evidence.data?.evidence);
 const dishes=saved.success?[saved.data.answers.dish]:raw.success?raw.data.dishes:[];
 const fees=saved.success?saved.data.fees.map(f=>({...f,rate:saved.data.answers.rates[f.id]??f.demo_rate})):raw.success?raw.data.fees:[];
 return <div className="space-y-3"><details onToggle={e=>setOpen(e.currentTarget.open)} className="rounded-xl border p-3"><summary className="min-h-12 cursor-pointer text-lg font-bold">{t.whyAnswer}</summary>{evidence.isPending?<p role="status">{t.loading}</p>:<div className="space-y-2">{dishes.map(d=><p key={d.name}>{d.name} · {t.cost}: {d.cost} · {t.price}: {d.price}</p>)}{fees.map(f=><p key={f.app_name}><bdi>{f.app_name}</bdi> · {f.rate}% · <a className="underline" href={f.source_url} target="_blank" rel="noopener noreferrer">{t.source}</a> · {t.lastChecked}: {new Intl.DateTimeFormat(lang,{day:"numeric",month:"short",year:"numeric"}).format(new Date(f.last_checked))}</p>)}{!dishes.length&&!fees.length&&<p>{t.noEvidence}</p>}<p>{t.numbersEstimate}</p></div>}</details><p className="flex gap-2 text-sm"><Info aria-hidden className="size-5 shrink-0"/>{t.aiMistakes}</p><div className="grid grid-cols-2 gap-2"><Button variant="outline" disabled={m.isPending} onClick={()=>m.mutate({kind:"up"})}><ThumbsUp aria-hidden/>{t.helpful}</Button><Button variant="outline" disabled={m.isPending} onClick={()=>m.mutate({kind:"down"})}><ThumbsDown aria-hidden/>{t.notHelpful}</Button></div><Button size="big" variant="outline" onClick={()=>setReport(!report)}><Flag aria-hidden/>{t.reportAnswer}</Button>{report&&<div className="grid gap-2">{[["wrong_numbers",t.wrongNumbers],["wrong_language",t.wrongLanguage],["not_helpful",t.notHelpful],["unsafe",t.unsafe]].map(([reason,label])=><Button key={reason} disabled={m.isPending} variant="outline" onClick={()=>m.mutate({kind:"report",reason:reason as "wrong_numbers"|"wrong_language"|"not_helpful"|"unsafe"})}>{label}</Button>)}</div>}<Button size="big" variant="outline" disabled={m.isPending} onClick={()=>m.mutate({kind:"human"})}><UserRound aria-hidden/>{t.askHuman}</Button>{m.isSuccess&&<p role="status">{t.feedbackSaved}</p>}{m.isError&&<p role="alert">{t.saveFailed}</p>}</div>;
}
