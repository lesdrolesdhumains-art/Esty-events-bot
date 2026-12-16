'use strict';
const bank=require('./tentation-questions.json').epreuves;
const questions=bank.flatMap(e=>e.questions.map(q=>({...q,e:e.id,type:e.type,choix:q.choix??e.choix,epreuve:e.titre})));
const fresh=(channel,season)=>({channel,season,phase:'inscriptions',couples:[],excluded:[],index:-1,rounds:{}});
const same=(a,b)=>a===b;
function points(q,a,b,manual){
 if(a==null||b==null||a==='skip'||b==='skip')return null;
 if(q.e==='E5')return manual??undefined;
 if(q.e==='E4'){const n=a.filter((x,i)=>x===b[i]).length;return n===4?1:n===2?.5:0;}
 if(q.e==='E6'){const d=Math.abs(a-b);return d<=1?1:d<=3?.5:0;}
 return same(a,b)?1:0;
}
const answerKey=(r,c,id)=>r.pairScoped?`${c.a}:${id}`:id;
function standings(s){return s.couples.filter(c=>!c.withdrawn).map(c=>{
 const by=bank.map(e=>{const ps=e.questions.map(q=>{const r=s.rounds[q.id];if(!r?.revealed)return null;return points({...q,e:e.id},r.answers[answerKey(r,c,c.a)],r.answers[answerKey(r,c,c.b)],r.manual[c.a]);}).filter(x=>typeof x==='number');return {id:e.id,n:ps.length,min:Math.ceil(e.questions.length/2),score:ps.length?10*ps.reduce((a,b)=>a+b,0)/ps.length:null};});
 return {c,by,eligible:by.every(e=>e.n>=e.min),total:by.reduce((a,b)=>a+(b.score??0),0)};
 }).sort((a,b)=>Number(b.eligible)-Number(a.eligible)||b.total-a.total);}
function titles(rows){const r=rows.filter(x=>x.eligible);if(r.length<2)return {top:[],bottom:[]};const eq=(a,b)=>Math.abs(a-b)<1e-8;return {top:r.filter(x=>eq(x.total,r[0].total)),bottom:eq(r[0].total,r.at(-1).total)?[]:r.filter(x=>eq(x.total,r.at(-1).total))};}
function parseRanking(s){const v=s.trim().replace(/\s+/g,'').split(/[,;>/-]/).map(Number);if(v.length!==4||new Set(v).size!==4||v.some(x=>!Number.isInteger(x)||x<1||x>4))throw Error('Indique les 4 numéros dans l’ordre, ex. 3,1,4,2.');return v.map(x=>x-1);}
function assertSignupRole(config,roles,side){
 if(!config?.femmes||!config?.hommes||config.femmes===config.hommes)throw Error('Rôles non configurés. La production doit ouvrir une nouvelle saison.');
 if(!['femmes','hommes'].includes(side))throw Error('Rôle d’inscription inconnu.');
 if(!roles.has(config[side]))throw Error(side==='femmes'?'Seuls les membres possédant le rôle Femmes peuvent choisir un partenaire.':'Le partenaire invité doit posséder le rôle Hommes.');
}
function assignPair(s,a,b){
 if(s.phase!=='inscriptions')throw Error('Les inscriptions sont fermées.');
 if(a===b)throw Error('Choisis un autre membre.');
 if((s.excluded||[]).some(id=>id===a||id===b))throw Error('Un membre a choisi de ne pas participer à cette saison.');
 const active=s.couples.filter(c=>!c.withdrawn);
 if(active.some(c=>c.a===a))throw Error('Cette femme a déjà choisi un binôme.');
 if(active.length>=12)throw Error('Le casting est complet.');
 const c={a,b};s.couples.push(c);return c;
}
module.exports={answerKey,assignPair,bank,questions,fresh,points,standings,titles,parseRanking,assertSignupRole};
