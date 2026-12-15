export const SCHEMA = {
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "urn:elp:semantic-turn:1",
  "$defs": {
    "source": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "version": {
          "type": "integer",
          "minimum": 1,
          "maximum": 1000000
        },
        "status": {
          "enum": [
            "uncertain",
            "verified"
          ]
        },
        "text": {
          "type": "string",
          "minLength": 1,
          "maxLength": 4000
        },
        "provenance": {
          "enum": [
            "synthetic",
            "learner-confirmed"
          ]
        }
      },
      "required": [
        "id",
        "version",
        "status",
        "text",
        "provenance"
      ],
      "additionalProperties": false
    },
    "objective": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "version": {
          "type": "integer",
          "minimum": 1,
          "maximum": 1000000
        },
        "concept": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        "canDo": {
          "type": "string",
          "minLength": 1,
          "maxLength": 300
        },
        "mode": {
          "enum": [
            "reception",
            "production",
            "interaction",
            "mediation"
          ]
        }
      },
      "required": [
        "id",
        "version",
        "concept",
        "canDo",
        "mode"
      ],
      "additionalProperties": false
    },
    "sourceRef": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "version": {
          "type": "integer",
          "minimum": 1,
          "maximum": 1000000
        }
      },
      "required": [
        "id",
        "version"
      ],
      "additionalProperties": false
    },
    "rubric": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "version": {
          "type": "integer",
          "minimum": 1,
          "maximum": 1000000
        },
        "method": {
          "enum": [
            "closed-alternatives",
            "provisional-review"
          ]
        }
      },
      "required": [
        "id",
        "version",
        "method"
      ],
      "additionalProperties": false
    },
    "task": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "version": {
          "type": "integer",
          "minimum": 1,
          "maximum": 1000000
        },
        "objectiveId": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "contextId": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "prompt": {
          "type": "string",
          "minLength": 1,
          "maxLength": 500
        },
        "options": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1,
            "maxLength": 200
          },
          "maxItems": 8,
          "minItems": 2
        },
        "accepted": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1,
            "maxLength": 200
          },
          "maxItems": 8,
          "minItems": 1
        },
        "hint": {
          "type": "string",
          "minLength": 1,
          "maxLength": 400
        },
        "explanation": {
          "type": "string",
          "minLength": 1,
          "maxLength": 500
        },
        "rubric": {
          "$ref": "#/$defs/rubric"
        },
        "ambiguous": {
          "type": "boolean"
        },
        "sourceRef": {
          "$ref": "#/$defs/sourceRef"
        }
      },
      "required": [
        "id",
        "version",
        "objectiveId",
        "contextId",
        "prompt",
        "options",
        "accepted",
        "hint",
        "explanation",
        "rubric",
        "ambiguous"
      ],
      "additionalProperties": false
    },
    "node": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "kind": {
              "const": "heading"
            },
            "text": {
              "type": "string",
              "minLength": 1,
              "maxLength": 200
            }
          },
          "required": [
            "kind",
            "text"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "const": "text"
            },
            "text": {
              "type": "string",
              "minLength": 1,
              "maxLength": 4000
            }
          },
          "required": [
            "kind",
            "text"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "const": "stack"
            },
            "children": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/node"
              },
              "maxItems": 12,
              "minItems": 1
            }
          },
          "required": [
            "kind",
            "children"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "const": "grid"
            },
            "children": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/node"
              },
              "maxItems": 6,
              "minItems": 1
            }
          },
          "required": [
            "kind",
            "children"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "const": "card"
            },
            "title": {
              "type": "string",
              "minLength": 1,
              "maxLength": 200
            },
            "children": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/node"
              },
              "maxItems": 12,
              "minItems": 1
            }
          },
          "required": [
            "kind",
            "title",
            "children"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "const": "table"
            },
            "headers": {
              "type": "array",
              "items": {
                "type": "string",
                "minLength": 1,
                "maxLength": 100
              },
              "maxItems": 4,
              "minItems": 1
            },
            "rows": {
              "type": "array",
              "items": {
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 300
                },
                "maxItems": 4,
                "minItems": 1
              },
              "maxItems": 10,
              "minItems": 1
            }
          },
          "required": [
            "kind",
            "headers",
            "rows"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "const": "timeline"
            },
            "items": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "label": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 80
                  },
                  "text": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 300
                  }
                },
                "required": [
                  "label",
                  "text"
                ],
                "additionalProperties": false
              },
              "maxItems": 8,
              "minItems": 2
            }
          },
          "required": [
            "kind",
            "items"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "const": "spatial"
            },
            "label": {
              "type": "string",
              "minLength": 1,
              "maxLength": 200
            },
            "initial": {
              "enum": [
                "above",
                "below",
                "inside",
                "beside"
              ]
            }
          },
          "required": [
            "kind",
            "label",
            "initial"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "const": "exercise"
            },
            "taskId": {
              "type": "string",
              "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
            }
          },
          "required": [
            "kind",
            "taskId"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "const": "sourceCheck"
            },
            "sourceId": {
              "type": "string",
              "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
            }
          },
          "required": [
            "kind",
            "sourceId"
          ],
          "additionalProperties": false
        }
      ]
    },
    "surface": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "version": {
          "type": "integer",
          "minimum": 1,
          "maximum": 1000000
        },
        "root": {
          "$ref": "#/$defs/node"
        },
        "fallback": {
          "type": "string",
          "minLength": 1,
          "maxLength": 4000
        }
      },
      "required": [
        "id",
        "version",
        "root",
        "fallback"
      ],
      "additionalProperties": false
    },
    "event": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "surfaceId": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "surfaceVersion": {
          "type": "integer",
          "minimum": 1,
          "maximum": 1000000
        },
        "seq": {
          "type": "integer",
          "minimum": 1,
          "maximum": 1000000
        },
        "action": {
          "enum": [
            "answer",
            "hint",
            "move",
            "source.correct"
          ]
        },
        "payload": {
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "taskId": {
                  "type": "string",
                  "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
                },
                "answer": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 200
                }
              },
              "required": [
                "taskId",
                "answer"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "taskId": {
                  "type": "string",
                  "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
                }
              },
              "required": [
                "taskId"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "position": {
                  "enum": [
                    "above",
                    "below",
                    "inside",
                    "beside"
                  ]
                }
              },
              "required": [
                "position"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "sourceId": {
                  "type": "string",
                  "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
                },
                "text": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 4000
                }
              },
              "required": [
                "sourceId",
                "text"
              ],
              "additionalProperties": false
            }
          ]
        }
      },
      "required": [
        "id",
        "surfaceId",
        "surfaceVersion",
        "seq",
        "action",
        "payload"
      ],
      "additionalProperties": false
    },
    "attempt": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "taskId": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "taskVersion": {
          "type": "integer",
          "minimum": 1,
          "maximum": 1000000
        },
        "objectiveId": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "contextId": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "answer": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "assistance": {
          "enum": [
            "independent",
            "hinted"
          ]
        },
        "outcome": {
          "enum": [
            "correct",
            "incorrect",
            "review"
          ]
        },
        "rubric": {
          "$ref": "#/$defs/rubric"
        },
        "sourceRef": {
          "$ref": "#/$defs/sourceRef"
        },
        "at": {
          "type": "string",
          "minLength": 1,
          "maxLength": 40
        }
      },
      "required": [
        "id",
        "taskId",
        "taskVersion",
        "objectiveId",
        "contextId",
        "answer",
        "assistance",
        "outcome",
        "rubric",
        "at"
      ],
      "additionalProperties": false
    },
    "evidence": {
      "type": "object",
      "properties": {
        "attemptId": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "objectiveId": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "kind": {
          "enum": [
            "independent-success",
            "assisted-practice",
            "retry",
            "needs-review"
          ]
        },
        "at": {
          "type": "string",
          "minLength": 1,
          "maxLength": 40
        }
      },
      "required": [
        "attemptId",
        "objectiveId",
        "kind",
        "at"
      ],
      "additionalProperties": false
    },
    "review": {
      "type": "object",
      "properties": {
        "objectiveId": {
          "type": "string",
          "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
        },
        "reason": {
          "enum": [
            "independent-success",
            "assisted-practice",
            "retry",
            "needs-review"
          ]
        },
        "dueDays": {
          "type": "integer",
          "minimum": 0,
          "maximum": 7
        }
      },
      "required": [
        "objectiveId",
        "reason",
        "dueDays"
      ],
      "additionalProperties": false
    }
  },
  "type": "object",
  "properties": {
    "schemaVersion": {
      "const": 1
    },
    "turnId": {
      "type": "string",
      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,79}$"
    },
    "explanation": {
      "type": "string",
      "minLength": 1,
      "maxLength": 4000
    },
    "sources": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/source"
      },
      "maxItems": 4,
      "minItems": 0
    },
    "objectives": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/objective"
      },
      "maxItems": 8,
      "minItems": 0
    },
    "tasks": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/task"
      },
      "maxItems": 8,
      "minItems": 0
    },
    "surface": {
      "$ref": "#/$defs/surface"
    }
  },
  "required": [
    "schemaVersion",
    "turnId",
    "explanation",
    "sources",
    "objectives",
    "tasks",
    "surface"
  ],
  "additionalProperties": false
};
function req(ok,msg){if(!ok)throw Error(msg);}

