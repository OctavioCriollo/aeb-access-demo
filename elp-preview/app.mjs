import {createLedger,acceptProposal,recordEvent,replayLedger} from './gui-lab-003/educational-bridge.mjs';
import {compile} from './gui-lab-003/relay.mjs';
import {fixtures,cases} from './fixtures.mjs';
const c=cases.find(x=>x.id==='S01'),sc=cases.find(x=>x.id==='S06');
const policy={lessonId:'habit',objectiveId:'past-habit',objectiveVersion:1,concept:'Past habits',canDo:'Choose used to.',mode:'production',approvedTasks:['habit']};
const sp={lessonId:'note',objectiveId:'source-review',objectiveVersion:1,concept:'Source verification',canDo:'Confirm an unclear classroom note.',mode:'reception',approvedTasks:[]};
const revised={...fixtures.demo,nodes:fixtures.demo.nodes.map(n=>n.id==='intro'?{...n,props:{text:'Simpler: used to means an old habit.'}}:n)};
let ledger=createLedger(),plan=fixtures.demo,active=c,pol=policy;
const by=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const button=(text,fn)=>{const x=el('button',text);x.type='button';x.addEventListener('click',fn);return x};
const status=t=>{by('status').textContent=t};
function change(p,cs,policy){try{const next=acceptProposal(ledger,p,cs,policy);ledger=next;plan=p;active=cs;pol=policy;render();status('Lesson updated. Previous evidence retained.')}catch(e){status(e.message)}}
function event(action,payload){try{const s=ledger.state;ledger=recordEvent(ledger,{id:'event-'+(s.seq+1),seq:s.seq+1,surfaceId:s.turn.surface.id,surfaceVersion:s.turn.surface.version,action,payload},new Date().toISOString());render();status('Learning event recorded.')}catch(e){status(e.message)}}
function renderNode(n){const s=ledger.state,p=n.props;
 if(n.type==='Stack'){const x=el('div');for(const ch of n.children)x.append(renderNode(ch));return x}
 if(n.type==='Text')return el('p',p.text,'explanation');
 if(n.type==='Timeline'){const x=el('div',undefined,'timeline');x.append(el('div',p.before),el('div',p.after));return x}
 if(n.type==='Exercise'){const x=el('section',undefined,'exercise'),t=s.turn.tasks.find(t=>t.id===pol.lessonId+'-'+p.taskId);if(!t)return el('p','Task unavailable');const a=s.attempts.find(a=>a.taskId===t.id&&a.taskVersion===t.version);x.append(el('h2',t.prompt));const choices=el('div',undefined,'choices');for(const v of t.options){const b=button(v,()=>event('answer',{taskId:t.id,answer:v}));b.disabled=!!a;b.setAttribute('aria-pressed',String(a?.answer===v));choices.append(b)}x.append(choices);if(!a){x.append(button('Show hint',()=>event('hint',{taskId:t.id})));if(s.hints.includes(t.id))x.append(el('p',t.hint,'hint'))}else{x.append(el('p',(a.outcome==='correct'?(a.assistance==='hinted'?'Correct with hint':'Correct independently'):a.outcome==='review'?'Needs review':'Not quite')+' · '+t.explanation,'feedback'))}return x}
 if(n.type==='SourceCheck'){const x=el('section',undefined,'exercise'),src=s.sources.find(q=>q.id===p.sourceId);x.append(el('h2','Check the classroom note'),el('p',src.text),el('p','Source '+src.status+' · v'+src.version,'hint'));if(src.status==='uncertain')x.append(button('Confirm “He has lived here since June.”',()=>event('source.correct',{sourceId:src.id,text:'He has lived here since June.'})));else x.append(el('p','Confirmed. No grade awarded.','feedback'));return x}
 return el('p','Unsupported component in this preview');
}
function render(){const s=ledger.state;by('attempts').textContent=s.attempts.length;by('independent').textContent=s.evidence.filter(x=>x.kind==='independent-success').length;by('revision').textContent=s.turn.surface.version;by('lesson').replaceChildren(renderNode(compile(plan,active).neutral.root));}
by('original').onclick=()=>change(fixtures.demo,c,policy);
by('simplify').onclick=()=>change(revised,c,policy);
by('source').onclick=()=>change(fixtures.source,sc,sp);
by('replay').onclick=()=>{try{ledger=replayLedger(ledger.journal);render();status('History reconstructed from local journal.')}catch(e){status(e.message)}};
by('reset').onclick=()=>{ledger=createLedger();change(fixtures.demo,c,policy);status('Local session reset.')};
change(fixtures.demo,c,policy);status('Ready. Try an answer, then simplify.');
