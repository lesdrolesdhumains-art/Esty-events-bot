'use strict';
const bank=require('./tentation-questions.json').epreuves;
const questions=bank.flatMap(e=>e.questions.map(q=>({...q,e:e.id,type:e.type,choix:q.choix??e.choix,epreuve:e.titre})));
const fresh=(channel,season)=>({channel,season,phase:'inscriptions',signupVersion:3,choices:{},couples:[],excluded:[],index:-1,rounds:{}});
const same=(a,b)=>a===b;
function points(q,a,b,manual){
 if(a==null||b==null||a==='skip'||b==='skip')return null;
 if(q.e==='E5'){
  if(![a,b].every(v=>Array.isArray(v)&&v.length===2&&v.every(x=>Number.isInteger(x)&&x>=0&&x<q.choix.length)))return undefined;
  return (a[0] === b[1] ? .5 : 0) + (a[1] === b[0] ? .5 : 0);
 }
 if(q.e==='E4'){const n=a.filter((x,i)=>x===b[i]).length;return n===4?1:n===2?.5:0;}
 if(q.e==='E6'){const d=Math.abs(a-b);return d<=1?1:d<=3?.5:0;}
 return same(a,b)?1:0;
}
const pairId=c=>`${c.a}.${c.b}`;
const answerKey=(r,c,id)=>r.pairVersion===2?`${pairId(c)}:${id}`:r.pairScoped?`${c.a}:${id}`:id;
const manualKey=(r,c)=>r.pairVersion===2?pairId(c):c.a;
function resolvePair(s,id,{femme,homme,token,preferMissing=false,round}={}){
 const matches=s.couples.filter(c=>!c.withdrawn&&(c.a===id||c.b===id)&&(!femme||c.a===femme)&&(!homme||c.b===homme)&&(!token||(token.includes('.')?pairId(c)===token:c.a===token)));
 if(!matches.length)throw Error('Binôme introuvable.');
 if(matches.length===1)return matches[0];
 if(preferMissing&&round){const c=matches.find(c=>round.answers[answerKey(round,c,id)]===undefined);if(c)return c;}
 throw Error('Plusieurs binômes : précise la femme et/ou l’homme du binôme.');
}
// A stage is scored when the production closes it, not when it publishes it.
const stageClosed=(s,e)=>Boolean(s.closedTrials?.[e]||bank.find(x=>x.id===e)?.questions.every(q=>s.rounds[q.id]?.revealed));
const penaltyFor=(s,c,e)=>(s.penalties||[]).filter(p=>p.pair===pairId(c)&&p.stage===e&&!p.cancelledAt).reduce((n,p)=>n+p.points,0);
function standings(s){return s.couples.filter(c=>!c.withdrawn).map(c=>{
 const by=bank.map(e=>{
  const closed=stageClosed(s,e.id);
  const ps=e.questions.map(q=>{const r=s.rounds[q.id];if(!r||(!closed&&!r.revealed))return null;return points({...q,e:e.id},r.answers[answerKey(r,c,c.a)],r.answers[answerKey(r,c,c.b)],r.manual?.[manualKey(r,c)]);}).filter(x=>typeof x==='number');
  const rawScore=ps.length?10*ps.reduce((a,b)=>a+b,0)/ps.length:null;
  const penalty=penaltyFor(s,c,e.id);
  return {id:e.id,n:ps.length,min:Math.ceil(e.questions.length/2),closed,rawScore,penalty,score:rawScore===null?null:Math.max(0,rawScore-penalty)};
 });
 return {c,by,eligible:by.every(e=>e.closed&&e.n>=e.min),total:by.reduce((a,b)=>a+(b.closed?(b.score??0):0),0),rawTotal:by.reduce((a,b)=>a+(b.closed?(b.rawScore??0):0),0)};
 }).sort((a,b)=>Number(b.eligible)-Number(a.eligible)||b.total-a.total);}