function clone(x){return JSON.parse(JSON.stringify(x));}

function shape(x,r,d=0){req(d<=32,"depth");if(r.$ref)return shape(x,SCHEMA.$defs[r.$ref.split("/").pop()],d+1);if(r.anyOf){req(r.anyOf.some(a=>{try{shape(x,a,d+1);return true}catch{return false}}),"variant");return}if(Object.hasOwn(r,"const"))req(x===r.const,"const");if(r.enum)req(r.enum.includes(x),"enum");if(r.type==="string"){req(typeof x==="string"&&x.length>=(r.minLength??0)&&x.length<=(r.maxLength??Infinity),"string");if(r.pattern)req(new RegExp(r.pattern).test(x),"pattern")}if(r.type==="integer")req(Number.isInteger(x)&&x>=(r.minimum??-Infinity)&&x<=(r.maximum??Infinity),"integer");if(r.type==="boolean")req(typeof x==="boolean","boolean");if(r.type==="array"){req(Array.isArray(x)&&x.length>=(r.minItems??0)&&x.length<=(r.maxItems??Infinity),"array");x.forEach(y=>shape(y,r.items,d+1))}if(r.type==="object"){req(x!==null&&typeof x==="object"&&!Array.isArray(x),"object");for(const k of r.required??[])req(Object.hasOwn(x,k),"missing "+k);for(const k of Object.keys(x)){req(Object.hasOwn(r.properties,k),"unknown "+k);shape(x[k],r.properties[k],d+1)}}}

