import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
export function publicClient() {
 const key = process.env['SUPABASE_PUBLISHABLE_KEY']!;
 return createClient<Database>(process.env['SUPABASE_URL']!, key, { auth: { persistSession:false, autoRefreshToken:false }, global: { fetch: (input,init) => { const headers = new Headers(init?.headers); if(key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization'); headers.set('apikey',key); return fetch(input,{...init,headers}); } } });
}
export async function readMatch() {
 const db = publicClient();
 const {data:match,error} = await db.from('matches').select('*').eq('id','demo').single();
 if(error) throw new Error('The live match is temporarily unavailable. Please try again.');
 const {data:balls,error:ballError} = await db.from('balls').select('*').eq('match_id','demo').eq('cycle',match.cycle).eq('innings',match.innings).order('seq',{ascending:false}).limit(160);
 if(ballError) throw new Error('Could not load deliveries.');
 return {match,balls:(balls ?? []).reverse()};
}
