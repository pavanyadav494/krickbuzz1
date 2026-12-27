import {publicClient} from './match.server';
import {localAuth} from './local-auth.server';

export async function authenticatedUser(request:Request){
 const authorization=request.headers.get('authorization');
 if(!authorization?.startsWith('Bearer '))return null;
 const token=authorization.slice(7);
 const local=localAuth.userForToken(token);
 if(local)return local as never;
 const {data,error}=await publicClient().auth.getUser(token);
 if(error||!data.user)return null;
 return data.user;
}

export function roleOf(user:{user_metadata?:Record<string,unknown>;app_metadata?:Record<string,unknown>}){
 return user.app_metadata?.role??user.user_metadata?.role??'fan';
}
