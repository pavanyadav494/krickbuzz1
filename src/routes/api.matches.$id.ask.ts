import {createFileRoute} from '@tanstack/react-router';
import {authenticatedUser} from '@/lib/api-auth.server';
import {publicClient,readMatch} from '@/lib/match.server';

export const Route=createFileRoute('/api/matches/$id/ask')({server:{handlers:{POST:async({request,params})=>{
 const user=await authenticatedUser(request);if(!user)return Response.json({error:'Authentication required'},{status:401});
 let body:{question?:string};try{body=await request.json()}catch{return Response.json({error:'Invalid JSON'},{status:400})}
 const question=body.question?.trim();if(!question)return Response.json({error:'Question is required'},{status:400});
 if(params.id!=='demo')return Response.json({error:'Match not found'},{status:404});
 const {match,balls}=await readMatch();
 const q=question.toLowerCase();
 if(/top scorer|highest scorer|most runs/.test(q)){
  const totals=new Map<string,number>();for(const ball of balls)totals.set(ball.batter,(totals.get(ball.batter)??0)+ball.runs);
  const top=[...totals.entries()].sort((a,b)=>b[1]-a[1])[0];
  return Response.json({answer:top?`${top[0]} is the top scorer with ${top[1]} runs.`:'No batter has scored in the available match data.'});
 }
 if(/run rate|current run rate|crr/.test(q)){
  const overs=match.legal_balls/6;const rate=overs?match.runs/overs:0;
  return Response.json({answer:`The current run rate is ${rate.toFixed(2)} runs per over.`});
 }
 if(/score|runs|wickets|status/.test(q))return Response.json({answer:`The current score is ${match.runs}/${match.wickets} after ${Math.floor(match.legal_balls/6)}.${match.legal_balls%6} overs.`});
 return Response.json({answer:'I can answer only score, run-rate, and top-scorer questions from the stored match data.'});
}}}});
