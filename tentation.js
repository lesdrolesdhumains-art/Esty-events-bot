'use strict';
const {SlashCommandBuilder,ChannelType,MessageFlags,ActionRowBuilder,ButtonBuilder,ButtonStyle, StringSelectMenuBuilder,UserSelectMenuBuilder,ModalBuilder,TextInputBuilder,TextInputStyle}=require('discord.js');
const {randomUUID}=require('node:crypto');
const {questions,fresh,points,standings,titles,setMirrorChoice,parseRanking,assertSignupRole,signupSide,choosePartner,answerKey,pairId,manualKey,resolvePair}=require('./tentation-core');
const E=MessageFlags.Ephemeral, no={allowedMentions:{parse:[]}}, mention=id=>`<@${id}>`;
const pair=c=>`${mention(c.a)} & ${mention(c.b)}`;
const fail=(ok,msg)=>{if(!ok)throw new Error(msg);};
let pool,client,guild,owner;
const cmd=new SlashCommandBuilder().setName('tentation').setDescription('🏝️ La Tentation des Drôles d’Humains').setDMPermission(false);
const sub=(name,desc,fn)=>cmd.addSubcommand(s=>{s.setName(name).setDescription(desc);return fn?fn(s):s;});
const userOpt=(s,n,d)=>s.addUserOption(o=>o.setName(n).setDescription(d).setRequired(true));
const pairOpts=s=>s.addUserOption(o=>o.setName('femme').setDescription('Femme du binôme (si plusieurs)')).addUserOption(o=>o.setName('homme').setDescription('Homme du binôme (si plusieurs)'));
const pairFilter=i=>({femme:i.options.getUser('femme')?.id,homme:i.options.getUser('homme')?.id});
sub('ouvrir','Production : ouvrir une nouvelle saison',s=>s.addChannelOption(o=>o.setName('salon').setDescription('Salon public de l’émission').addChannelTypes(ChannelType.GuildText).setRequired(true)).addRoleOption(o=>o.setName('femmes').setDescription('Rôle Femmes du casting').setRequired(true)).addRoleOption(o=>o.setName('hommes').setDescription('Rôle des hommes du casting').setRequired(true)));
sub('inscrire','Choisir ton binôme de rôle opposé',s=>userOpt(s,'partenaire','Ton partenaire du rôle opposé'));
sub('retirer','Quitter la saison ou ne pas y participer');
sub('couples','Consulter les couples inscrits');sub('lancer','Production : fermer les inscriptions et lancer la première question');
sub('suivant','Production : envoyer la question suivante');sub('reveler','Production : révéler les réponses de la question');
sub('relancer','Production : renvoyer les questions aux candidats sans réponse');sub('repondre','Répondre en privé si les MP sont fermés',pairOpts);
sub('passer','Passer la question sans justification',pairOpts);sub('absent','Production : passer la question pour un candidat absent',s=>pairOpts(userOpt(s,'membre','Candidat absent')));
sub('apercu','Propriétaire : aperçu du binôme configuré');
sub('auto','Production : activer les révélations automatiques',s=>s.addBooleanOption(o=>o.setName('active').setDescription('Révéler dès que tous ont répondu').setRequired(true)));
sub('admin','Propriétaire : autoriser ou retirer un coanimateur',s=>userOpt(s,'membre','Coanimateur').addBooleanOption(o=>o.setName('autorise').setDescription('Autoriser (oui) ou retirer (non)').setRequired(true)));
sub('statut','Production : progression et réponses manquantes');sub('classement','Production : classement confidentiel');sub('pause','Production : suspendre le jeu');sub('reprise','Production : reprendre le jeu');sub('finale','Production : annoncer les deux titres');sub('annuler','Production : annuler la saison sans toucher aux cartes');
const parler=new SlashCommandBuilder().setName('parler').setDescription('Propriétaire : faire parler La Maîtresse du Jeu').setDMPermission(false)
 .addChannelOption(o=>o.setName('salon').setDescription('Salon de destination (par défaut : ce salon)').addChannelTypes(ChannelType.GuildText,ChannelType.GuildAnnouncement))
 .addStringOption(o=>o.setName('message').setDescription('Message à publier (laisser vide pour ouvrir un formulaire)').setMaxLength(2000))
 .addBooleanOption(o=>o.setName('mentions').setDescription('Autoriser les notifications @membre, @rôle et @everyone (non par défaut)'));
