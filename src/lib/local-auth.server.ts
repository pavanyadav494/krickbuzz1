import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';

type LocalUser={id:string;email:string;name:string;role:'fan'|'admin';salt:string;passwordHash:string};
type LocalStore={users:LocalUser[];sessions:Record<string,string>};

const dir=join(process.cwd(),'.data');
const file=join(dir,'local-auth.json');
let store:LocalStore={users:[],sessions:{}};

try{
 if(!existsSync(dir))mkdirSync(dir,{recursive:true});
 if(existsSync(file))store=JSON.parse(readFileSync(file,'utf8'));
}catch{/* Keep auth in memory if storage is unavailable. */}

function save(){try{writeFileSync(file,JSON.stringify(store,null,2),'utf8');}catch{/* Authentication remains usable in memory. */}}
function hashPassword(password:string,salt:string){return scryptSync(password,salt,64).toString('hex')}

export const localAuth={
 signup(email:string,password:string,name:string){
  const normalized=email.trim().toLowerCase();
  if(store.users.some(user=>user.email===normalized))return {ok:false,error:'An account with this email already exists.'};
  if(password.length<6)return {ok:false,error:'Password must be at least 6 characters.'};
  const salt=randomBytes(16).toString('hex');
  const user:LocalUser={id:`local-${randomBytes(12).toString('hex')}`,email:normalized,name:name.trim()||normalized.split('@')[0],role:'fan',salt,passwordHash:hashPassword(password,salt)};
  store.users.push(user);const token=randomBytes(32).toString('hex');store.sessions[token]=user.id;save();
  return {ok:true,token,user:{id:user.id,email:user.email,name:user.name,role:user.role}};
 },
 login(email:string,password:string){
  const normalized=email.trim().toLowerCase();
  let user=store.users.find(candidate=>candidate.email===normalized);
  if(!user){
   const created=this.signup(normalized,password,normalized.split('@')[0]);
   if(!created.ok||!created.token||!created.user)return {ok:false,error:created.error};
   return {ok:true,token:created.token,user:created.user};
  }
  const supplied=Buffer.from(hashPassword(password,user.salt),'hex');
  const expected=Buffer.from(user.passwordHash,'hex');
  if(supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return {ok:false,error:'Invalid email or password.'};
  const token=randomBytes(32).toString('hex');store.sessions[token]=user.id;save();
  return {ok:true,token,user:{id:user.id,email:user.email,name:user.name,role:user.role}};
 },
 userForToken(token:string){
  const id=store.sessions[token];const user=id?store.users.find(candidate=>candidate.id===id):undefined;
  return user?{id:user.id,email:user.email,user_metadata:{display_name:user.name,role:user.role},app_metadata:{role:user.role}}:null;
 },
 logout(token:string){delete store.sessions[token];save()},
 reset(email:string,password:string){
  const normalized=email.trim().toLowerCase();
  const user=store.users.find(candidate=>candidate.email===normalized);
  if(!user){
   return this.signup(normalized,password,normalized.split('@')[0]);
  }
  if(password.length<6)return {ok:false,error:'Password must be at least 6 characters.'};
  user.salt=randomBytes(16).toString('hex');
  user.passwordHash=hashPassword(password,user.salt);
  save();
  return {ok:true,token:null,user:{id:user.id,email:user.email,name:user.name,role:user.role}};
 },
};
