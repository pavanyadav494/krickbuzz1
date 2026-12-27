import {createFileRoute} from '@tanstack/react-router';

export const Route=createFileRoute('/ws')({server:{handlers:{GET:async({request})=>{
 const url=new URL(request.url);
 const matchId=url.searchParams.get('matchId')??'demo';
 const since=Number(url.searchParams.get('since')??0);
 const {publicClient}=await import('@/lib/match.server');
 const {data,error}=await publicClient().from('balls').select('*').eq('match_id',matchId).gt('seq',since).order('seq');
 if(error)return Response.json({error:'Feed unavailable'},{status:503});
 return Response.json((data??[]).map(ball=>({...ball,type:'ball'})));
}}}});
