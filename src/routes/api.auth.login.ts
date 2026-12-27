import {createFileRoute} from '@tanstack/react-router';
import {localAuth} from '@/lib/local-auth.server';

export const Route=createFileRoute('/api/auth/login')({server:{handlers:{POST:async({request})=>{
 let body:{email?:string;password?:string};
 try{body=JSON.parse(await request.text())}catch{return Response.json({error:'Invalid JSON'},{status:400})}
 if(!body.email||!body.password)return Response.json({error:'Email and password are required'},{status:400});
 const local=localAuth.login(body.email!,body.password);
 if(local.ok)return Response.json({token:local.token,user:local.user});
 return Response.json({error:local.error},{status:401});
}}}});
