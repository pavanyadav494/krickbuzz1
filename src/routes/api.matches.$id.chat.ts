import {createFileRoute} from '@tanstack/react-router';
import {authenticatedUser} from '@/lib/api-auth.server';
import {apiStore} from '@/lib/api-store.server';

export const Route=createFileRoute('/api/matches/$id/chat')({server:{handlers:{
 GET:({params})=>params.id==='demo'?Response.json(apiStore.chat()):Response.json({error:'Match not found'},{status:404}),
 POST:async({request,params})=>{
  if(params.id!=='demo')return Response.json({error:'Match not found'},{status:404});
  const user=await authenticatedUser(request);if(!user)return Response.json({error:'Authentication required'},{status:401});
  let body:{text?:string};try{body=await request.json()}catch{return Response.json({error:'Invalid JSON'},{status:400})}
  const text=body.text?.trim();if(!text)return Response.json({error:'Message text is required'},{status:400});if(text.length>500)return Response.json({error:'Message is too long'},{status:400});
  const result=apiStore.addChat({id:`chat-${Date.now()}-${Math.random().toString(36).slice(2)}`,userId:user.id,text,createdAt:new Date().toISOString()});
  return result.ok?Response.json({message:result.chat},{status:201}):Response.json({error:result.error},{status:result.status});
 }
}}});
