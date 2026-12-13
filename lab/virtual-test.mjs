// Real Chromium WebAuthn ceremonies with virtual authenticator; no physical device or public network.
import {spawn} from "node:child_process";
import {createServer} from "node:http";
import {readFile,mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import assert from "node:assert/strict";
const dir=await mkdtemp(join(tmpdir(),"aeb-webauthn-"));
const source=await readFile(new URL("./webauthn.mjs",import.meta.url));
const server=createServer((req,res)=>{
 if(req.url==="/webauthn.mjs"){res.writeHead(200,{"Content-Type":"text/javascript"});res.end(source);}
 else{res.writeHead(200,{"Content-Type":"text/html"});res.end("<!doctype html><title>Isolated AEB virtual test</title>");}
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const origin="http://localhost:"+server.address().port;
const proc=spawn(process.env.CHROME_BIN||"google-chrome",["--headless=new","--no-sandbox","--disable-dev-shm-usage","--disable-background-networking","--remote-debugging-port=0","--user-data-dir="+dir,"about:blank"],{stdio:"ignore"});
let ws;
try{
 let port;
 for(let i=0;i<100;i++){try{port=(await readFile(join(dir,"DevToolsActivePort"),"utf8")).split("\n")[0];break;}catch{await new Promise(r=>setTimeout(r,100));}}
 assert(port,"Chrome debugging port unavailable");
 const tabs=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json();
 const page=tabs.find(x=>x.type==="page");assert(page);
 ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});
 let serial=0;const waiting=new Map(),events=new Map();
 ws.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.id){const p=waiting.get(m.id);if(p){waiting.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}}else{events.get(m.method)?.(m.params);}});
 function send(method,params={}){return new Promise((resolve,reject)=>{const id=++serial;waiting.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});}
 await send("Page.enable");
 const loaded=new Promise(resolve=>events.set("Page.loadEventFired",resolve));
 await send("Page.navigate",{url:origin});await loaded;
 await send("WebAuthn.enable");
 await send("WebAuthn.addVirtualAuthenticator",{options:{protocol:"ctap2",transport:"internal",hasResidentKey:true,hasUserVerification:true,isUserVerified:true,automaticPresenceSimulation:true}});
 const expression=`(async()=>{
 const M=await import("/webauthn.mjs"), rp="localhost", origin=location.origin, userHandle=M.random();
 const t=M.ticket();
 const c=await navigator.credentials.create({publicKey:{rp:{id:rp,name:"AEB virtual lab"},user:{id:userHandle,name:"virtual-lab",displayName:"virtual lab"},challenge:t.challenge,pubKeyCredParams:[{type:"public-key",alg:-7}],authenticatorSelection:{authenticatorAttachment:"platform",residentKey:"preferred",userVerification:"required"},attestation:"none",timeout:10000}});
 const reg=await M.registerCredential(c,t.consume(),origin,rp,userHandle);
 const a=M.ticket();
 const assertion=await navigator.credentials.get({publicKey:{challenge:a.challenge,rpId:rp,allowCredentials:[{type:"public-key",id:reg.id}],userVerification:"required",timeout:10000}});
 const proof=await M.verifyAssertion(assertion,reg,a.consume(),origin,rp);
 let replay=false;try{a.consume();}catch{replay=true;}
 let altered=false;const sig=new Uint8Array(assertion.response.signature);sig[sig.length-1]^=1;
 try{await M.verifyAssertion({type:"public-key",rawId:assertion.rawId,response:{clientDataJSON:assertion.response.clientDataJSON,authenticatorData:assertion.response.authenticatorData,userHandle:assertion.response.userHandle,signature:sig}},reg,a.challenge,origin,rp);}catch{altered=true;}
 return {registration:!!reg.key,verified:proof.uv&&proof.up,replay,altered};
 })()`;
 const result=await send("Runtime.evaluate",{expression,awaitPromise:true,returnByValue:true,userGesture:true});
 if(result.exceptionDetails)throw Error(JSON.stringify(result.exceptionDetails));
 assert.deepEqual(result.result.value,{registration:true,verified:true,replay:true,altered:true});
 console.log("PASS Chromium virtual WebAuthn: registration, real browser assertion signature, replay rejection, altered signature rejection (4/4)");
}finally{ws?.close();proc.kill();await new Promise(resolve=>server.close(resolve));await new Promise(r=>setTimeout(r,500));await rm(dir,{recursive:true,force:true}).catch(()=>{});}
