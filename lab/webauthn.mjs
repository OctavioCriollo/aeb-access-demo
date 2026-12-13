// AEB laboratory ONLY. No network, persistent storage, or administrative trust.
const bytes=x=>new Uint8Array(x);
const enc=new TextEncoder();
export const random=()=>crypto.getRandomValues(new Uint8Array(32));
export const b64=x=>btoa(String.fromCharCode(...bytes(x))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
export const equal=(a,b)=>{a=bytes(a);b=bytes(b);return a.length===b.length&&a.every((v,i)=>v===b[i]);};
const need=(ok,reason)=>{if(!ok)throw Error(reason);};
export const sha=async x=>bytes(await crypto.subtle.digest("SHA-256",x));
export const concat=(a,b)=>{a=bytes(a);b=bytes(b);const c=new Uint8Array(a.length+b.length);c.set(a);c.set(b,a.length);return c;};
export function clientCheck(raw,type,challenge,origin){
  const c=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
  need(c.type===type,"Tipo WebAuthn incorrecto");
  need(c.challenge===b64(challenge),"Challenge incorrecto");
  need(c.origin===origin && c.crossOrigin!==true && !("topOrigin" in c),"Origen incorrecto");
}
export async function authCheck(raw,rp,registration=false){
  const a=bytes(raw);need(a.length>=37,"Authenticator data incompleto");
  need(equal(a.slice(0,32),await sha(enc.encode(rp))),"RP ID incorrecto");
  need((a[32]&5)===5,"UP/UV requeridos");
  need(!(a[32]&16)||(a[32]&8),"Flags de backup inválidos");
  need(Boolean(a[32]&64)===registration,"Flag AT incorrecto");
  if(!registration)need(!(a[32]&128)&&a.length===37,"Extensiones no soportadas en laboratorio");
  return {uv:true,up:true,backupEligible:!!(a[32]&8),backedUp:!!(a[32]&16),count:new DataView(a.buffer,a.byteOffset,a.byteLength).getUint32(33)};
}
// WebAuthn ES256 returns ASN.1 DER; Web Crypto consumes fixed-width r||s.
// Only format conversion here, never custom signature cryptography.
export function derToRaw(input){
  const a=bytes(input);let i=0;
  need(a.length>=8&&a.length<=72&&a[i++]===0x30&&a[i++]===a.length-2,"DER secuencia inválida");
  const out=new Uint8Array(64);
  for(let j=0;j<2;j++){
    need(a[i++]===2,"DER entero inválido");
    let n=a[i++];need(n>=1&&n<=33&&i+n<=a.length,"DER longitud inválida");
    let v=a.slice(i,i+n);i+=n;
    need(!(v[0]&128),"DER entero negativo");
    if(v.length>1&&v[0]===0){need(v[1]&128,"DER no canónico");v=v.slice(1);}
    need(v.length<=32&&v.some(x=>x!==0),"DER entero fuera de rango");
    out.set(v,j*32+32-v.length);
  }
  need(i===a.length,"DER bytes extra");return out;
}
export async function registerCredential(c,challenge,origin,rp,userHandle){
  need(c&&c.type==="public-key"&&c.rawId.byteLength>0&&c.rawId.byteLength<=1024,"Credencial inválida");
  const r=c.response;
  clientCheck(r.clientDataJSON,"webauthn.create",challenge,origin);
  need(typeof r.getPublicKey==="function"&&typeof r.getAuthenticatorData==="function"&&r.getPublicKeyAlgorithm()===-7,"ES256 / WebAuthn Level 2 requerido");
  const ad=bytes(r.getAuthenticatorData());
  const flags=await authCheck(ad,rp,true);
  need(ad.length>=55,"Datos de registro incompletos");
  const len=(ad[53]<<8)|ad[54];
  need(len>0&&55+len<ad.length&&equal(ad.slice(55,55+len),c.rawId),"ID de registro incorrecto");
  const spki=r.getPublicKey();need(spki,"Clave pública no disponible");
  const key=await crypto.subtle.importKey("spki",spki,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
  return {id:bytes(c.rawId),key,userHandle:bytes(userHandle),fingerprint:b64(await sha(spki)),flags};
}
export async function verifyAssertion(c,reg,challenge,origin,rp){
  need(c&&c.type==="public-key"&&equal(c.rawId,reg.id),"Credencial incorrecta");
  const r=c.response;
  clientCheck(r.clientDataJSON,"webauthn.get",challenge,origin);
  const flags=await authCheck(r.authenticatorData,rp);
  if(r.userHandle!==null&&r.userHandle!==undefined)need(equal(r.userHandle,reg.userHandle),"User handle incorrecto");
  const signed=concat(r.authenticatorData,await sha(r.clientDataJSON));
  const signature=derToRaw(r.signature);
  need(await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},reg.key,signature,signed),"Firma criptográfica inválida");
  return {...flags,signatureHash:b64(await sha(r.signature))};
}
export function ticket(){
  const challenge=random(),expires=Date.now()+120000;let used=false;
  return {challenge,consume(){need(!used,"Challenge ya utilizado");used=true;need(Date.now()<expires,"Challenge expirado");return challenge;}};
}
// Synthetic fixture: independent ephemeral key and signature, no device passkey.
function rawToDer(raw){
  const a=bytes(raw);const parts=[];
  for(let j=0;j<2;j++){let v=Array.from(a.slice(j*32,j*32+32));while(v.length>1&&v[0]===0)v.shift();if(v[0]&128)v.unshift(0);parts.push(2,v.length,...v);}
  return Uint8Array.from([48,parts.length,...parts]);
}
export async function selftest(){
  const rp="lab.invalid",origin="https://lab.invalid",t=ticket(),id=random(),userHandle=random();
  const pair=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);
  const reg={id,key:pair.publicKey,userHandle};
  const cdata=enc.encode(JSON.stringify({type:"webauthn.get",challenge:b64(t.challenge),origin,crossOrigin:false}));
  const ad=new Uint8Array(37);ad.set(await sha(enc.encode(rp)));ad[32]=5;
  const sig=rawToDer(await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},pair.privateKey,concat(ad,await sha(cdata))));
  const c={type:"public-key",rawId:id,response:{clientDataJSON:cdata,authenticatorData:ad,signature:sig,userHandle}};
  let passed=0;const results=[];
  const check=async(name,fn,accept=false)=>{let ok=false;try{await fn();ok=accept;}catch{ok=!accept;}results.push({name,ok});if(ok)passed++;};
  const verify=(obj=c,rr=reg,ch=t.challenge,o=origin,r=rp)=>verifyAssertion(obj,rr,ch,o,r);
  const createData=enc.encode(JSON.stringify({type:"webauthn.create",challenge:b64(t.challenge),origin,crossOrigin:false}));
  const spki=await crypto.subtle.exportKey("spki",pair.publicKey);
  // Synthetic registration fixture: browser API shape, not an authenticator attestation.
  const ra=new Uint8Array(55+id.length+1);ra.set(ad);ra[32]=69;ra[53]=0;ra[54]=id.length;ra.set(id,55);
  const rc={type:"public-key",rawId:id,response:{clientDataJSON:createData,getPublicKey:()=>spki,getPublicKeyAlgorithm:()=>-7,getAuthenticatorData:()=>ra}};
  await check("Registro sintético e importación de clave",async()=>{const registered=await registerCredential(rc,t.challenge,origin,rp,userHandle);await verify(c,registered);},true);
  await check("Registro con challenge incorrecto",()=>registerCredential(rc,random(),origin,rp,userHandle));
  await check("Registro con ID incorrecto",()=>registerCredential({...rc,rawId:random()},t.challenge,origin,rp,userHandle));
  await check("Firma válida",()=>verify(),true);
  await check("Challenge diferente",()=>verify(c,reg,random()));
  await check("Origen diferente",()=>verify(c,reg,t.challenge,"https://wrong.invalid"));
  await check("RP incorrecto",()=>verify(c,reg,t.challenge,origin,"wrong.invalid"));
  await check("Credencial incorrecta",()=>verify({...c,rawId:random()}));
  const wrong=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},false,["sign","verify"]);
  await check("Clave incorrecta",()=>verify(c,{...reg,key:wrong.publicKey}));
  const bad=ad.slice();bad[32]=1;
  await check("Sin verificación de usuario",()=>verify({...c,response:{...c.response,authenticatorData:bad}}));
  const changed=ad.slice();changed[36]=1;
  await check("Datos firmados alterados",()=>verify({...c,response:{...c.response,authenticatorData:changed}}));
  const badSig=sig.slice();badSig[badSig.length-1]^=1;
  await check("Firma alterada",()=>verify({...c,response:{...c.response,signature:badSig}}));
  await check("User handle incorrecto",()=>verify({...c,response:{...c.response,userHandle:random()}}));
  await check("DER inválido",()=>derToRaw(Uint8Array.of(48,0)));
  await check("Challenge de un uso",()=>t.consume(),true);
  await check("Replay rechazado",()=>t.consume());
  return {passed,total:results.length,results};
}
