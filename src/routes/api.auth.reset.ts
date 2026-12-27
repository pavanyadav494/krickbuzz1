import {createFileRoute} from '@tanstack/react-router';
import {localAuth} from '@/lib/local-auth.server';

export const Route=createFileRoute('/api/auth/reset')({server:{handlers:{POST:async({request})=>{
 let body:{email?:string;password?:string};
 try{body=JSON.parse(await request.text())}catch{return Response.json({error:'Invalid JSON'},{status:400})}
 if(!body.email||!body.password||body.password.length<6)return Response.json({error:'Email and a password of at least 6 characters are required'},{status:400});
 const result=localAuth.reset(body.email,body.password);
 return result.ok?Response.json({message:'Password updated. You can sign in now.'}):Response.json({error:result.error},{status:404});
}}}});
