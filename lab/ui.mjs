import {random,ticket,registerCredential,verifyAssertion,selftest} from "./webauthn.mjs";
const by=id=>document.getElementById(id);
const origin="https://octaviocriollo.github.io",rp="octaviocriollo.github.io";
let reg=null,busy=false,controller=null;
function show(id){for(const x of ["request","verify","result"])by(x).hidden=x!==id;}
function controls(){by("approve").disabled=busy||!reg;by("register").disabled=busy;by("selftest").disabled=busy;by("deny").disabled=busy;}
function report(ok,title,message,evidence=""){by("symbol").textContent=ok?"✓":"×";by("heading").textContent=title;by("message").textContent=message;by("evidence").textContent=evidence;by("evidence").hidden=!evidence;show("result");}
function ready(){if(!window.isSecureContext||location.origin!==origin||!window.PublicKeyCredential||!navigator.credentials?.create||!navigator.credentials?.get||!crypto.subtle)throw Error("Abre el laboratorio HTTPS directamente en Chrome o un navegador compatible.");}
function fail(e){report(false,"Prueba no completada",e.name==="NotAllowedError"||e.name==="AbortError"?"Cancelación, tiempo agotado o autenticador no disponible.":String(e.message||e));}
async function run(task){if(busy)return;busy=true;controls();controller=new AbortController();try{ready();await task(controller.signal);}catch(e){fail(e);}finally{controller=null;busy=false;controls();}}
by("register").onclick=()=>run(async signal=>{
  reg=null;const t=ticket(),userHandle=random();show("verify");
  const c=await navigator.credentials.create({signal,publicKey:{rp:{id:rp,name:"AEB Secure Access LAB ONLY"},user:{id:userHandle,name:"aeb-lab-"+Date.now(),displayName:"AEB prueba (no administrativa)"},challenge:t.challenge,pubKeyCredParams:[{type:"public-key",alg:-7}],authenticatorSelection:{authenticatorAttachment:"platform",residentKey:"preferred",userVerification:"required"},attestation:"none",timeout:90000}});
  reg=await registerCredential(c,t.consume(),origin,rp,userHandle);
  by("state").textContent="Registro local completado. Ahora autoriza la solicitud sintética.";
  report(true,"Passkey registrada","Clave pública experimental importada. Falta demostrar posesión de la clave privada mediante una firma real.","Algoritmo: ES256 / P-256\nUV: sí\nUP: sí\nSHA-256 clave pública: "+reg.fingerprint);
});
by("approve").onclick=()=>run(async signal=>{
  if(!reg)throw Error("Registra primero la passkey experimental.");
  const t=ticket();show("verify");
  const c=await navigator.credentials.get({signal,publicKey:{challenge:t.challenge,rpId:rp,allowCredentials:[{type:"public-key",id:reg.id}],userVerification:"required",timeout:90000}});
  const evidence=await verifyAssertion(c,reg,t.consume(),origin,rp);
  report(true,"Firma real verificada","La firma WebAuthn es válida para esta credencial y este desafío. No se ha autorizado ni ejecutado ninguna operación en AEB.","Algoritmo: ES256\nChallenge: coincide / consumido\nOrigen y RP ID: coinciden\nUV y UP: sí\nSHA-256 firma: "+evidence.signatureHash+"\nContador: "+evidence.count+"\nBackup elegible: "+evidence.backupEligible);
});
by("deny").onclick=()=>report(false,"Solicitud rechazada","Rechazo local; no se ha enviado ninguna decisión al servidor.");
by("cancel").onclick=()=>controller?.abort();
by("reset").onclick=()=>show("request");
by("selftest").onclick=()=>run(async()=>{
  const r=await selftest();by("testoutput").hidden=false;by("testoutput").textContent=r.passed+"/"+r.total+"\n"+r.results.map(x=>(x.ok?"PASS ":"FAIL ")+x.name).join("\n");
});
controls();
try{ready();}catch(e){by("state").textContent=e.message;}
