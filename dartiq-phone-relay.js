/* DARTIQ secure temporary phone score relay. No video or player identity. */
(function(){
"use strict";
const endpoint="https://usglrseckxwcdykrwuvh.supabase.co/functions/v1/dartiq-camera-pair";
async function request(data){
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),8500);
 try{
  const r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data),signal:c.signal,referrerPolicy:"no-referrer",cache:"no-store"});
  const j=await r.json();if(!r.ok){const e=new Error(j.error||"Pairing HTTP "+r.status);e.status=r.status;throw e}return j;
 }finally{clearTimeout(timer)}
}
function connect({id,token,role,onMessage,onStatus}){
 let running=true,cursor=0,queue=[],timer=null,busy=false,failures=0;
 function schedule(ms){if(running){clearTimeout(timer);timer=setTimeout(tick,ms)}}
 async function tick(){
  if(!running||busy)return;busy=true;
  const batch=queue.slice(0,20);
  try{
   const r=await request({action:"exchange",id,token,role,since:cursor,messages:batch});
   if(!running)return;
   queue.splice(0,batch.length);failures=0;onStatus?.("online");
   for(const event of r.messages||[]){
    if(event.seq<=cursor)continue;
    await onMessage(event.payload);
    cursor=event.seq;
   }
  }catch(e){
   if(!running)return;
   failures++;
   if(e.status===410||e.status===403){running=false;onStatus?.("closed",e.message);return}
   onStatus?.("offline",e.message);
  }finally{busy=false;if(running)schedule(failures?Math.min(5000,850*2**Math.min(3,failures)):queue.length?20:850)}
 }
 schedule(0);
 return {
  send(payload){
   if(!running)return false;
   // Preview updates may be coalesced only if not part of an in-flight batch.
   if(queue.length>=160){onStatus?.("offline","Connection queue full. Pause play.");return false}
   queue.push({id:crypto.randomUUID(),payload});if(!busy)schedule(0);return true;
  },
  stop(){running=false;clearTimeout(timer)},
  async close(){running=false;clearTimeout(timer);if(role==="laptop")try{await request({action:"close",id,token,role})}catch(e){}}
 };
}
window.DARTIQPair={create:()=>request({action:"create"}),connect};
})();