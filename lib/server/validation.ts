import {AppError} from './config.ts';
export function object(value:unknown,fields:string[]){if(!value||typeof value!=='object'||Array.isArray(value))throw new AppError(400,'INVALID_INPUT'); const result=value as Record<string,unknown>;if(Object.keys(result).some(k=>!fields.includes(k)))throw new AppError(400,'UNEXPECTED_FIELD','This request contains unsupported fields.');return result;}
export function text(value:unknown,max=160){if(typeof value!=='string'||!value.trim()||value.length>max)throw new AppError(400,'INVALID_INPUT');return value.trim();}
export function uuid(value:unknown){const v=text(value,36);if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(v))throw new AppError(400,'INVALID_ID');return v;}
export function email(value:unknown){const v=text(value,254).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))throw new AppError(400,'INVALID_EMAIL');return v;}
export function password(value:unknown){if(typeof value!=='string'||value.length<14||value.length>128)throw new AppError(400,'PASSWORD_LENGTH','Use a password between 14 and 128 characters.');return value;}
