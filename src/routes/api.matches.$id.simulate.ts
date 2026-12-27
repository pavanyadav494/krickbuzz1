import {createFileRoute} from '@tanstack/react-router';
import {authenticatedUser,roleOf} from '@/lib/api-auth.server';
import {publicClient} from '@/lib/match.server';
import {apiStore} from '@/lib/api-store.server';

export const Route=createFileRoute('/api/matches/$id/simulate')({server:{handlers:{POST:async({request,params})=>{
 const user=await authenticatedUser(request);if(!user)return Response.json({error:'Authentication required'},{status:401});
 if(roleOf(user)!=='admin')return Response.json({error:'Admin role required'},{status:403});
 if(params.id!=='demo')return Response.json({error:'Match not found'},{status:404});
 const previous=await publicClient().from('matches').select('innings,cycle,legal_balls').eq('id','demo').single();
 const {data,error}=await publicClient().rpc('simulate_ball',{p_match_id:'demo'});
 if(error)return Response.json({error:'Simulation failed'},{status:503});
 const ball=data?.[0]??data;
 if(previous.data&&ball?.ball_number===1&&ball?.over_number>1){
  const overNumber=ball.over_number-1;
  const overBalls=await publicClient().from('balls').select('runs,extras').eq('match_id','demo').eq('cycle',previous.data.cycle).eq('innings',previous.data.innings).eq('over_number',overNumber);
  const runs=(overBalls.data??[]).reduce((sum,delivery)=>sum+delivery.runs+delivery.extras,0);
  apiStore.resolveOver(previous.data.innings,overNumber,runs);
 }
 return Response.json(ball);
}}}});