function compatibility(stage){
 if(!stage?.closed||stage.n<stage.min||stage.rawScore===null)return '⚪ Compatibilité non évaluée (réponses insuffisantes)';
 const level=stage.rawScore<2?0:stage.rawScore<4?1:stage.rawScore<6?2:stage.rawScore<8?3:4;
 const bars=['🟥⬜⬜⬜⬜','🟧🟧⬜⬜⬜','🟨🟨🟨⬜⬜','🟩🟩🟩🟩⬜','💚💚💚💚💚'];
 return bars[level]+' · '+['Très différente','À apprivoiser','Complicité en construction','Belle complicité','Ultra complices'][level];
}
function titles(rows){const r=rows.filter(x=>x.eligible);if(r.length<2)return {top:[],bottom:[]};const eq=(a,b)=>Math.abs(a-b)<1e-8;return {top:r.filter(x=>eq(x.total,r[0].total)),bottom:eq(r[0].total,r.at(-1).total)?[]:r.filter(x=>eq(x.total,r.at(-1).total))};}
function setMirrorChoice(q,r,c,id,field,value){
 if(q.e!=='E5'||![0,1].includes(field)||!Number.isInteger(value)||value<0||value>=q.choix.length)throw Error('Choix invalide.');
 const k=answerKey(r,c,id);
 r.drafts??={};
 const previous=r.drafts[k]??(Array.isArray(r.answers[k])?r.answers[k]:[null,null]);
 const a=[...previous];a[field]=value;r.drafts[k]=a;
 return a.every(x=>Number.isInteger(x))?a:null;
}
function parseRanking(s){const v=s.trim().replace(/\s+/g,'').split(/[,;>/-]/).map(Number);if(v.length!==4||new Set(v).size!==4||v.some(x=>!Number.isInteger(x)||x<1||x>4))throw Error('Indique les 4 numéros dans l’ordre, ex. 3,1,4,2.');return v.map(x=>x-1);}
function assertSignupRole(config,roles,side){
 if(!config?.femmes||!config?.hommes||config.femmes===config.hommes)throw Error('Rôles non configurés. La production doit ouvrir une nouvelle saison.');
 if(!['femmes','hommes'].includes(side))throw Error('Rôle d’inscription inconnu.');
 if(!roles.has(config[side]))throw Error(side==='femmes'?'Le membre doit posséder le rôle Femmes.':'Le membre doit posséder le rôle Hommes.');
}
function assignPair(s,a,b){
 if(s.phase!=='inscriptions')throw Error('Les inscriptions sont fermées.');
 if(a===b)throw Error('Choisis un autre membre.');
 if((s.excluded||[]).some(id=>id===a||id===b))throw Error('Un membre a choisi de ne pas participer à cette saison.');
 const active=s.couples.filter(c=>!c.withdrawn);
 if(active.some(c=>c.a===a&&c.b===b))throw Error('Ce binôme est déjà inscrit.');
 if(active.length>=12)throw Error('Le casting est complet.');
 const c={a,b};s.couples.push(c);return c;
}
function signupSide(config,roles){
 if(!config?.femmes||!config?.hommes||config.femmes===config.hommes)throw Error('Rôles non configurés.');
 const f=roles.has(config.femmes),h=roles.has(config.hommes);
 if(f===h)throw Error('Tu dois posséder exactement un des deux rôles du casting (Femmes ou Hommes).');
 return f?'femmes':'hommes';
}
function choosePartner(s,id,target,side){
 if(s.phase!=='inscriptions')throw Error('Les inscriptions sont fermées.');
 if(s.signupVersion!==3)throw Error('Ancien casting : la production doit annuler puis ouvrir une nouvelle saison.');
 if(!['femmes','hommes'].includes(side))throw Error('Rôle du casting invalide.');
 if(id===target)throw Error('Choisis un autre membre.');
 if((s.excluded||[]).some(x=>x===id||x===target))throw Error('Un membre a choisi de ne pas participer à cette saison.');
 s.choices??={};
 if(Object.hasOwn(s.choices,id))throw Error('Tu as déjà choisi ton partenaire pour cette saison.');
 const [a,b]=side==='femmes'?[id,target]:[target,id];
 let c=s.couples.find(c=>!c.withdrawn&&c.a===a&&c.b===b);
 const created=!c;
 if(!c)c=assignPair(s,a,b);
 s.choices[id]=target;
 const mutual=s.choices[target]===id;
 if(mutual)c.mutual=true;
 return {c,created,mutual};
}
module.exports={setMirrorChoice,signupSide,choosePartner,pairId,manualKey,resolvePair,answerKey,assignPair,bank,questions,fresh,points,standings,stageClosed,penaltyFor,compatibility,titles,parseRanking,assertSignupRole};
