import {createFileRoute} from '@tanstack/react-router';
import {authenticatedUser} from '@/lib/api-auth.server';
import {apiStore} from '@/lib/api-store.server';

export const Route=createFileRoute('/api/matches/$id/predictions')({server:{handlers:{POST:async({request,params})=>{
 const user=await authenticatedUser(request);if(!user)return Response.json({error:'Authentication required'},{status:401});
 let body:{innings?:number;over?:number;bucket?:string};try{body=await request.json()}catch{return Response.json({error:'Invalid JSON'},{status:400})}
 if(!Number.isInteger(body.innings)||!Number.isInteger(body.over)||!['0-5','6-10','11+'].includes(body.bucket??''))return Response.json({error:'Invalid prediction'},{status:400});
 if(params.id!=='demo')return Response.json({error:'Match not found'},{status:404});
 const result=apiStore.addPrediction({userId:user.id,innings:body.innings!,over:body.over!,bucket:body.bucket!,createdAt:new Date().toISOString()});
 if(!result.created)return Response.json({error:'One prediction is allowed per fan per over',prediction:result.prediction},{status:409});
 return Response.json({prediction:result.prediction},{status:201});
}}}});
