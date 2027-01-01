'use strict';
const {randomUUID,randomInt}=require('node:crypto');
const fail=(ok,msg)=>{if(!ok)throw Error(msg);};
const DAY_STEPS=['reveil','epreuve','resultats','conseil','verdict','nuit'];
const TIMES=['08:00','10:00','20:30','21:00','22:00','22:30'];
const CAMP={ombre:'Ombres',gardien:'Gardiens'};
const paris=(d=new Date())=>{const p=Object.fromEntries(new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,x.value]));return {date:p.year+'-'+p.month+'-'+p.day,time:p.hour+':'+p.minute};};
const nextDate=date=>{const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10);};
const holiday=date=>date?.endsWith('-12-31');
const shuffle=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const fresh=(config={},previous=[])=>({v:1,season:randomUUID().slice(0,8),status:'configuration',config:{minimum:8,ratio:0.25,missions:3,times:[...TIMES],...config},players:{},draft:{},day:0,date:null,step:0,rounds:[],log:[],rewarded:[],previous,reminders:{},paused:false});
const ids=s=>Object.keys(s.players);
const active=s=>ids(s).filter(id=>s.players[id].active);
const shadows=s=>active(s).filter(id=>s.players[id].camp==='ombre');
const guardians=s=>active(s).filter(id=>s.players[id].camp==='gardien');
const canShadowAccess=(s,id)=>s.status==='jeu'&&s.players[id]?.active===true&&s.players[id].camp==='ombre';
const current=s=>s.rounds.at(-1);
const record=(s,action,by,details={})=>s.log.push({at:new Date().toISOString(),action,by,...details});
const signup=(s,id,bot=false)=>{fail(s.status==='inscriptions','Inscriptions fermées.');fail(!bot,'Les bots ne peuvent pas jouer.');fail(!s.players[id],'Tu es déjà inscrit(e).');s.players[id]={active:true,camp:null,inventory:[]};};
const withdraw=(s,id)=>{fail(s.status==='inscriptions','Après le début, contacte Esty.');fail(s.players[id],'Tu n’es pas inscrit(e).');delete s.players[id];};
function draftRoles(s,count){fail(['inscriptions','casting'].includes(s.status),'Casting non disponible.');fail(ids(s).length>=s.config.minimum,'Il faut au moins '+s.config.minimum+' joueurs.');const n=count??Math.max(1,Math.round(ids(s).length*s.config.ratio));fail(Number.isInteger(n)&&n>=1&&n<ids(s).length/2,'Nombre d’Ombres invalide : elles doivent être minoritaires.');s.status='casting';s.draft={};shuffle(ids(s)).forEach((id,i)=>s.draft[id]=i<n?'ombre':'gardien');}
function setDraft(s,id,camp){fail(s.status==='casting'&&s.players[id]&&CAMP[camp],'Casting ou joueur invalide.');s.draft[id]=camp;}
function approve(s,date){fail(s.status==='casting','Prépare d’abord le casting.');const n=ids(s).filter(id=>s.draft[id]==='ombre').length;fail(n>=1&&n<ids(s).length/2&&ids(s).every(id=>CAMP[s.draft[id]]),'Il faut un rôle par joueur et une minorité d’Ombres.');for(const id of ids(s)){s.players[id].camp=s.draft[id];s.players[id].active=true;}s.status='jeu';s.date=date;s.day=1;s.step=0;s.rounds=[{day:1,date,missions:{},answers:{},events:[],vote:null,night:null}];}
function canStep(s,step){fail(s.status==='jeu'&&!s.paused,'Aucune partie active ou partie en pause.');fail(DAY_STEPS[s.step]===step,'Étape attendue : '+(DAY_STEPS[s.step]??'fin de journée')+'.');}
function advance(s){s.step++;}
function nextDay(s,date){fail(s.status==='jeu'&&s.step===6,'Termine d’abord la journée.');fail(date>s.date,'Choisis une date après la journée actuelle.');s.day++;s.date=date;s.step=0;s.rounds.push({day:s.day,date,missions:{},answers:{},events:[],vote:null,night:null});}
function eliminate(s,id,reason){fail(s.players[id]?.active,'Joueur non actif.');s.players[id].active=false;s.shadowAccess=(s.shadowAccess||[]).filter(x=>x!==id);s.players[id].eliminated={day:s.day,reason,camp:s.players[id].camp};return s.players[id].camp;}
function win(s){if(!shadows(s).length)return 'gardien';if(shadows(s).length>=guardians(s).length)return 'ombre';return null;}
function openVote(s,kind='conseil',candidates=active(s),round=1){fail(!current(s).vote?.open,'Vote déjà ouvert.');current(s).vote={kind,round,open:true,candidates:[...candidates],ballots:{},history:current(s).vote?[...(current(s).vote.history||[]),{round:current(s).vote.round,ballots:current(s).vote.ballots,result:current(s).vote.result}]:[]};}
function vote(s,by,target){const v=current(s)?.vote;fail(s.status==='jeu'&&!s.paused&&v?.open,'Vote fermé.');fail(active(s).includes(by),'Seuls les joueurs actifs votent.');fail(current(s).councilPowers?.silenced!==by,'Un pouvoir du manoir suspend ton vote pour ce Conseil.');fail(v.candidates.includes(target)&&s.players[target]?.active,'Candidat invalide.');fail(by!==target,'Tu ne peux pas voter contre toi-même.');v.ballots[by]=target;}
function tally(s){const v=current(s).vote;fail(v?.open,'Vote fermé.');const totals=Object.fromEntries(v.candidates.filter(x=>s.players[x]?.active).map(x=>[x,0]));for(const [a,b] of Object.entries(v.ballots))if(s.players[a]?.active&&current(s).councilPowers?.silenced!==a&&Object.hasOwn(totals,b))totals[b]+=current(s).councilPowers?.double===a?2:1;const max=Math.max(0,...Object.values(totals));return {totals,leaders:max===0?[]:Object.keys(totals).filter(x=>totals[x]===max)};}
function closeVote(s,override){const v=current(s).vote;const result=tally(s);v.open=false;v.result=result;if(override){fail(v.candidates.includes(override)&&s.players[override]?.active,'Arbitrage invalide.');return {...result,target:override,arbitrated:true};}if(result.leaders.length>1&&v.round===1){openVote(s,v.kind,result.leaders,2);return {...result,runoff:true};}return {...result,target:result.leaders.length===1?result.leaders[0]:null};}
const POWERS=['bouclier','indice','relique','vision','lame','neant','oeil','pacte','cadeau','double-vote','silence-vote'];
const POWER_NAMES={bouclier:'🛡️ Bouclier nocturne',indice:'🔍 Indice secret',relique:'🔮 Relique',vision:'🔮 Vision des Ombres',lame:'🗡️ Lame maudite',neant:'🕯️ Malédiction du Néant',oeil:'👁️ L’Œil du manoir',pacte:'🤝 Pacte renforcé',cadeau:'🎁 Cadeau empoisonné','double-vote':'⚖️ Vote double','silence-vote':'🤫 Vote suspendu'};
function addPower(s,id,power='bouclier'){fail(s.players[id]&&POWERS.includes(power),'Joueur ou pouvoir invalide.');fail(power!=='neant'||s.players[id].camp==='ombre','La Malédiction du Néant est réservée aux Ombres.');s.players[id].inventory.push(power);}
function hasPower(s,id,power){return s.players[id]?.inventory?.includes(power)===true;}
function takePower(s,id,power){fail(hasPower(s,id,power),'Tu ne possèdes pas ce pouvoir.');const inv=s.players[id].inventory;inv.splice(inv.indexOf(power),1);}
function activePower(s,id,power){fail(s.status==='jeu'&&!s.paused&&s.players[id]?.active,'Pouvoir réservé aux joueurs actifs en jeu.');fail(hasPower(s,id,power),'Tu ne possèdes pas ce pouvoir.');}
function weighted(weights,roll){let n=roll(100);fail(Number.isInteger(n)&&n>=0&&n<100,'Tirage invalide.');for(const [power,weight] of weights){if(n<weight)return power;n-=weight;}throw Error('Répartition de récompenses invalide.');}
function drawReward(camp,source,roll=randomInt){
 fail(CAMP[camp]&&['epreuve','mission'].includes(source),'Récompense invalide.');
 const weights=camp==='ombre'?[['vision',23],['lame',23],['oeil',23],['pacte',23],['cadeau',5],['neant',3]]:source==='epreuve'?[['bouclier',10],['indice',90]]:[['bouclier',5],['indice',65],['cadeau',15],['oeil',15]];
 const primary=weighted(weights,roll),bonus=source==='mission'?weighted([['double-vote',10],['silence-vote',10],[null,80]],roll):null;
 return rewardBundle(camp,primary,bonus);
}
function rewardBundle(camp,primary,bonus=null){
 fail(POWERS.includes(primary)&&(!bonus||POWERS.includes(bonus)),'Récompense invalide.');
 return {primary,bonus,items:[primary,...(camp==='ombre'&&primary==='cadeau'?['bouclier']:[]),...(bonus?[bonus]:[])]};
}
function grantReward(s,id,source,roll=randomInt,override=null){
 fail(s.players[id]?.camp,'Joueur sans camp.');
 const reward=override?rewardBundle(s.players[id].camp,override):drawReward(s.players[id].camp,source,roll);
 for(const power of reward.items)addPower(s,id,power);
 return reward;
}
function councilPower(s,id,power,target=null){
 activePower(s,id,power);
 const r=current(s),v=r?.vote;fail(v?.open,'Ce pouvoir s’utilise pendant le vote du Conseil.');
 const fx=r.councilPowers??={};
 if(power==='double-vote'){
  fail(!fx.double,'Un vote double a déjà été activé pour ce Conseil.');
  fail(fx.silenced!==id,'Ton vote est suspendu pour ce Conseil.');
  takePower(s,id,power);fx.double=id;
 }else if(power==='silence-vote'){
  fail(!fx.silenced,'Une suspension de vote a déjà été activée pour ce Conseil.');
  fail(target!==id&&active(s).includes(target),'Choisis un autre joueur actif.');
  takePower(s,id,power);fx.silenced=target;fx.by=id;delete v.ballots[target];
 }else throw Error('Pouvoir de Conseil invalide.');
}
function vision(s,id,target){
 activePower(s,id,'vision');fail(shadows(s).includes(id),'Pouvoir non disponible dans ton camp.');
 const n=current(s)?.night;fail(n?.open&&n.mode==='elimination','Utilise ce pouvoir pendant une nuit d’élimination.');
 fail(guardians(s).includes(target),'Choisis un Gardien actif.');
 fail((n.visionUsed||0)<2,'Les deux visions de cette nuit ont déjà été utilisées.');
 takePower(s,id,'vision');n.visionUsed=(n.visionUsed||0)+1;
 return hasPower(s,target,'bouclier');
}
function cursedBlade(s,id,target){
 activePower(s,id,'lame');fail(shadows(s).includes(id),'Pouvoir non disponible dans ton camp.');
 const n=current(s)?.night;fail(n?.open&&n.mode==='elimination','Utilise ce pouvoir pendant une nuit d’élimination.');
 fail(guardians(s).includes(target),'Choisis un Gardien actif.');
 fail(!n.bladeUsed,'Une Lame maudite a déjà été utilisée cette nuit.');
 takePower(s,id,'lame');n.bladeUsed=true;
 return useShield(s,target);
}
function voidCurse(s,id,target){
 activePower(s,id,'neant');fail(shadows(s).includes(id),'Pouvoir réservé aux Ombres.');
 const n=current(s)?.night;fail(n?.open&&n.mode==='elimination','Utilise ce pouvoir pendant une nuit d’élimination.');
 fail(guardians(s).includes(target),'Choisis un Gardien actif.');
 fail(!n.voidUsed,'Une Malédiction du Néant a déjà été utilisée cette nuit.');
 takePower(s,id,'neant');n.voidUsed=true;
 const removed=s.players[target].inventory.splice(0);
 return removed;
}
function gift(s,id,target){
 activePower(s,id,'cadeau');fail(target!==id&&active(s).includes(target),'Choisis un autre joueur actif.');
 fail(hasPower(s,id,'bouclier'),'Tu dois posséder un bouclier à offrir.');
 takePower(s,id,'cadeau');takePower(s,id,'bouclier');addPower(s,target,'bouclier');
}
function eye(s,id){
 activePower(s,id,'oeil');
 const r=[...s.rounds].reverse().find(x=>x.vote&&!x.vote.open&&x.vote.result);
 fail(r,'Aucun Conseil avec vote clôturé pour le moment. Ton pouvoir reste disponible.');
 const rounds=[...(r.vote.history||[]),r.vote].map(v=>({round:v.round,count:v.result?.totals?Number(v.result.totals[id]??0):Object.values(v.ballots||{}).filter(x=>x===id).length}));
 takePower(s,id,'oeil');return {day:r.day,rounds};
}
function useShield(s,id){const p=s.players[id],idx=p?.inventory.indexOf('bouclier')??-1;if(idx<0)return false;p.inventory.splice(idx,1);return true;}
function openNight(s,mode){fail(['repos','elimination','recrutement'].includes(mode),'Mode inconnu.');if(holiday(s.date))mode='repos';if(mode==='recrutement')fail(!s.rounds.some(r=>r.night?.recruited),'Un seul recrutement réussi est possible par saison.');current(s).night={mode,open:mode!=='repos',ballots:{},recruited:false};return mode;}
function nightVote(s,id,target){const n=current(s)?.night;fail(s.status==='jeu'&&!s.paused&&n?.open&&shadows(s).includes(id),'Action réservée aux Ombres actives, la nuit.');fail(guardians(s).includes(target),'Choisis un Gardien actif.');n.ballots[id]=target;}
function nightLeaders(s){const n=current(s)?.night,counts={};for(const [a,b] of Object.entries(n?.ballots||{}))if(shadows(s).includes(a)&&guardians(s).includes(b))counts[b]=(counts[b]||0)+1;const max=Math.max(0,...Object.values(counts));return Object.keys(counts).filter(x=>counts[x]===max);}
function validPacte(s,top){const p=current(s)?.night?.pacte;return top.length>1&&p&&shadows(s).includes(p.by)&&hasPower(s,p.by,'pacte')&&top.includes(p.target);}
function reservePacte(s,id,target){
 activePower(s,id,'pacte');fail(shadows(s).includes(id),'Pouvoir non disponible dans ton camp.');
 const n=current(s)?.night;fail(n?.open,'Utilise ce pouvoir pendant une réunion des Ombres.');
 const top=nightLeaders(s);fail(top.length>1&&top.includes(target),'Choisis un joueur à égalité en tête du vote nocturne.');
 fail(!validPacte(s,top)||n.pacte.by===id,'Un Pacte renforcé est déjà réservé pour cette égalité.');
 n.pacte={by:id,target};
}
function nightTarget(s,override){
 const n=current(s).night;fail(n?.open,'Nuit fermée.');if(override){fail(guardians(s).includes(override),'Cible invalide.');return override;}
 const top=nightLeaders(s);if(validPacte(s,top))return n.pacte.target;
 fail(top.length<=1,'Égalité entre les Ombres. Utilisez un Pacte renforcé ou demandez un arbitrage à Esty.');return top[0]??null;
}
function closeNight(s,override){const n=current(s).night,target=nightTarget(s,override);if(!override&&validPacte(s,nightLeaders(s))){takePower(s,n.pacte.by,'pacte');n.pacteUsed=true;}n.open=false;n.target=target;if(!target)return {type:'repos'};if(n.mode==='recrutement'){n.offer=target;n.offerStatus='pending';return {type:'offre',target};}if(useShield(s,target))return {type:'protégé'};return {type:'elimination',target,camp:eliminate(s,target,'nuit')};}
function recruitment(s,id,accept){const n=current(s)?.night;fail(n?.offer===id&&n.offerStatus==='pending'&&s.players[id]?.active,'Aucune invitation en cours.');n.offerStatus=accept?'accepted':'declined';if(accept){s.players[id].camp='ombre';n.recruited=true;}return accept;}
function assignMissions(s,bank){const r=current(s),eligible=active(s);const k=Math.min(s.config.missions,eligible.length);const used=new Set(s.rounds.flatMap(x=>Object.values(x.missions).map(m=>m.id)));let pool=shuffle(bank.filter(x=>!used.has(x.id)));if(pool.length<k)pool=shuffle(bank);shuffle(eligible).slice(0,k).forEach((id,i)=>r.missions[id]={...pool[i%pool.length],status:'assigned',proof:null});return r.missions;}
function proof(s,id,value){const m=current(s)?.missions[id];fail(s.status==='jeu'&&!s.paused&&m&&['assigned','submitted'].includes(m.status),'Pas de mission à justifier.');m.proof=value;m.status='submitted';}
function validateMission(s,id,success,power,day=s.day,roll=randomInt){const m=s.rounds.find(r=>r.day===day)?.missions[id];fail(m&&['assigned','submitted'].includes(m.status),'Mission introuvable ou déjà traitée.');if(success)m.reward=grantReward(s,id,'mission',roll,power||null);m.status=success?'success':'failed';return m;}
module.exports={fail,DAY_STEPS,TIMES,CAMP,paris,nextDate,holiday,shuffle,fresh,ids,active,shadows,guardians,canShadowAccess,current,record,signup,withdraw,draftRoles,setDraft,approve,canStep,advance,nextDay,eliminate,win,openVote,vote,tally,closeVote,addPower,POWERS,POWER_NAMES,hasPower,takePower,drawReward,grantReward,councilPower,vision,cursedBlade,voidCurse,gift,eye,reservePacte,useShield,openNight,nightVote,nightTarget,closeNight,recruitment,assignMissions,proof,validateMission};
