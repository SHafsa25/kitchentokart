import { LANG_INFO, isLang } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Play, Users, ExternalLink } from "lucide-react";
import { getLearning,getKeywords } from "@/lib/learning.functions";
import { getOwnerKey } from "@/lib/owner-key";
import { useI18n } from "@/hooks/use-i18n";
import { useCountry } from "@/hooks/use-country";
import { useLowData } from "@/hooks/use-low-data";
import { Button } from "./ui/button";
import { useHydrated } from "@tanstack/react-router";
export function FindExpert({topic="Which app to join"}:{topic?:string}){
 const {t,lang}=useI18n(),{choice}=useCountry(),load=useServerFn(getKeywords);
 const q=useQuery({queryKey:["linkedin-keywords",choice?.city_id,topic],queryFn:()=>load({data:{city:choice?.city_id??"hyderabad",topic}}),staleTime:600000});
 return <section className="space-y-3 rounded-2xl bg-secondary p-4"><h3 className="flex gap-2 text-xl font-bold"><Users aria-hidden/>{t.findExpert}</h3>{q.data?.map(k=>{const labels=k.labels as Record<string,string>;return <Button asChild key={k.id} size="big" variant="outline"><a target="_blank" rel="noopener noreferrer" href={`https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(k.keywords)}`}><ExternalLink aria-hidden/>{labels[lang]??labels["en"]}</a></Button>;})}{q.isError&&<p role="alert">{t.loadFailed}</p>}<p className="text-sm">{t.linkedinSafety}</p></section>;
}
export function LearningBox({id}:{id:string}){
 const {t,lang}=useI18n(),{lowData}=useLowData(),load=useServerFn(getLearning),hydrated=useHydrated();
 const q=useQuery({queryKey:["learning",id,lang],enabled:hydrated,queryFn:()=>load({data:{ownerKey:getOwnerKey(),id,language:lang}}),staleTime:7*86400000,retry:0});
 const date=(s:string)=>new Intl.DateTimeFormat(lang,{day:"numeric",month:"short",year:"numeric"}).format(new Date(s));
 const older=(s:string)=>{const d=new Date();d.setFullYear(d.getFullYear()-1);return new Date(s)<d;};
 return <><section className="space-y-3 rounded-2xl border-2 p-4"><h3 className="flex gap-2 text-xl font-bold"><Play aria-hidden/>{t.watchLearn}</h3>{q.isPending&&<p role="status">{t.loading}</p>}{q.data?.recommendation?.recommended_url&&<a className="block rounded-xl bg-success/10 p-4 text-lg font-bold underline" href={q.data.recommendation.recommended_url} target="_blank" rel="noopener noreferrer">{t.expertRecommended} · {q.data.recommendation.expert_name}<p>{t.published}: {date(q.data.recommendation.recommended_date!)}</p></a>}{q.data?.filledWithEnglish&&<p className="rounded-xl bg-secondary p-3 text-base">{t.fewVideos}</p>}{q.data?.videos.map(v=><a key={v.id} href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer" className="block space-y-2 rounded-2xl border p-3">{!lowData&&<img src={v.thumbnail} width={320} height={180} loading="lazy" alt="" className="aspect-video w-full rounded-xl object-cover"/>}<p className={lowData?"text-lg font-bold underline":"text-lg font-bold"}>{v.title}</p><p>{v.channel}</p><span className="inline-block rounded-full bg-secondary px-3 py-1 text-sm">{isLang(v.language)?LANG_INFO[v.language].native:v.language}</span><p>{t.published}: {date(v.published)}</p>{older(v.published)&&<p className="rounded-xl bg-warning p-2 text-sm">{t.olderVideo}</p>}</a>)}{q.data&&!q.data.videos.length&&<Button asChild size="big"><a target="_blank" rel="noopener noreferrer" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(q.data.phrase)}&sp=CAI%253D`}><Play aria-hidden/>{t.watchVideos}</a></Button>}{q.isError&&<p role="alert">{t.loadFailed}</p>}<p className="text-sm">{t.videoNotice}</p></section><FindExpert topic={q.data?.topic??"Which app to join"}/></>;
}