const commands=[cmd,parler];
function isParler(i){return (i.isChatInputCommand()&&i.commandName==='parler')||(i.isModalSubmit?.()&&i.customId?.startsWith('ldhparler:'));}
function handles(i){return isParler(i)||(i.isChatInputCommand()&&i.commandName==='tentation')||((i.isButton()||i.isModalSubmit()||i.isStringSelectMenu?.()||i.isUserSelectMenu?.())&&i.customId.startsWith('tent:'));}
async function speakChannel(channelId){
 const channel=await client.channels.fetch(channelId);
 fail(channel?.guildId===guild&&[ChannelType.GuildText,ChannelType.GuildAnnouncement].includes(channel.type)&&typeof channel.send==='function','Choisis un salon textuel ou annonces de ton serveur.');
 return channel;
}
async function publishSpeech(i,channel,content,mentions){
 fail(typeof content==='string'&&content.trim().length>0,'Écris un message non vide.');
 fail(content.length<=2000,'Un message ne peut pas dépasser 2 000 caractères.');
 const sent=await channel.send({content,allowedMentions:{parse:mentions?['users','roles','everyone']:[],repliedUser:false}});
 return i.editReply({content:'✅ Message publié par La Maîtresse du Jeu dans <#'+channel.id+'>. '+(sent?.url?'Voir le message : '+sent.url:''),...no});
}
async function handleParler(i){
 fail(Boolean(guild)&&i.guildId===guild&&Boolean(owner)&&i.user.id===owner,'Commande réservée au propriétaire de ce serveur.');
 if(i.isChatInputCommand()){
  const channelId=i.options.getChannel('salon')?.id||i.channelId, content=i.options.getString('message'), mentions=i.options.getBoolean('mentions')===true;
  // Show the form immediately to meet Discord's interaction response deadline; validate the channel again on submission.
  fail(Boolean(channelId),'Salon introuvable.');
  if(content==null){
   const form=new ModalBuilder().setCustomId('ldhparler:'+guild+':'+channelId+':'+(mentions?'1':'0')).setTitle('Faire parler la Maîtresse du Jeu');
   form.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('message').setLabel('Ton message').setStyle(TextInputStyle.Paragraph).setRequired(true).setMaxLength(2000).setPlaceholder('Écris ou colle ton annonce ici…')));
   return i.showModal(form);
  }
  await i.deferReply({flags:E});
  return publishSpeech(i,await speakChannel(channelId),content,mentions);
 }
 const parts=i.customId.split(':');
 fail(parts.length===4&&parts[1]===guild&&/^\d{17,20}$/.test(parts[2])&&['0','1'].includes(parts[3]),'Formulaire invalide ou expiré.');
 await i.deferReply({flags:E});
 return publishSpeech(i,await speakChannel(parts[2]),i.fields.getTextInputValue('message'),parts[3]==='1');
}
async function init(db,bot){pool=db;client=bot;guild=process.env.GUILD_ID;owner=process.env.OWNER_ID;await pool.query('CREATE TABLE IF NOT EXISTS ldh_tentation_state (guild_id TEXT PRIMARY KEY, state JSONB NOT NULL)');}
async function read(){return (await pool.query('SELECT state FROM ldh_tentation_state WHERE guild_id=$1',[guild])).rows[0]?.state;}
async function change(fn){const db=await pool.connect();try{await db.query('BEGIN');await db.query('SELECT pg_advisory_xact_lock(hashtext($1))',['ldh_tentation:'+guild]);let s=(await db.query('SELECT state FROM ldh_tentation_state WHERE guild_id=$1',[guild])).rows[0]?.state;const result=await fn(s);if(result.state!==undefined)await db.query('INSERT INTO ldh_tentation_state(guild_id,state) VALUES($1,$2::jsonb) ON CONFLICT(guild_id) DO UPDATE SET state=EXCLUDED.state',[guild,JSON.stringify(result.state)]);await db.query('COMMIT');return result;}catch(e){await db.query('ROLLBACK').catch(()=>{});throw e;}finally{db.release();}}
const out=(state,message,extra={})=>({state,message,...extra});
const current=s=>questions[s.index];const round=s=>s.rounds[current(s).id];
const active=s=>s.couples.filter(c=>!c.withdrawn);const slots=s=>active(s).flatMap(c=>[c.a,c.b].map(id=>({c,id})));
const key=(s,c,id)=>answerKey(round(s),c,id);const answer=(s,c,id)=>round(s).answers[key(s,c,id)];const missing=s=>slots(s).filter(({c,id})=>answer(s,c,id)===undefined);

