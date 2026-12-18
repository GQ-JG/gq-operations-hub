const required=['SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','GQ_TEST_PASSWORD','APP_ORIGIN'];
if(process.env.APP_ENV!=='development'||process.env.GQ_TEST_DATA_ONLY!=='true'||required.some(k=>!process.env[k])){console.error('Integration tests blocked: configure the local development environment and disposable fixtures first.');process.exit(2);}
const local=u=>['127.0.0.1','localhost','[::1]'].includes(new URL(u).hostname);
if(!local(process.env.SUPABASE_URL)||!local(process.env.APP_ORIGIN)){console.error('Integration tests only target local disposable services.');process.exit(2);}
