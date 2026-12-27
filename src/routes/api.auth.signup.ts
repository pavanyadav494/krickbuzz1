import {createFileRoute} from '@tanstack/react-router';
import {localAuth} from '@/lib/local-auth.server';

export const Route=createFileRoute('/api/auth/signup')({server:{handlers:{POST:async({request})=>{
 let body:{email?:string;password?:string;name?:string};
 try{body=JSON.parse(await request.text())}catch{return Response.json({error:'Invalid JSON'},{status:400})}
 const email=body.email?.trim();const password=body.password;
 if(!email||!password||password.length<6)return Response.json({error:'Email and a password of at least 6 characters are required'},{status:400});
 const local=localAuth.signup(email,password,body.name?.trim()||email.split('@')[0]);
 if(!local.ok)return Response.json({error:local.error},{status:409});
 return Response.json({token:local.token,user:local.user},{status:200});
 return Response.json({token:data.session?.access_token??null,user:data.user?{id:data.user.id,email:data.user.email,name:body.name?.trim()||data.user.email?.split('@')[0],role:'fan'}:null},{status:data.session?200:202});
}}}});
