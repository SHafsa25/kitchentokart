import {useQuery,useMutation,useQueryClient} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {useHydrated} from "@tanstack/react-router";
import {getPreferences,savePreferences} from "@/lib/responsible.functions";
import {getOwnerKey} from "@/lib/owner-key";
export function usePreferences(){const hydrated=useHydrated(),load=useServerFn(getPreferences),save=useServerFn(savePreferences),client=useQueryClient();const query=useQuery({queryKey:["preferences"],enabled:hydrated,queryFn:()=>load({data:{ownerKey:getOwnerKey()}})});const mutation=useMutation({mutationFn:save,onSuccess:()=>client.invalidateQueries({queryKey:["preferences"]})});return {query,mutation};}
