// Scoped bridge: model proposals -> LAB-001 educational authority. No production authentication or persistence.
import {validatePlan} from './relay.mjs';
import {newSession,acceptTurn,applyEvent} from '../gui-lab-001/engine.mjs';
const copy=x=>JSON.parse(JSON.stringify(x));
const require=(ok,reason)=>{if(!ok)throw Error(reason)};
const hostId=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,47}$/.test(x);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function createLedger(){return {state:newSession(),objectives:[],journal:[]}}
function bounded(ledger){require(ledger.journal.length<128,'journal quota')}
export function acceptProposal(ledger,plan,c,policy){
 bounded(ledger);validatePlan(plan,c);
 // Only the trusted experimental host selects this identity, rubric and task approval.
 require(hostId(policy?.lessonId)&&hostId(policy?.objectiveId)&&typeof policy.concept==='string'&&typeof policy.canDo==='string'&&Number.isInteger(policy.objectiveVersion)&&policy.objectiveVersion>=1&&['reception','production','interaction','mediation'].includes(policy.mode)&&Array.isArray(policy.approvedTasks),'host policy');
 require(policy.lessonId.length<=24&&policy.objectiveId.length<=48,'host ID limit');
 require(policy.approvedTasks.every(id=>plan.tasks.some(t=>t.id===id)),'unknown approval');
 const state=ledger.state,revision=(state.turn?.surface.version??0)+1;
 const objective={id:policy.objectiveId,version:policy.objectiveVersion,concept:policy.concept,canDo:policy.canDo,mode:policy.mode};
 const history=ledger.objectives.filter(o=>o.id===objective.id);
 const previous=history.at(-1);
 require(!previous?objective.version===1:objective.version===previous.version?same(objective,previous):objective.version===previous.version+1,'objective version conflict');
 const objectives=previous&&same(previous,objective)?ledger.objectives:[...ledger.objectives,copy(objective)];
 let sources=[];if(c.source){const old=state.sources.find(s=>s.id===c.source.id);require(!old||old.status==='uncertain'&&old.text===c.source.text,'source context changed: relay must refresh');sources=[old??{id:c.source.id,version:1,status:'uncertain',text:c.source.text,provenance:'synthetic'}]}
 const tasks=plan.tasks.map(t=>{
  const id=policy.lessonId+'-'+t.id;require(id.length<=80&&t.choices.every(x=>x.length<=200),'task limits');
  const approved=policy.approvedTasks.includes(t.id);
  const old=state.taskHistory.filter(x=>x.id===id).at(-1);
  // An unchanged exercise keeps its version and cannot earn credit twice.
  const draft={id,version:old?.version??1,objectiveId:objective.id,contextId:policy.lessonId+'-o'+objective.version,prompt:t.prompt,options:t.choices,accepted:[t.correctChoice],hint:'Think about the rule and the examples before answering.',explanation:t.feedback,rubric:{id:approved?'host-closed-v1':'host-review-v1',version:1,method:approved?'closed-alternatives':'provisional-review'},ambiguous:!approved};
  if(old&&!same(old,draft))draft.version=old.version+1;
  return draft;
 });
 const maps=new Map(plan.tasks.map((t,i)=>[t.id,tasks[i].id]));
 const nodes=plan.nodes.map(n=>{
  const p=n.props;switch(n.type){
  case 'Text':return {kind:'text',text:p.text};
  case 'Timeline':return {kind:'timeline',items:[{label:'Start',text:p.before},{label:'End',text:p.after}]};// original schema limits each item to 300
  case 'Spatial':return {kind:'spatial',label:p.label,initial:p.position};
  case 'Exercise':return {kind:'exercise',taskId:maps.get(p.taskId)};
  case 'SourceCheck':return {kind:'sourceCheck',sourceId:p.sourceId};
  default:throw Error('unsupported node');
 }});
 const turn={schemaVersion:1,turnId:'turn-'+revision,explanation:plan.objective,sources,objectives:[objective],tasks,surface:{id:'learning',version:revision,root:{kind:'stack',children:nodes},fallback:plan.objective}};
 const next=acceptTurn(state,turn);
 return {state:next,objectives,journal:[...ledger.journal,{kind:'turn',plan:copy(plan),case:copy(c),policy:copy(policy)}]};
}
export function recordEvent(ledger,event,at){bounded(ledger);const state=applyEvent(ledger.state,event,at);return {...ledger,state,journal:[...ledger.journal,{kind:'event',event:copy(event),at}]}}
export function replayLedger(journal){require(Array.isArray(journal)&&journal.length<=128,'journal bounds');let l=createLedger();for(const j of journal){if(j.kind==='turn')l=acceptProposal(l,j.plan,j.case,j.policy);else if(j.kind==='event')l=recordEvent(l,j.event,j.at);else throw Error('journal kind')}return l}
