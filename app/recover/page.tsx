import AuthForm from '../../components/identity/AuthForm';
import {config} from '../../lib/server/config';
export const dynamic='force-dynamic';
export default function Page(){let configured=false;try{config();configured=true;}catch{}return <AuthForm mode="recover" configured={configured}/>;}