function allowed(s){fail(s?.phase!=='jeu'||s.bankVersion===64,'Partie lancée sous V6.3 : termine-la avec V6.3 avant d’installer V6.4.');fail(s&&s.phase==='jeu'&&!s.paused,'Aucune question active (ou jeu en pause).');fail(!round(s).revealed,'Cette question est déjà révélée.');}
function button(id,label,style=ButtonStyle.Secondary){return new ButtonBuilder().setCustomId(id).setLabel(label).setStyle(style);}
const row=(...components)=>new ActionRowBuilder().addComponents(...components);
const prefix=(s,q)=>`tent:${s.season}:${q.id}`;
async function names(c){return Promise.all([c.a,c.b].map(async id=>{try{return (await client.users.fetch(id)).displayName.slice(0,80);}catch{return id;}}));}
async function prompt(s,id,c){const q=current(s);fail(c,'Tu ne participes pas à cette saison.');const p=prefix(s,q)+':'+pairId(c);const choices=q.e==='E1'?await names(c):q.choix;let content=`💘 Binôme : ${pair(c)}\n🏝️ **${q.epreuve}** — ${s.index+1}/${questions.length}\n${q.titre?`**${q.titre}**\n`:''}${q.e==='E5'?'1. Sur toi : ':''}${q.question}`;let components=[];
 content+='\nEn répondant, tu confirmes être majeur(e) et accepter la publication de cette réponse dans le salon du jeu. Tu peux passer sans justification ou quitter la saison avec /tentation retirer.';
 if(q.e==='E4'){content+=`\n${q.consigne}\n`+choices.map((x,j)=>`${j+1}. ${x}`).join('\n');components.push(row(button(p+':form','Classer',ButtonStyle.Primary)));}
 else if(q.e==='E5'){
  content+=`\n2. Sur l’autre : ${q.question_partenaire}\nChoisis une réponse dans chaque menu. Les deux choix sont nécessaires.`;
  const r=round(s),k=answerKey(r,c,id),draft=r.drafts?.[k]??(Array.isArray(r.answers[k])?r.answers[k]:[]);
  for(let n=0;n<2;n++)components.push(row(new StringSelectMenuBuilder().setCustomId(p+(n===0?':self':':other')).setPlaceholder(n===0?'1. Sur moi':'2. Sur mon partenaire').addOptions(q.choix.map((x,j)=>({label:x,value:String(j),default:draft[n]===j})))));
 }
 else {const opts=q.e==='E1'?choices.map((x,j)=>({label:x,value:[c.a,c.b][j]})):choices.map((x,j)=>({label:String(x).slice(0,100),value:String(j)}));components.push(row(new StringSelectMenuBuilder().setCustomId(p+':select').setPlaceholder('Choisis ta réponse').addOptions(opts)));}
 components.push(row(button(p+':skip','Passer sans justification')));return {content,components,...no};}
