import {AppError} from './config.ts';
import {Provider} from './provider.ts';
export type Actor={id:string;display_name:string;email:string;operational_role:'employee'|'manager';permissions:string[]};
export async function actor(provider:Provider,token:string):Promise<Actor>{
 await provider.user(token);
 const result=await provider.rpc<Actor|null>('hub_actor',token);
 if(!result)throw new AppError(403,'ACTIVE_PROFILE_REQUIRED','An active, registered Staff profile is required.');
 return result;
}
export function requires(person:Actor,permission:string){if(!person.permissions.includes(permission))throw new AppError(403,'DENIED');}