function norm(x){return x.trim().toLowerCase().replace(/\s+/g," ")}

function nodes(n){return [n,...(n.children??[]).flatMap(nodes)]}

function validateTurn(t){req(JSON.stringify(t).length<=50000,"size");shape(t,SCHEMA);for(const a of [t.sources,t.objectives,t.tasks])req(new Set(a.map(x=>x.id)).size===a.length,"duplicate id");for(const a of t.tasks){req(t.objectives.some(x=>x.id===a.objectiveId),"objective");const opts=a.options.map(norm);req(new Set(opts).size===opts.length&&a.accepted.every(x=>opts.includes(norm(x))),"answers");if(a.sourceRef)req(t.sources.some(x=>x.id===a.sourceRef.id&&x.version===a.sourceRef.version&&x.status==="verified"),"unverified source")}let count=0;const seen=new Set();function walk(n,d){req(++count<=80&&d<=6,"surface limit");if(n.kind==="table")req(n.rows.every(x=>x.length===n.headers.length),"table width");if(n.kind==="exercise"){req(t.tasks.some(x=>x.id===n.taskId)&&!seen.has(n.taskId),"exercise ref");seen.add(n.taskId)}if(n.kind==="sourceCheck")req(t.sources.some(x=>x.id===n.sourceId),"source ref");(n.children??[]).forEach(x=>walk(x,d+1))}walk(t.surface.root,0);return t}

function newSession(){return {turn:null,seq:0,events:[],attempts:[],evidence:[],reviews:[],hints:[],position:null,sources:[],taskHistory:[]}}