async function announce(s,content,components=[]){const ch=await client.channels.fetch(s.channel);fail(ch?.guildId===guild&&ch.isTextBased()&&typeof ch.send==='function','Salon de la Tentation inaccessible.');return ch.send({content,components,...no});}
async function sendDM(id,p){try{await (await client.users.fetch(id)).send(p);return true;}catch{return false;}}
async function dispatch(s,onlyMissing=true){const failed=[];for(const {c,id} of slots(s)){if(onlyMissing&&answer(s,c,id)!==undefined)continue;try{if(!await sendDM(id,await prompt(s,id,c)))failed.push(`${mention(id)} (${pair(c)})`);}catch{failed.push(`${mention(id)} (${pair(c)})`);}}return failed;}
function setAnswer(s,id,value,c){allowed(s);fail(c&&active(s).some(x=>pairId(x)===pairId(c)&&(x.a===id||x.b===id)),'Tu ne participes pas à ce binôme.');const k=key(s,c,id);round(s).answers[k]=value;if(value==='skip'&&round(s).drafts)delete round(s).drafts[k];const message=(value==='skip'?'Question passée. Ton couple ne sera pas pénalisé pour cette question.':'✅ Réponse enregistrée.')+' Binôme : '+pair(c);const ready=s.auto&&missing(s).length===0;if(ready)round(s).revealed=true;return out(s,message+(ready?' Toutes les réponses sont verrouillées.':' Tu peux la modifier avant la révélation.'),{reveal:ready});}
function startRound(s,index){s.bankVersion=64;s.index=index;s.phase='jeu';s.paused=false;s.rounds[questions[index].id]={pairScoped:true,pairVersion:2,answers:{},drafts:{},manual:{},votes:{},revealed:false};return out(s,'Question prête.',{dispatch:true,notice:`🔥 **${current(s).epreuve}** — Question ${index+1}/${questions.length}\n${current(s).titre?current(s).titre+' — ':''}${current(s).question}${current(s).e==='E3'?'\nA. '+current(s).choix[0]+'\nB. '+current(s).choix[1]:current(s).e==='E4'?'\n'+current(s).consigne+'\n'+current(s).choix.join(' • '):current(s).e==='E5'?'\n'+current(s).question_partenaire:''}\nLes candidats répondent en MP (ou /tentation repondre).`});}
function displayAnswer(q,v,c){if(q.e==='E1')return mention(v);if(q.e==='E4')return v.map(x=>q.choix[x]).join(' → ');if(q.e==='E5')return `Sur soi : ${q.choix[v[0]]}\nSur l’autre : ${q.choix[v[1]]}`;if(q.e==='E6')return `${v}/10`;return q.choix[v];}
function resultLines(s){const q=current(s),r=round(s);return active(s).map(c=>{const a=answer(s,c,c.a),b=answer(s,c,c.b);if(a==='skip'||b==='skip')return `**${pair(c)}** — question passée (réponses non publiées).`;const p=points(q,a,b,r.manual?.[manualKey(r,c)]);return `**${pair(c)}**\n${mention(c.a)} : ${displayAnswer(q,a,c)}\n${mention(c.b)} : ${displayAnswer(q,b,c)}\n${p===undefined?'⚠️ Réponse incomplète.':p===1?'💞 Accord !':p===.5?'👀 Accord partiel.':'🍿 Désaccord !'}`;});}
function scoreLines(s){return standings(s).map(x=>`${pair(x.c)} — ${x.total.toFixed(2)}/70${x.eligible?'':' (non classé / incomplet)'}`).join('\n')||'Aucun couple.';}
async function sendResults(s){const q=current(s);for(const line of resultLines(s))await announce(s,line);if(q.e==='E7')await announce(s,'⚖️ **Le verdict du public** — vote facultatif, sans effet sur les scores.',[row(new StringSelectMenuBuilder().setCustomId(prefix(s,q)+':vote').setPlaceholder('Votre verdict').addOptions(q.choix.map((x,j)=>({label:x,value:String(j)}))))]);}
async function after(i,res){let msg=res.message;const s=res.state;try{if(res.notice)await announce(s,res.notice,res.signup?[row(button(`tent:${s.season}:signup:open`,'💘 Choisir mon binôme',ButtonStyle.Success))]:[]);if(res.assigned){const {chooser,target}=res.assigned;const ok=await sendDM(target,{content:`💘 ${mention(chooser)} t’a choisi(e) pour La Tentation des Drôles d’Humains. Votre binôme est inscrit directement, sans acceptation supplémentaire. Tu peux aussi faire ton propre choix pendant les inscriptions ; si tu choisis cette même personne, vous ne formerez qu’un seul binôme. Chaque binôme reçoit ses propres questions et scores. Jeu réservé aux majeurs ; les réponses données seront révélées publiquement. Tu peux passer une question ou te retirer de cette saison avec /tentation retirer.`,...no});if(!ok)msg+=' MP impossible : le partenaire peut consulter son inscription avec /tentation couples.';}
 if(res.dispatch){const failed=await dispatch(s);msg+=failed.length?'\nMP impossibles : '+failed.join(', ')+' — /tentation repondre dans le serveur.':'\nMP envoyés.';}
 if(res.reveal)await sendResults(s);if(res.final){const q=current(s),v=Object.values(round(s).votes);if(v.length)await announce(s,'⚖️ Dernier verdict du public : '+q.choix.map((x,j)=>`${x} : ${v.filter(n=>n===j).length}`).join(' | '));await announce(s,'🏁 **FINALE — LA TENTATION DES DRÔLES D’HUMAINS**\n'+scoreLines(s));const t=titles(standings(s));await announce(s,`💍 **Le Couple Indestructible** : ${t.top.map(x=>pair(x.c)).join(' ; ')||'non attribué (moins de deux couples classés)'}\n🔥 **Le Couple à Problèmes** : ${t.bottom.map(x=>pair(x.c)).join(' ; ')||'non attribué (égalité générale ou classement insuffisant)'}\nCes titres récompensent uniquement les réponses au jeu.`);}
 }catch(e){console.error('Tentation publication:',e.message);msg+='\n⚠️ État enregistré mais publication partiellement échouée. /tentation statut, puis relancer ou reveler pour réessayer.';}
 return i.editReply({content:msg.slice(0,1950),...no});}
