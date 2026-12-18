import {cookies} from 'next/headers';
import {handle} from '../../../lib/server/api';
import {config} from '../../../lib/server/config';
export const runtime='nodejs';
export const dynamic='force-dynamic';
async function dispatch(request:Request,{params}:{params:Promise<{path:string[]}>}){
 const jar=await cookies();
 let secure=true;try{secure=config().secure;}catch{}
 return handle(request,(await params).path.join('/'),{get:n=>jar.get(n)?.value,set:(name,value,maxAge)=>jar.set(name,value,{httpOnly:true,sameSite:'strict',secure,path:'/',maxAge})});
}
export const GET=dispatch;
export const POST=dispatch;
