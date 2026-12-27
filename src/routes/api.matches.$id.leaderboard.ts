import {createFileRoute} from '@tanstack/react-router';
import {apiStore} from '@/lib/api-store.server';

export const Route=createFileRoute('/api/matches/$id/leaderboard')({server:{handlers:{GET:({params})=>params.id==='demo'?Response.json(apiStore.leaderboard()):Response.json({error:'Match not found'},{status:404})}}});