async function memberRoles(id){const g=await client.guilds.fetch(guild);const m=await g.members.fetch({user:id,force:true});return m.roles.cache;}
async function checkRole(s,id,side){assertSignupRole(s.roles,await memberRoles(id),side);}
async function checkPair(s,a,b){await checkRole(s,a,'femmes');await checkRole(s,b,'hommes');}
async function register(s,id,u){
 fail(s.phase==='inscriptions','Les inscriptions sont fermées.');fail(s.signupVersion===3,'Ancien casting : la production doit annuler puis ouvrir une nouvelle saison.');fail(!u.bot&&u.id!==id,'Choisis un autre membre humain.');
 const side=signupSide(s.roles,await memberRoles(id));const other=signupSide(s.roles,await memberRoles(u.id));fail(side!==other,'Choisis un membre du rôle opposé.');
 const {c,created,mutual}=choosePartner(s,id,u.id,side);
 const notice=mutual?`💞 **ALERTE MATCH RÉCIPROQUE !** 💞\n${pair(c)} se sont choisis mutuellement ! Deux choix, un seul binôme. La production valide ce match… Reste à savoir si les sept épreuves confirmeront leur complicité ! 🍿`:`💘 **Nouveau binôme :** ${pair(c)} — ${mention(id)} a fait son choix !`;
 return out(s,mutual?'💞 Match réciproque ! Votre binôme existant est confirmé, sans doublon.':'✅ Ton choix est enregistré !',{assigned:created?{chooser:id,target:u.id}:undefined,notice});
}
const admin=new Set(['auto','ouvrir','lancer','suivant','reveler','relancer','absent','statut','classement','pause','reprise','finale','annuler']);
async function slash(i){const sub=i.options.getSubcommand(),id=i.user.id;if(['ouvrir','annuler','admin'].includes(sub))fail(id===owner,'Commande réservée au propriétaire.');else if(admin.has(sub)){const s=await read();fail(id===owner||s?.admins?.includes(id),'Commande réservée à la production.');}
 if(sub==='apercu'){
  fail(id===owner,'Commande réservée au propriétaire.');
  const target='918637213162537011';
  fail(owner&&target!==owner,'Identifiant propriétaire mal configuré.');
  const s=await read();allowed(s);
  const c=active(s).find(c=>(c.a===owner&&c.b===target)||(c.b===owner&&c.a===target));
  fail(c,'Le binôme configuré ne participe pas à cette saison.');
  const q=current(s),v=answer(s,c,target);
  return i.editReply({content:v===undefined?'Tropi n’a pas encore répondu entièrement à cette question.':v==='skip'?'Tropi a passé cette question.':`🏝️ **${q.epreuve}** — Question ${s.index+1}/${questions.length}\n${q.question}\n**Réponse de Tropi :** ${displayAnswer(q,v,c)}`,...no});
 }
 if(sub==='repondre'){const s=await read();allowed(s);return i.editReply(await prompt(s,id,resolvePair(s,id,{...pairFilter(i),preferMissing:true,round:round(s)})));}
 const res=await change(async s=>{
 if(sub==='ouvrir'){fail(!s||['finale','annule'].includes(s.phase),'Une saison est déjà active. Termine-la ou annule-la avant.');const c=i.options.getChannel('salon',true);fail(c.guildId===guild,'Salon incorrect.');const oldAdmins=s?.admins||[];s=fresh(c.id,randomUUID().slice(0,12));s.admins=oldAdmins;s.auto=false;const femmes=i.options.getRole('femmes',true),hommes=i.options.getRole('hommes',true);fail(femmes.id!==hommes.id&&femmes.id!==guild&&hommes.id!==guild,'Choisis deux rôles distincts, différents de @everyone.');s.roles={femmes:femmes.id,hommes:hommes.id};return out(s,'Inscriptions ouvertes !',{signup:true,notice:'🏝️ **LA TENTATION DES DRÔLES D’HUMAINS — INSCRIPTIONS OUVERTES**\n💘 **Cette fois, tout le monde a le pouvoir !** Mesdames, choisissez un homme. Messieurs, choisissez une femme. Chacun dispose d’un seul choix personnel, mais peut être choisi autant de fois que le casting le permet. Le binôme est inscrit directement, sans validation supplémentaire. Si vous vous choisissez mutuellement, la production annoncera votre match et vous ne jouerez qu’une seule fois ensemble ! Jeu réservé aux majeurs. Les réponses données seront révélées publiquement ; chacun peut passer une question ou se retirer avec /tentation retirer. Sept épreuves, deux titres, et beaucoup de popcorn !'});}
 fail(s,'Aucune saison ouverte.');
 if(['jeu','finale'].includes(s.phase)&&s.bankVersion!==64&& !['couples','annuler','retirer','admin'].includes(sub))throw Error('Partie lancée sous V6.3 : termine-la avec V6.3 avant d’installer V6.4.');
 if(sub==='admin'){const u=i.options.getUser('membre',true);fail(!u.bot&&u.id!==owner,'Choisis un autre membre humain.');s.admins=(s.admins||[]).filter(x=>x!==u.id);if(i.options.getBoolean('autorise',true))s.admins.push(u.id);return out(s,'Droits de coanimation mis à jour.');}
 if(sub==='inscrire')return register(s,id,i.options.getUser('partenaire',true));
 if(sub==='couples')return out(undefined,active(s).map(pair).join('\n')||'Aucun couple inscrit.');
 if(sub==='retirer'){fail(['inscriptions','jeu'].includes(s.phase),'Cette saison est terminée.');s.excluded??=[];if(!s.excluded.includes(id))s.excluded.push(id);const cs=active(s).filter(c=>c.a===id||c.b===id);for(const c of cs)c.withdrawn=true;return out(s,cs.length?'Tous tes binômes sont retirés du jeu et du classement. Tu ne pourras plus être choisi(e) cette saison.':'Tu ne pourras pas être choisi(e) cette saison.');}
 if(sub==='lancer'){fail(s.phase==='inscriptions','Les inscriptions ne sont pas ouvertes.');fail(s.signupVersion===3,'Ancien casting : annule puis ouvre une nouvelle saison.');fail(active(s).length>=2,'Il faut au moins deux couples inscrits.');for(const c of active(s))await checkPair(s,c.a,c.b);return startRound(s,0);}
 if(sub==='auto'){fail(['inscriptions','jeu'].includes(s.phase),'Saison terminée.');s.auto=i.options.getBoolean('active',true);return out(s,s.auto?'Révélation automatique activée. Si tout le monde a déjà répondu, utilise /tentation reveler.':'Révélation manuelle activée.');}
 if(sub==='classement')return out(undefined,scoreLines(s));
 if(sub==='statut'){const q=current(s);return out(undefined,`Phase : ${s.phase}${s.paused?' (pause)':''}\nCouples : ${active(s).length}\nQuestion : ${s.index+1}/${questions.length}\n${q?'Réponses manquantes : '+(missing(s).map(({c,id})=>`${mention(id)} (${pair(c)})`).join(', ')||'aucune')+'\nRévélation : '+(round(s).revealed?'faite':'en attente'):''}`);}
 if(sub==='annuler'){fail(['inscriptions','jeu'].includes(s.phase),'Aucune saison active.');s.phase='annule';return out(s,'Saison annulée. Cartes et Champions inchangés.');}
 if(sub==='pause'||sub==='reprise'){fail(s.phase==='jeu','Aucune partie en cours.');s.paused=sub==='pause';return out(s,s.paused?'Partie en pause.':'Partie reprise.');}
 if(sub==='finale'){if(s.phase==='finale')return out(s,'Finale republiée.',{final:true});fail(s.phase==='jeu'&&s.index===questions.length-1&&round(s).revealed,'Termine et révèle toutes les questions avant la finale.');s.phase='finale';return out(s,'Finale publiée.',{final:true});}
 if(sub==='reveler'){fail(s.phase==='jeu'&&!s.paused,'Partie indisponible.');const r=round(s);fail(missing(s).length===0,'Des réponses manquent. /tentation statut, relancer ou absent.');r.revealed=true;return out(s,'Réponses verrouillées et révélées.',{reveal:true});}
 if(sub==='suivant'){fail(s.phase==='jeu'&&!s.paused&&round(s).revealed,'Révèle la question actuelle avant de continuer.');const q=current(s),r=round(s);fail(s.index+1<questions.length,'Dernière question terminée : /tentation finale.');const prev=q.e==='E7'?Object.values(r.votes):null;const result=startRound(s,s.index+1);if(prev?.length)result.notice='⚖️ Verdict du public précédent : '+q.choix.map((x,j)=>`${x} : ${prev.filter(v=>v===j).length}`).join(' | ')+'\n\n'+result.notice;return result;}
 if(sub==='relancer'){allowed(s);return out(s,'Relance.',{dispatch:true});}
 if(sub==='absent'){allowed(s);const u=i.options.getUser('membre',true).id;const c=resolvePair(s,u,pairFilter(i));fail(answer(s,c,u)===undefined,'Ce candidat a déjà répondu pour ce binôme.');return setAnswer(s,u,'skip',c);}if(sub==='passer'){allowed(s);return setAnswer(s,id,'skip',resolvePair(s,id,pairFilter(i)));}throw Error('Commande inconnue.');});return after(i,res);}
