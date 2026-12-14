const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("");
const payload={data:"Android transport fixture 0123456789",message_id:id,operation:"lab.echo",protocol:"AEB-COMM-LAB-V1"};
const body="AEB_COMM_LAB_V1\n"+JSON.stringify(payload);
document.getElementById("preview").textContent=body;
const url=new URL("https://github.com/OctavioCriollo/ai-english-learning-platform/issues/new");
url.searchParams.set("title","[AEB COMM LAB] Android transport test");
url.searchParams.set("body",body);
document.getElementById("send").href=url.href;