function acceptTurn(state,t){validateTurn(t);const n=clone(state);req(t.surface.version===(state.turn?.surface.version??0)+1&&(!state.turn||t.surface.id===state.turn.surface.id),"surface version");for(const s of t.sources){const old=n.sources.find(x=>x.id===s.id);if(old)req(JSON.stringify(old)===JSON.stringify(s),"source mismatch");else{req(s.version===1&&s.status==="uncertain","new source must be uncertain");n.sources.push(clone(s))}}for(const task of t.tasks){const old=n.taskHistory.find(x=>x.id===task.id&&x.version===task.version);if(old)req(JSON.stringify(old)===JSON.stringify(task),"task version conflict");else n.taskHistory.push(clone(task))}n.turn=clone(t);n.hints=[];n.position=null;return n}

function safeTurn(state,t){try{return {ok:true,state:acceptTurn(state,t)}}catch(e){return {ok:false,state,error:String(e),fallback:typeof t?.explanation==="string"?t.explanation.slice(0,4000):"Invalid presentation"}}}

function applyEvent(state,e,at){shape(e,SCHEMA.$defs.event);req(state.turn,"no turn");const t=state.turn,p=e.payload,n=clone(state),ns=nodes(t.surface.root);req(!n.events.some(x=>x.id===e.id),"duplicate event");req(e.seq===n.seq+1&&e.surfaceId===t.surface.id&&e.surfaceVersion===t.surface.version,"stale or out of order");if(e.action==="hint"||e.action==="answer"){req(typeof p.taskId==="string"&&Object.keys(p).length===(e.action==="answer"?2:1),"payload");const a=t.tasks.find(x=>x.id===p.taskId);req(a&&ns.some(x=>x.kind==="exercise"&&x.taskId===a.id),"task not displayed");req(!n.attempts.some(x=>x.taskId===a.id&&x.taskVersion===a.version),"already answered");if(e.action==="hint"){if(!n.hints.includes(a.id))n.hints.push(a.id)}else{req(typeof p.answer==="string"&&a.options.some(x=>norm(x)===norm(p.answer)),"invalid option");if(a.sourceRef)req(n.sources.some(x=>x.id===a.sourceRef.id&&x.version===a.sourceRef.version&&x.status==="verified"),"source changed");const assistance=n.hints.includes(a.id)?"hinted":"independent",outcome=a.ambiguous||a.rubric.method!=="closed-alternatives"?"review":a.accepted.some(x=>norm(x)===norm(p.answer))?"correct":"incorrect";const attempt={id:e.id,taskId:a.id,taskVersion:a.version,objectiveId:a.objectiveId,contextId:a.contextId,answer:p.answer,assistance,outcome,rubric:a.rubric,at};if(a.sourceRef)attempt.sourceRef=a.sourceRef;shape(attempt,SCHEMA.$defs.attempt);n.attempts.push(attempt);const kind=outcome==="review"?"needs-review":outcome==="incorrect"?"retry":assistance==="hinted"?"assisted-practice":"independent-success";const ev={attemptId:e.id,objectiveId:a.objectiveId,kind,at},review={objectiveId:a.objectiveId,reason:kind,dueDays:kind==="independent-success"?1:0};shape(ev,SCHEMA.$defs.evidence);shape(review,SCHEMA.$defs.review);n.evidence.push(ev);n.reviews=n.reviews.filter(x=>x.objectiveId!==a.objectiveId).concat(review)}}else if(e.action==="move"){req(Object.keys(p).length===1&&["above","below","inside","beside"].includes(p.position)&&ns.some(x=>x.kind==="spatial"),"move");n.position=p.position}else if(e.action==="source.correct"){req(Object.keys(p).length===2&&typeof p.text==="string"&&p.text.trim()&&ns.some(x=>x.kind==="sourceCheck"&&x.sourceId===p.sourceId),"source correction");const i=n.sources.findIndex(x=>x.id===p.sourceId);req(i>=0&&t.sources.some(x=>x.id===p.sourceId&&x.version===n.sources[i].version),"stale source");n.sources[i]={...n.sources[i],version:n.sources[i].version+1,text:p.text.trim(),status:"verified",provenance:"learner-confirmed"}}n.seq=e.seq;n.events.push({...clone(e),at});return n}
export {validateTurn,newSession,acceptTurn,safeTurn,applyEvent};