async function component(i){const [,season,qid,fourth,fifth]=i.customId.split(':');const action=fifth||fourth,token=fifth?fourth:undefined;const id=i.user.id;
 if(action==='form'){const s=await read();allowed(s);fail(s.season===season&&current(s).id===qid&&token,'Ce formulaire n’est plus disponible.');const q=current(s);fail(q.e==='E4','Formulaire obsolète. Utilise /tentation repondre.');const modal=new ModalBuilder().setCustomId(prefix(s,q)+':'+pairId(resolvePair(s,id,{token}))+':submit').setTitle(q.e==='E4'?'Classement':'Le miroir des défauts');const field=(key,label,max)=>row(new TextInputBuilder().setCustomId(key).setLabel(label.slice(0,45)).setStyle(q.e==='E4'?TextInputStyle.Short:TextInputStyle.Paragraph).setRequired(true).setMaxLength(max));if(q.e==='E4')modal.addComponents(field('rank','Ordre des 4 numéros (ex. 3,1,4,2)',15));else throw Error('Formulaire non prévu.');return i.showModal(modal);}
 if(qid==='signup'&&action==='open'){const s=await read();fail(s?.season===season&&s.phase==='inscriptions'&&i.guildId===guild,'Inscriptions fermées.');fail(s.signupVersion===3,'Ancien casting : la production doit annuler puis ouvrir une nouvelle saison.');const side=signupSide(s.roles,await memberRoles(id));fail(!Object.hasOwn(s.choices||{},id),'Tu as déjà choisi ton partenaire pour cette saison.');return i.editReply({content:`Choisis ${side==='femmes'?'un homme':'une femme'} du serveur. Tu disposes d’un seul choix personnel, même si plusieurs membres t’ont déjà choisi(e). Un choix mutuel confirme un seul binôme. En participant, tu confirmes être majeur(e). Les réponses données seront révélées publiquement.`,components:[row(new UserSelectMenuBuilder().setCustomId(`tent:${season}:signup:select`).setPlaceholder('Choisis ton partenaire').setMinValues(1).setMaxValues(1))],...no});}
 const res=await change(async s=>{fail(s&&s.season===season,'Cette interaction appartient à une ancienne saison.');if(qid==='signup'){fail(action==='select'&&i.guildId===guild&&i.isUserSelectMenu(),'Inscription invalide.');const u=i.users.get(i.values[0]);fail(u,'Membre introuvable.');return register(s,id,u); }fail(s.phase==='jeu'&&s.bankVersion===64&&current(s).id===qid,'Cette question est terminée ou appartient à une ancienne version.');const q=current(s),r=round(s);
 if(action==='vote'){fail(i.guildId===guild&&q.e==='E7'&&r.revealed&&!s.paused,'Vote fermé.');const v=Number(i.values[0]);fail(Number.isInteger(v)&&v>=0&&v<4,'Vote invalide.');r.votes[id]=v;return out(s,'Vote enregistré, sans effet sur le score.');}
 allowed(s);fail(token,'Binôme manquant.');const c=resolvePair(s,id,{token});if(action==='skip')return setAnswer(s,id,'skip',c);if(action==='submit'){if(q.e==='E4')return setAnswer(s,id,parseRanking(i.fields.getTextInputValue('rank')),c);throw Error('Formulaire obsolète. Utilise /tentation repondre.');}
 if(q.e==='E5'){
  fail(['self','other'].includes(action)&&i.isStringSelectMenu(),'Choix du miroir invalide.');
  const complete=setMirrorChoice(q,r,c,id,action==='self'?0:1,Number(i.values[0]));
  if(complete!==null)return setAnswer(s,id,complete,c);
  return out(s,'✅ Premier choix enregistré. Choisis aussi l’autre menu pour valider ta réponse. Binôme : '+pair(c));
 }
 fail(action==='select'&&i.isStringSelectMenu(),'Réponse inconnue.');const v=i.values[0];if(q.e==='E1'){fail([c.a,c.b].includes(v),'Choix invalide.');return setAnswer(s,id,v,c);}const n=Number(v);fail(Number.isInteger(n)&&n>=0&&n<q.choix.length,'Choix invalide.');return setAnswer(s,id,n,c);});return after(i,res);}
async function handle(i){if(i.guildId&&i.guildId!==guild)return;const form=i.isButton()&&i.customId.endsWith(':form');try{if(isParler(i))return await handleParler(i);if(!form)await i.deferReply(i.guildId?{flags:E}:{});return await (i.isChatInputCommand()?slash(i):component(i));}catch(e){console.error('Tentation:',e.message);const content='❌ '+String(e.message).slice(0,300);try{if(i.deferred||i.replied)await i.editReply({content,...no});else await i.reply({content,...(i.guildId?{flags:E}:{}),...no});}catch{}}}
module.exports={commands,handles,init,handle};
