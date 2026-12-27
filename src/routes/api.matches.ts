import {createFileRoute} from '@tanstack/react-router';
export const Route = createFileRoute('/api/matches')({server:{handlers:{GET:async()=>{const {publicClient}=await import('@/lib/match.server'); const {data,error}=await publicClient().from('matches').select('*'); return error?Response.json({error:'Matches unavailable'},{status:503}):Response.json(data);}}}});
