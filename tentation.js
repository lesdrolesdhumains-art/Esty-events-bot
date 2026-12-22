'use strict';
const {SlashCommandBuilder,ChannelType,MessageFlags,ActionRowBuilder,ButtonBuilder,ButtonStyle, StringSelectMenuBuilder,UserSelectMenuBuilder,ModalBuilder,TextInputBuilder,TextInputStyle,EmbedBuilder}=require('discord.js');
const {randomUUID}=require('node:crypto');
const {stageMax,heartKey,heartPartner,heartText,heartBallot,validateHeartText,freezeHeart,heartOutcome,heartScore,bank,questions,fresh,points,standings,stageClosed,penaltyFor,compatibility,titles,setMirrorChoice,parseRanking,assertSignupRole,signupSide,choosePartner,answerKey,pairId,manualKey,resolvePair}=require('./tentation-core');
const BANK_VERSION=617, PREVIOUS_BANK_VERSION=616, E5_PREVIOUS_BANK_VERSION=614, E3_PREVIOUS_BANK_VERSION=613, LEGACY_BANK_VERSION=64;
const E=MessageFlags.Ephemeral, no={allowedMentions:{parse:[]}}, mention=id=>`<@${id}>`;
const pair=c=>`${mention(c.a)} & ${mention(c.b)}`;
const fail=(ok,msg)=>{if(!ok)throw new Error(msg);};
let pool,client,guild,owner;
const cmd=new SlashCommandBuilder().setName('tentation').setDescription('🏝️ La Tentation des Drôles d’Humains').setDMPermission(false);
const sub=(name,desc,fn)=>cmd.addSubcommand(s=>{s.setName(name).setDescription(desc);return fn?fn(s):s;});
const userOpt=(s,n,d)=>s.addUserOption(o=>o.setName(n).setDescription(d).setRequired(true));
const pairOpts=s=>s.addUserOption(o=>o.setName('femme').setDescription('Femme du binôme (si plusieurs)')).addUserOption(o=>o.setName('homme').setDescription('Homme du binôme (si plusieurs)'));
const questionOpt=s=>s.addIntegerOption(o=>o.setName('question').setDescription('Numéro global de question (facultatif)').setMinValue(1).setMaxValue(questions.length));
const pairFilter=i=>({femme:i.options.getUser('femme')?.id,homme:i.options.getUser('homme')?.id});
sub('ouvrir','Production : ouvrir une nouvelle saison',s=>s.addChannelOption(o=>o.setName('salon').setDescription('Salon public de l’émission').addChannelTypes(ChannelType.GuildText).setRequired(true)).addRoleOption(o=>o.setName('femmes').setDescription('Rôle Femmes du casting').setRequired(true)).addRoleOption(o=>o.setName('hommes').setDescription('Rôle des hommes du casting').setRequired(true)));
sub('inscrire','Choisir ton binôme de rôle opposé',s=>userOpt(s,'partenaire','Ton partenaire du rôle opposé'));
sub('retirer','Quitter la saison ou ne pas y participer');
sub('couples','Consulter les couples inscrits');
sub('verifier','Production : identifier les inscrits absents et les rôles incorrects');
sub('retirer-binome','Propriétaire : retirer un seul binôme sans réinitialiser la saison',s=>s.addIntegerOption(o=>o.setName('numero').setDescription('Numéro permanent affiché dans /tentation couples ou statut').setMinValue(1).setRequired(true)));
sub('lancer','Production : fermer les inscriptions et envoyer toute la première épreuve',s=>s.addBooleanOption(o=>o.setName('ignorer_absents').setDescription('Retirer uniquement les binômes dont un membre ne fait plus partie du serveur')));
sub('suivi','Propriétaire : activer ou désactiver le tableau de bord privé en MP',s=>s.addBooleanOption(o=>o.setName('actif').setDescription('Actualiser le tableau de bord à chaque réponse').setRequired(true)));
sub('suivant','Production : lancer l’épreuve suivante');sub('reveler','Production : publier uniquement les jauges de compatibilité',s=>s.addBooleanOption(o=>o.setName('republier').setDescription('Republier explicitement des jauges déjà publiées')));
sub('cloturer','Production : verrouiller l’épreuve sans aucune révélation',s=>s.addBooleanOption(o=>o.setName('passer_manquantes').setDescription('Passer explicitement toutes les réponses encore manquantes')));
sub('relancer','Production : envoyer toutes les questions manquantes de l’épreuve');sub('repondre','Répondre en privé si les MP sont fermés',s=>questionOpt(pairOpts(s)));
sub('passer','Passer une question sans justification',s=>questionOpt(pairOpts(s)));sub('absent','Production : passer une ou toutes les questions pour un candidat absent',s=>questionOpt(pairOpts(userOpt(s,'membre','Candidat absent'))).addBooleanOption(o=>o.setName('toutes').setDescription('Passer toutes ses questions manquantes dans ce binôme')));
sub('apercu','Propriétaire : toutes les réponses du binôme pour l’épreuve',questionOpt);
sub('resultats','Propriétaire : consulter ou publier les réponses de l’épreuve',s=>questionOpt(s.addIntegerOption(o=>o.setName('numero').setDescription('Numéro permanent du binôme (requis sauf avec tous:Oui)').setMinValue(1))).addBooleanOption(o=>o.setName('public').setDescription('Publier les réponses après révélation (non par défaut)')).addBooleanOption(o=>o.setName('tous').setDescription('Confirme l’accord des deux membres de CHAQUE binôme pour publier toute l’épreuve')));
sub('sanction','Propriétaire : ajouter, annuler ou consulter les sanctions privées',s=>s.addIntegerOption(o=>o.setName('numero').setDescription('Numéro permanent du binôme').setMinValue(1)).addNumberOption(o=>o.setName('points').setDescription('Points à retirer sur 10 (0,1 à 10)').setMinValue(.1).setMaxValue(10)).addStringOption(o=>o.setName('motif').setDescription('Motif privé obligatoire pour une nouvelle sanction').setMaxLength(300)).addIntegerOption(o=>o.setName('epreuve').setDescription('Épreuve concernée (1 à 8, actuelle par défaut)').setMinValue(1).setMaxValue(8)).addStringOption(o=>o.setName('annuler').setDescription('Identifiant de la sanction à annuler').setMaxLength(36)));
sub('admin','Propriétaire : autoriser ou retirer un coanimateur',s=>userOpt(s,'membre','Coanimateur').addBooleanOption(o=>o.setName('autorise').setDescription('Autoriser (oui) ou retirer (non)').setRequired(true)));
sub('statut','Production : tableau détaillé des réponses par binôme',s=>s.addIntegerOption(o=>o.setName('question').setDescription('Numéro de question (facultatif, question actuelle par défaut)').setMinValue(1).setMaxValue(questions.length)));sub('classement','Propriétaire : notes et classement confidentiels');sub('pause','Production : suspendre le jeu');sub('reprise','Production : reprendre le jeu');sub('finale','Production : publier le classement final sur 75 puis les deux titres',s=>s.addBooleanOption(o=>o.setName('republier').setDescription('Republier explicitement la finale déjà annoncée')));sub('annuler','Production : annuler la saison sans toucher aux cartes');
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
// E6 and E7 grow in V6.17. Older versions can only migrate before their first changed stage.
function upgradeBank(s){
 if(!s||![PREVIOUS_BANK_VERSION,E5_PREVIOUS_BANK_VERSION,E3_PREVIOUS_BANK_VERSION,LEGACY_BANK_VERSION].includes(s.bankVersion)||!['jeu','finale'].includes(s.phase))return s;
 const from616=s.bankVersion===PREVIOUS_BANK_VERSION,from614=s.bankVersion===E5_PREVIOUS_BANK_VERSION,from613=s.bankVersion===E3_PREVIOUS_BANK_VERSION;
 const acceptedStages=from616?['E1','E2','E3','E4','E5']:from614?['E1','E2','E3','E4']:from613?['E1','E2']:['E1'];
 const maxIndex=from616?57:from614?49:from613?25:12;
 const safe=s.phase==='jeu'&&Number.isInteger(s.index)&&s.index>=0&&s.index<maxIndex&&Object.keys(s.rounds||{}).every(id=>acceptedStages.includes(id.slice(0,2))&&/^E[1-5]Q\d{2}$/.test(id))&&Object.keys(s.closedTrials||{}).every(id=>acceptedStages.includes(id))&&Object.keys(s.publishedTrials||{}).every(id=>acceptedStages.includes(id));
 fail(safe,from616?'V6.17 : ancienne épreuve 6 déjà lancée. Réinstalle V6.16 pour préserver les réponses. Ne réinitialise pas la saison.':from614?'V6.17 : ancienne épreuve 5 déjà lancée. Réinstalle V6.15 pour préserver les réponses. Ne réinitialise pas la saison.':from613?'V6.17 : ancienne épreuve 3 déjà lancée. Réinstalle V6.13 pour préserver les réponses. Ne réinitialise pas la saison.':'V6.17 : ancienne épreuve 2 déjà lancée. Réinstalle V6.12 pour préserver les réponses. Ne réinitialise pas la saison.');
 s.bankVersion=BANK_VERSION;
 return s;
}
async function read(){return upgradeBank((await pool.query('SELECT state FROM ldh_tentation_state WHERE guild_id=$1',[guild])).rows[0]?.state);}
async function change(fn){const db=await pool.connect();try{await db.query('BEGIN');await db.query('SELECT pg_advisory_xact_lock(hashtext($1))',['ldh_tentation:'+guild]);let s=(await db.query('SELECT state FROM ldh_tentation_state WHERE guild_id=$1',[guild])).rows[0]?.state;if(s?.phase==='jeu'){upgradeBank(s);if(s.bankVersion===BANK_VERSION)prepareBatch(s);}const result=await fn(s);if(result.state!==undefined)await db.query('INSERT INTO ldh_tentation_state(guild_id,state) VALUES($1,$2::jsonb) ON CONFLICT(guild_id) DO UPDATE SET state=EXCLUDED.state',[guild,JSON.stringify(result.state)]);await db.query('COMMIT');return result;}catch(e){await db.query('ROLLBACK').catch(()=>{});throw e;}finally{db.release();}}
const out=(state,message,extra={})=>({state,message,...extra});
const current=s=>questions[s.index];const qNumber=q=>questions.indexOf(q)+1;
const batchQs=s=>current(s)?questions.filter(q=>q.e===current(s).e):[];
const round=(s,q=current(s))=>q?s.rounds[q.id]:undefined;
const active=s=>s.couples.filter(c=>!c.withdrawn);const slots=s=>active(s).flatMap(c=>[c.a,c.b].map(id=>({c,id})));
const key=(s,c,id,q=current(s))=>answerKey(round(s,q),c,id);
const answer=(s,c,id,q=current(s))=>round(s,q)?.answers[key(s,c,id,q)];
const missing=(s,q)=>q?slots(s).filter(({c,id})=>phaseAnswer(s,c,id,q)===undefined):batchQs(s).flatMap(q=>round(s,q)?.revealed?[]:slots(s).filter(({c,id})=>phaseAnswer(s,c,id,q)===undefined).map(x=>({...x,q})));
function newRound(){return {pairScoped:true,pairVersion:2,answers:{},drafts:{},answerMeta:{},delivery:{},manual:{},votes:{},revealed:false};}
function prepareBatch(s){
 if(s?.phase!=='jeu'||s.bankVersion!==BANK_VERSION||!current(s))return s;
 const qs=batchQs(s);s.index=questions.indexOf(qs[0]);s.batchVersion=1;s.auto=false;
 for(const q of qs){s.rounds[q.id]??=newRound();if(q.e==='E8'){s.rounds[q.id].heartPhase??='writing';s.rounds[q.id].heartTexts??={};}}
 return s;
}
const batchRevealed=s=>batchQs(s).length>0&&batchQs(s).every(q=>round(s,q)?.revealed);
const stagePublished=(s,e)=>Boolean(s.publishedTrials?.[e]||(!s.closedTrials?.[e]&&questions.filter(q=>q.e===e).every(q=>round(s,q)?.revealed)));
function revealBatch(s){const ids=batchQs(s).filter(q=>!round(s,q).revealed).map(q=>q.id);for(const q of batchQs(s))round(s,q).revealed=true;return ids;}
// V6.9 makes manual reveal mandatory, even for migrated auto=true states.
function maybeReveal(s){return [];}
function allowed(s,q,readOnly=false){
 fail(s?.phase!=='jeu'||s.bankVersion===BANK_VERSION,'Partie lancée sous V6.3 : termine-la avec V6.3 avant d’installer ce correctif.');
 fail(s&&s.phase==='jeu'&&!s.paused,'Aucune épreuve active (ou jeu en pause).');
 if(q){fail(batchQs(s).includes(q)&&round(s,q),'Cette question n’appartient pas à l’épreuve en cours.');fail(!round(s,q).revealed,'Cette question est déjà révélée.');}
 else fail(!batchRevealed(s),'Cette épreuve est déjà révélée.');
 if(!readOnly)fail(!stageClosed(s,current(s).e),'Épreuve clôturée : les réponses sont verrouillées.');
}
function chosenQuestion(s,id,c,n){
 const qs=batchQs(s).filter(q=>!round(s,q)?.revealed);
 if(n!=null){const q=questions[n-1];allowed(s,q);fail(q&&qs.includes(q),'Question hors épreuve.');return q;}
 const q=qs.find(q=>phaseAnswer(s,c,id,q)===undefined)||qs[0];fail(q,'Aucune question à traiter.');return q;
}
function button(id,label,style=ButtonStyle.Secondary){return new ButtonBuilder().setCustomId(id).setLabel(label).setStyle(style);}
const row=(...components)=>new ActionRowBuilder().addComponents(...components);
const prefix=(s,q)=>`tent:${s.season}:${q.id}`;
async function names(c){return Promise.all([c.a,c.b].map(async id=>{try{return (await client.users.fetch(id)).displayName.slice(0,80);}catch{return id;}}));}
async function prompt(s,id,c,q=current(s),compact=false,cachedNames=null){
 fail(c,'Tu ne participes pas à cette saison.');const p=prefix(s,q)+':'+pairId(c);
 const choices=q.e==='E1'?(cachedNames||await names(c)):q.choix;
 let content=compact?`**Q${qNumber(q)}.** ${q.titre?q.titre+' — ':''}${q.e==='E5'?'Sur toi : ':''}${q.question}`:`💘 Binôme : ${pair(c)}\n🏝️ **${q.epreuve}** — ${qNumber(q)}/${questions.length}\n${q.titre?`**${q.titre}**\n`:''}${q.e==='E5'?'Sur toi : ':''}${q.question}\nEn répondant, tu confirmes être majeur(e) et accepter que cette réponse puisse être publiée dans le salon du jeu à la demande de la production. Tu peux passer sans justification.`;
 // A dilemma's real question consists of its two choices. Display both before the menu.
 if(q.e==='E3')content+=`\n**A.** ${choices[0]}\n**B.** ${choices[1]}`;
 if(q.e==='E6')content+='\nÀ quel point cette situation te rendrait-elle jaloux(se) ? 0 = pas du tout ; 10 = extrêmement.';
 const components=[];const skipOpt={label:'Passer cette question',value:'skip'};
 if(q.e==='E4'){
  content+=`\n${q.consigne}\n`+choices.map((x,j)=>`${j+1}. ${x}`).join(' · ');
  components.push(row(button(p+':form',`Q${qNumber(q)} · Classer`,ButtonStyle.Primary),button(p+':skip',`Q${qNumber(q)} · Passer`)));
 }else if(q.e==='E5'){
  content+=`\nSur l’autre : ${q.question_partenaire}\nLes deux menus sont nécessaires.`;
  const r=round(s,q),k=answerKey(r,c,id),draft=r.drafts?.[k]??(Array.isArray(r.answers[k])?r.answers[k]:[]);
  for(let n=0;n<2;n++)components.push(row(new StringSelectMenuBuilder().setCustomId(p+(n===0?':self':':other')).setPlaceholder(`Q${qNumber(q)} · ${n===0?'Sur moi':'Sur mon partenaire'}`).addOptions([...q.choix.map((x,j)=>({label:x,value:String(j),default:draft[n]===j})),skipOpt])));
 }else{
  const opts=q.e==='E1'?choices.map((x,j)=>({label:x,value:[c.a,c.b][j]})):choices.map((x,j)=>({label:String(x).slice(0,100),value:String(j)}));
  components.push(row(new StringSelectMenuBuilder().setCustomId(p+':select').setPlaceholder(`Q${qNumber(q)} · Choisis ta réponse`).addOptions([...opts,skipOpt])));
 }
 return {content,components,...no};
}
function heartPhase(s){return round(s)?.heartPhase||'writing';}
function phaseAnswer(s,c,id,q=current(s)){
 const r=round(s,q);
 return q?.e==='E8'&&r?.heartPhase==='writing'?heartText(r,c,id):answer(s,c,id,q);
}
function safeHeartText(text){return String(text).replace(/[\\`*_~|>#\[\]()-]/g,'\\$&');}
function heartPages(s,id,c,q){
 const r=round(s,q),p=prefix(s,q)+':'+pairId(c);
 const header='💌 **Les mots du cœur** · Binôme '+pair(c)+'\n';
 if(r.heartPhase==='writing'){
  const content=header+'\n'+q.question+'\n\nDeux phrases, 300 caractères maximum. Pas de prénom, pseudo, surnom, indice personnel ni lien. Ton texte sera partagé anonymement avec les autres participants pour le vote. Toute publication nominative ultérieure nécessitera votre accord. Tu peux passer sans justification.';
  return [{content,components:[row(button(p+':form','Écrire mon SMS',ButtonStyle.Primary),button(p+':skip','Passer'))],qs:[q]}];
 }
 fail(r.heartPhase==='voting','Le vote est fermé.');
 const list=heartBallot(r,c,id);
 if(!list.length)return [{content:header+'Aucun vote équitable disponible pour ce binôme (texte manquant ou trop peu de choix).',components:[],qs:[q]}];
 const intro=header+'Choisis le texte qui te fait sincèrement le plus de bien. Les numéros sont propres à ton vote, et l’identité des auteurs est secrète. Aucun échange sur les textes.';
 const pages=[];let content=intro;
 for(const [j,index] of list.entries()){
  const entry=r.heartPool[index],block='\n\n**Texte '+(j+1)+'**\n'+safeHeartText(entry.text);
  if(content.length+block.length>1850){pages.push({content,components:[],qs:[q]});content=header+'Textes anonymes — suite';}
  content+=block;
 }
 const currentChoice=r.answers[heartKey(r,c,id)];
 const opts=list.map((_,j)=>({label:'Texte '+(j+1),value:String(j),default:currentChoice===j}));
 opts.push({label:'Passer le vote',value:'skip',default:currentChoice==='skip'});
 pages.push({content:content+'\n\nChoisis le numéro du texte qui te touche le plus.',components:[row(new StringSelectMenuBuilder().setCustomId(p+':heartvote').setPlaceholder('Choisis ton texte préféré').addOptions(opts))],qs:[q]});
 return pages;
}
function setHeartAnswer(s,id,value,c,q,mode){
 allowed(s,q);
 const r=round(s,q),k=heartKey(r,c,id);
 fail(active(s).some(x=>pairId(x)===pairId(c)&&(x.a===id||x.b===id)),'Binôme introuvable.');
 if(mode==='writing'){
  fail(r.heartPhase==='writing','Les textes sont verrouillés. Le vote anonyme a commencé.');
  r.heartTexts??={};
  if(value==='skip')r.heartTexts[k]='skip';
  else{
   const text=validateHeartText(value),norm=t=>t.toLocaleLowerCase('fr-FR').replace(/\s+/g,' ').trim();
   fail(!Object.entries(r.heartTexts).some(([slot,t])=>slot!==k&&typeof t==='string'&&t!=='skip'&&norm(t)===norm(text)),'Ce message est identique à un texte déjà enregistré. Reformule-le un peu pour éviter un vote ambigu.');
   r.heartTexts[k]=text;
  }
 }else{
  fail(r.heartPhase==='voting','Le vote anonyme n’est pas encore ouvert.');
  const list=heartBallot(r,c,id);
  fail(value==='skip'||(Number.isInteger(value)&&value>=0&&value<list.length),'Choix de texte invalide.');
  r.answers[k]=value;
 }
 r.answerMeta??={};r.answerMeta[k]={updatedAt:Date.now(),updates:(r.answerMeta[k]?.updates||0)+1};
 return out(s,value==='skip'?'⏭️ Étape passée.':mode==='writing'?'✅ Ton texte anonyme a été enregistré. Tu peux le modifier jusqu’à la clôture de l’écriture.':'✅ Vote enregistré. Le résultat restera secret jusqu’à la clôture.',{track:true});
}
async function packedPrompts(s,id,c,qs){
 if(qs[0]?.e==='E8')return heartPages(s,id,c,qs[0]);
 if(['E5','E6','E7'].includes(qs[0]?.e))return Promise.all(qs.map(async q=>({...await prompt(s,id,c,q,false),qs:[q]})));
 const pages=[];let page=null,cache=qs.some(q=>q.e==='E1')?await names(c):null;
 const header=`💘 Binôme : ${pair(c)}\n🏝️ **${current(s).epreuve}**\nRéponds aux questions dans l’ordre que tu veux, sans concertation. Une jauge de compatibilité sera publiée à la fin de l’épreuve. Certaines réponses pourront être dévoilées par la production. En répondant tu confirmes être majeur(e) et accepter leur publication éventuelle.\n`;
 for(const q of qs){
  const payload=await prompt(s,id,c,q,true,cache);
  if(!page||page.components.length+payload.components.length>5||page.content.length+payload.content.length+2>1850){
   page={content:header,components:[],qs:[]};pages.push(page);
  }
  page.content+='\n'+payload.content+'\n';page.components.push(...payload.components);page.qs.push(q);
 }
 return pages;
}
async function announce(s,content,components=[]){const ch=await client.channels.fetch(s.channel);fail(ch?.guildId===guild&&ch.isTextBased()&&typeof ch.send==='function','Salon de la Tentation inaccessible.');return ch.send({content,components,...no});}
async function sendDM(id,p){try{await (await client.users.fetch(id)).send(p);return true;}catch{return false;}}
async function dispatch(s,onlyMissing=true){
 const failed=[],deliveries={};const qs=batchQs(s).filter(q=>!round(s,q)?.revealed);
 for(const {c,id} of slots(s)){
  const todo=qs.filter(q=>!onlyMissing||phaseAnswer(s,c,id,q)===undefined);if(!todo.length)continue;
  let pages;try{pages=await packedPrompts(s,id,c,todo);}catch(e){console.warn('Tentation préparation MP',e.message);pages=[{qs:todo,content:null}];}
  let missed=[];
  for(const page of pages){
   const {qs:pageQs,...payload}=page;
   let ok=false;if(payload.content)try{ok=await sendDM(id,{...payload,...no});}catch{}
   for(const q of pageQs){deliveries[q.id]??={};const k=key(s,c,id,q);deliveries[q.id][k]={ok:ok&&deliveries[q.id][k]?.ok!==false,at:Date.now()};if(!ok)missed.push(qNumber(q));}
  }
  if(missed.length)failed.push(`${mention(id)} (${pair(c)}) : Q${missed.join(', Q')}`);
 }
 if(Object.keys(deliveries).length)try{await change(cur=>{
  if(cur?.season!==s.season)return out(undefined,'');
  for(const [qid,values] of Object.entries(deliveries)){const r=cur.rounds[qid];if(r&&r.heartPhase===s.rounds[qid]?.heartPhase)r.delivery={...(r.delivery||{}),...values};}return out(cur,'');
 });}catch(e){console.error('Tentation suivi des MP:',e.message);}
 queueDashboard();return failed;
}
function setAnswer(s,id,value,c,q=current(s),deferAuto=false){
 allowed(s,q);fail(c&&active(s).some(x=>pairId(x)===pairId(c)&&(x.a===id||x.b===id)),'Tu ne participes pas à ce binôme.');
 const r=round(s,q),k=key(s,c,id,q);r.answers[k]=value;r.answerMeta??={};r.answerMeta[k]={updatedAt:Date.now(),updates:(r.answerMeta[k]?.updates||0)+1};if(value==='skip'&&r.drafts)delete r.drafts[k];
 const qs=batchQs(s),done=qs.filter(x=>answer(s,c,id,x)!==undefined).length;
 const message=(value==='skip'?'Question passée.':'✅ Réponse enregistrée.')+` Q${qNumber(q)} · ${done}/${qs.length} questions traitées pour ${pair(c)}.`;
 const ids=deferAuto?[]:maybeReveal(s);
 return out(s,message+(ids.length?' Épreuve complète : réponses verrouillées.':' Tu peux modifier tes réponses jusqu’à la clôture.'),{reveal:ids.length>0,revealQuestions:ids,track:true});
}
function startRound(s,index){
 s.bankVersion=BANK_VERSION;s.index=index;s.phase='jeu';s.paused=false;s.auto=false;prepareBatch(s);
 const qs=batchQs(s);
 if(current(s).e==='E8')return out(s,'Épreuve finale prête : écriture du SMS.',{dispatch:true,track:true,notice:'💌 **LES MOTS DU CŒUR — phase 1 : écriture**\nEnvoie un SMS de réconfort en deux phrases maximum via le formulaire en MP. Les textes seront présentés anonymement pour le vote. /tentation repondre si MP fermés.'});
 return out(s,`Épreuve prête : ${qs.length} questions.`,{dispatch:true,track:true,notice:`🔥 **${current(s).epreuve}** — ${qs.length} questions\nToutes les questions sont envoyées en MP dès maintenant. Vous pouvez répondre dans n’importe quel ordre. Une jauge de compatibilité sera publiée à la fin de l’épreuve. Certaines réponses pourront être dévoilées par la production.\nSi vos MP sont fermés : /tentation repondre.`});
}
function displayAnswer(q,v,c){if(q.e==='E8')return 'Vote anonyme enregistré';if(q.e==='E1')return mention(v);if(q.e==='E4')return v.map(x=>q.choix[x]).join(' → ');if(q.e==='E5')return `Sur soi : ${q.choix[v[0]]}\nSur l’autre : ${q.choix[v[1]]}`;if(q.e==='E6')return `${v}/10`;return q.choix[v];}
// Preview is intentionally scoped to the one configured, active pair.
function previewQuestion(s,q,c,target){
 const r=round(s,q),v=answer(s,c,target,q);
 let label,kind;
 if(v==='skip'){label='⏭️ Question passée';kind='skipped';}
 else if(v!==undefined){label='✅ '+displayAnswer(q,v,c);kind='answered';}
 else if(q.e==='E5'&&Array.isArray(r?.drafts?.[answerKey(r,c,target)])){
  const d=r.drafts[answerKey(r,c,target)],self=Number.isInteger(d[0]),other=Number.isInteger(d[1]);
  if(self||other){label='🟠 Réponse incomplète\nSur soi : '+(self?q.choix[d[0]]:'En attente')+'\nSur l’autre : '+(other?q.choix[d[1]]:'En attente');kind='partial';}
  else{label='⏳ Pas encore répondu';kind='missing';}
 }else{label='⏳ Pas encore répondu';kind='missing';}
 let title=`**Q${qNumber(q)}. ${q.titre?q.titre+' — ':''}${q.question}**`;
 if(q.e==='E3')title+=`\nA. ${q.choix[0]}\nB. ${q.choix[1]}`;
 if(q.e==='E5')title+='\n'+q.question_partenaire;
 if(r?.revealed)title+=' · (déjà révélée)';
 return {kind,text:title+'\n'+label};
}
function previewBatch(s,c,target){
 const qs=batchQs(s),counts={answered:0,skipped:0,partial:0,missing:0};
 const blocks=qs.map(q=>{const x=previewQuestion(s,q,c,target);counts[x.kind]++;return x.text;});
 const head=`🏝️ **${current(s).epreuve}**\n${pair(c)} · ${counts.answered}/${qs.length} réponses complètes · ${counts.skipped} passées · ${counts.partial} partielles · ${counts.missing} en attente`;
 const pages=[];let page=head;
 for(const block of blocks){if(page.length+block.length+2>3950){pages.push(page);page=head;}page+='\n\n'+block;}
 pages.push(page);
 return pages.map((description,j)=>new EmbedBuilder().setTitle('🔒 Aperçu privé de Tropi'+(pages.length>1?` — ${j+1}/${pages.length}`:'')).setDescription(description).setColor(0xe83e8c));
}
const fmt=n=>n===null?'—':n.toFixed(2).replace('.',',');
function trialRows(s){
 const e=current(s)?.e;
 return standings(s).map(x=>({...x,stage:x.by.find(y=>y.id===e)}))
  .sort((a,b)=>Number(b.stage?.n>=b.stage?.min)-Number(a.stage?.n>=a.stage?.min)||(b.stage?.score??-1)-(a.stage?.score??-1));
}
function scoreLines(s){
 if(!current(s))return 'Aucune épreuve lancée.';
 const e=current(s).e,closed=stageClosed(s,e),incomplete=x=>x.by.some(y=>y.closed&&y.n<y.min),all=standings(s).sort((a,b)=>Number(incomplete(a))-Number(incomplete(b))||b.total-a.total);
 const lines=[`🔒 **Classement privé — ${current(s).epreuve}**`,
  closed?'Épreuve clôturée. Les notes comprennent les sanctions.':'Épreuve ouverte : les notes de cette épreuve seront calculées à la clôture.'];
 if(closed)for(const x of trialRows(s)){
  const y=x.stage;
  lines.push(`**Binôme ${s.couples.indexOf(x.c)+1}** · ${pair(x.c)} — **${fmt(y.score)}/${stageMax(e)}**${y.n<y.min?' (incomplet, hors classement)':''}
Brut : ${fmt(y.rawScore)} · Retrait demandé : ${fmt(y.penalty)} · ${y.n} ${e==='E8'?'votes enregistrés':'réponses évaluables'}`);
 }
 const closedStages=bank.filter(x=>stageClosed(s,x.id)),completed=closedStages.length,cumulativeMax=closedStages.reduce((n,x)=>n+stageMax(x.id),0);
 lines.push(`\n**Cumul officiel privé — ${completed} épreuve(s) clôturée(s), total final sur 75**`);
 if(!completed)lines.push('Aucune épreuve entièrement clôturée.');
 else for(const x of all){
  lines.push(`${pair(x.c)} — **${fmt(x.total)}/${cumulativeMax}**${incomplete(x)?' (incomplet)':''}`);
 }
 return lines.join('\n');
}
// Public gauge intentionally reflects unpenalized answer compatibility, never the official points or a ranking.
function gaugeLines(s){
 const e=current(s).e,by=standings(s);
 return active(s).map(c=>{const x=by.find(x=>pairId(x.c)===pairId(c));return `**${pair(c)}**\n${compatibility(x?.by.find(y=>y.id===e))}`;});
}
async function sendResults(s){
 let page=`🎬 **RÉVÉLATION — ${current(s).epreuve}**\n💘 Les jauges de compatibilité du casting`;
 for(const line of gaugeLines(s)){if(page.length+line.length+2>1850){await announce(s,page);page='💘 **Jauges de compatibilité — suite**';}page+='\n\n'+line;}
 await announce(s,page);
 // A failed Discord publication never authorizes the next stage. Retry /tentation reveler.
 await change(cur=>{if(cur?.season!==s.season)return out(undefined,'');cur.publishedTrials??={};cur.publishedTrials[current(s).e]=Date.now();return out(cur,'');});
}
function responseBlock(s,q,c,publicView=false){
 const r=round(s,q),a=answer(s,c,c.a,q),b=answer(s,c,c.b,q);
 let body=`**Q${qNumber(q)} — ${q.titre?q.titre+' : ':''}${q.question}**`;
 if(q.e==='E8'){
  if(publicView&&[a,b].some(v=>v===undefined||v==='skip'))return body+'\nRéponse passée ou incomplète : non publiée.';
  for(const id of [c.a,c.b]){
   const text=heartText(r,c,id),outcome=heartOutcome(r,c,id);
   body+='\n'+mention(id)+' : '+(typeof text==='string'&&text!=='skip'?safeHeartText(text):'Texte passé ou absent.');
   body+='\n'+(outcome===null?'Vote passé ou indisponible.':outcome?'💌 A choisi le texte de son binôme.':'A choisi un autre texte.');
  }
  return body;
 }
 if(q.e==='E5')body+='\n'+q.question_partenaire;
 if(publicView&&(a==='skip'||b==='skip'||a===undefined||b===undefined))return body+'\nRéponse passée ou incomplète : non publiée.';
 const show=v=>v===undefined?'Non renseignée':v==='skip'?'Question passée':displayAnswer(q,v,c);
 body+=`\n${mention(c.a)} : ${show(a)}\n${mention(c.b)} : ${show(b)}`;
 if(!publicView){
  const p=points(q,a,b,r?.manual?.[manualKey(r,c)]);
  body+=p===1?'\n💞 Accord':p===.5?'\n🟠 Accord partiel':p===0?'\n🍿 Désaccord':'\nNon évaluée';
 }
 return body;
}
// One page per pair for the current bank; future longer banks are paginated safely.
function pairAnswerPages(s,c,qs){
 const complete=q=>[c.a,c.b].every(id=>{const v=answer(s,c,id,q);return v!==undefined&&v!=='skip';});
 const count=qs.filter(complete).length;
 if(!count)return {count,pages:[]};
 const header='🏝️ **'+qs[0].epreuve+'**\n💘 '+pair(c),pages=[];let page=header;
 for(const q of qs){
  const block=responseBlock(s,q,c,true);
  fail(header.length+block.length+2<=3900,'Une réponse dépasse la limite de publication.');
  if(page.length+block.length+2>3900){pages.push(page);page=header;}
  page+='\n\n'+block;
 }
 pages.push(page);return {count,pages};
}
async function publishPairAnswers(i,s,c,qs){
 fail(qs.every(q=>stagePublished(s,q.e)),'Révèle d’abord l’épreuve concernée.');
 const {count,pages}=pairAnswerPages(s,c,qs);
 fail(count>0,'Questions passées ou incomplètes : aucune publication.');
 const ch=await client.channels.fetch(s.channel);
 fail(ch?.guildId===guild&&ch.isTextBased()&&typeof ch.send==='function','Salon de la Tentation inaccessible.');
 let sent=0;
 try{
  for(const [j,description] of pages.entries()){
   const title='🎙️ Les confidences de la Maîtresse du Jeu'+(pages.length>1?' · '+(j+1)+'/'+pages.length:'');
   await ch.send({embeds:[new EmbedBuilder().setTitle(title).setDescription(description).setColor(0xe83e8c)],...no});sent++;
  }
 }catch(e){
  if(!sent)throw e;
  return i.editReply({content:'⚠️ Publication partielle : '+sent+'/'+pages.length+' messages envoyés. Les réponses et le score n’ont pas changé. Vérifie le salon avant de réessayer.',...no});
 }
 return i.editReply({content:'✅ '+count+'/'+qs.length+' questions du binôme publiées, sans points. '+(qs.length-count?'Les questions passées ou incomplètes sont signalées sans dévoiler leur contenu.':'Toutes les réponses ont été publiées.'),...no});
}
async function publishAllPairAnswers(i,s,qs){
 fail(qs.every(q=>stagePublished(s,q.e)),'Révèle d’abord l’épreuve concernée.');
 const pairs=active(s);
 fail(pairs.length,'Aucun binôme actif.');
 // Build all pages before sending anything. Keep the stable permanent pair numbers.
 const jobs=pairs.map(c=>({numero:s.couples.indexOf(c)+1,...pairAnswerPages(s,c,qs)}));
 const sendable=jobs.filter(j=>j.count>0);
 const skipped=jobs.filter(j=>!j.count).map(j=>j.numero);
 fail(sendable.length,'Aucune réponse complète à publier.');
 const ch=await client.channels.fetch(s.channel);
 fail(ch?.guildId===guild&&ch.isTextBased()&&typeof ch.send==='function','Salon de la Tentation inaccessible.');
 const sent=[];let pagesSent=0,currentJob;
 try{
  for(const job of sendable){
   currentJob=job;
   for(const [j,description] of job.pages.entries()){
    const title='🎙️ Les confidences de la Maîtresse du Jeu · Binôme '+job.numero+(job.pages.length>1?' · '+(j+1)+'/'+job.pages.length:'');
    await ch.send({embeds:[new EmbedBuilder().setTitle(title).setDescription(description).setColor(0xe83e8c)],...no});pagesSent++;
   }
   sent.push(job.numero);
  }
 }catch(e){
  if(!pagesSent)throw e;
  const pending=sendable.filter(j=>!sent.includes(j.numero)).map(j=>j.numero);
  return i.editReply({content:'⚠️ Publication partielle. Binômes entièrement publiés : '+(sent.join(', ')||'aucun')+'. Binômes restant à vérifier : '+pending.join(', ')+'. Échec au binôme '+currentJob.numero+'. Vérifie le salon et utilise /tentation resultats numero:… public:Oui uniquement pour les binômes non publiés. Aucun score modifié.',...no});
 }
 return i.editReply({content:'✅ '+sent.length+'/'+pairs.length+' binômes publiés pour '+qs[0].epreuve+'. '+pagesSent+' message(s), sans points ni sanctions.'+(skipped.length?' Aucun contenu complet : binômes '+skipped.join(', ')+'.':''),...no});
}
async function privateReport(i,title,blocks){
 const pages=[];let page='';
 for(const block of blocks){
  if(page&&page.length+block.length+2>3800){pages.push(page);page='';}
  page+=(page?'\n\n':'')+block;
 }
 if(page||!pages.length)pages.push(page||'Aucune donnée.');
 for(const [j,description] of pages.entries()){
  const payload={embeds:[new EmbedBuilder().setTitle(title+(pages.length>1?` · ${j+1}/${pages.length}`:'')).setDescription(description).setColor(0xe83e8c)],...no};
  if(j===0)await i.editReply(payload);else await i.followUp({...payload,flags:E});
 }
}
const parisClock=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',second:'2-digit'});
function slotStatus(s,q,r,c,id){
 if(!r)return {status:'waiting',label:'⏳ Pas encore lancée'};
 const k=answerKey(r,c,id),v=q.e==='E8'&&r.heartPhase==='writing'?heartText(r,c,id):r.answers[k],draft=r.drafts?.[k];
 const time=r.answerMeta?.[k]?.updatedAt,at=time?' · '+parisClock.format(new Date(time)):'';
 if(v==='skip')return {status:'skipped',label:'⏭️ Passée'+at};
 if(v!==undefined)return {status:'answered',label:'✅ Réponse complète'+at};
 let mp=r.delivery?.[k];const delivery=mp?(mp.ok?' · MP envoyé':' · ⚠️ MP impossible'):'';
 if(q.e==='E5'&&Array.isArray(draft)){
  const fields=[];if(!Number.isInteger(draft[0]))fields.push('sur soi');if(!Number.isInteger(draft[1]))fields.push('sur partenaire');
  if(fields.length===1)return {status:'partial',label:'🟠 1/2 · manque '+fields[0]+delivery};
 }
 return {status:'missing',label:'❌ À répondre'+delivery};
}
function overallFor(s,c,id){
 let answered=0,skipped=0,launched=0;
 for(const q of questions){const r=s.rounds[q.id];if(!r)continue;launched++;const v=r.answers[answerKey(r,c,id)];if(v==='skip')skipped++;else if(v!==undefined)answered++;}
 return `${answered}/${launched} rép.${skipped?' · '+skipped+' pass.':''}`;
}
function statusEmbed(s,index=s.index){
 const old=['jeu','finale'].includes(s.phase)&&s.bankVersion!==BANK_VERSION;
 const q=old?null:questions[index],r=q?s.rounds[q.id]:null,counts={answered:0,skipped:0,partial:0,missing:0,waiting:0};
 const cs=active(s);
 const lines=[`Phase : **${s.phase}${s.paused?' (pause)':''}** · ${cs.length} binômes actifs · ${s.couples.length-cs.length} retiré(s)`];
 if(old)lines.push('Saison lancée sous une ancienne version : vérification détaillée indisponible.');
 else if(q)lines.push(`**${q.epreuve} — Question ${index+1}/${questions.length}**\n${q.titre?q.titre+' — ':''}${q.question}${q.e==='E3'?'\nA — '+q.choix[0]+'\nB — '+q.choix[1]:''}\n${!r?'Question non lancée.':stagePublished(s,q.e)?'🔒 Jauges publiées':stageClosed(s,q.e)?'🔒 Clôturée, jauges non publiées':r.revealed?'🔒 Question déjà révélée (ancienne version)':'🔓 Réponses en cours'}`);
 else lines.push('Inscriptions en cours ; aucune question lancée.');
 const rows=[];
 for(const [j,c] of cs.entries()){
  const arr=[c.a,c.b].map(id=>{
   const st=slotStatus(s,q||{},r,c,id);counts[st.status]++;
   return `${mention(id)} : ${st.label}${r?' · '+overallFor(s,c,id):''}`;
  });
  rows.push(`**Binôme ${s.couples.indexOf(c)+1}**\n${arr.join('\n')}`);
 }
 if(r)lines.push(`✅ ${counts.answered} complètes · ⏭️ ${counts.skipped} passées · 🟠 ${counts.partial} partielles · ❌ ${counts.missing} manquantes\n**${counts.answered+counts.skipped}/${cs.length*2} réponses traitées.** ${counts.partial+counts.missing} restent à traiter.`);
 const text=[...lines,...rows].join('\n\n');
 return new EmbedBuilder().setTitle('📋 Suivi privé de La Tentation').setDescription(text.slice(0,4090)).setColor(0xe83e8c);
}
function batchStatusEmbed(s){
 if(s.phase!=='jeu'&&s.phase!=='finale'&&s.phase!=='annule'||s.bankVersion!==BANK_VERSION||!current(s))return statusEmbed(s);
 const qs=batchQs(s),cs=active(s);let answered=0,passed=0,partial=0,absent=0;
 const rows=[];
 for(const c of cs){
  const names=[c.a,c.b].map(id=>{
   let a=0,p=0;const miss=[],parts=[],mpFail=[];
   for(const q of qs){
    const r=round(s,q),v=phaseAnswer(s,c,id,q),n=qNumber(q);
    if(v==='skip'){p++;passed++;continue;}if(v!==undefined){a++;answered++;continue;}
    const k=r?answerKey(r,c,id):null,draft=r?.drafts?.[k];
    if(q.e==='E5'&&Array.isArray(draft)&&draft.filter(Number.isInteger).length===1){partial++;parts.push(n+(Number.isInteger(draft[0])?' partenaire':' soi'));}
    else{absent++;miss.push(n);}
    if(r?.delivery?.[k]?.ok===false)mpFail.push(n);
   }
   if(current(s).e==='E8'){
    const r=round(s),k=heartKey(r,c,id),text=heartText(r,c,id),vote=r.answers[k];
    const written=text===undefined?'❌ SMS manquant':text==='skip'?'⏭️ SMS passé':'✅ SMS reçu';
    const voted=r.heartPhase==='writing'?'vote à venir':vote==='skip'?'⏭️ vote passé/indisponible':vote===undefined?'❌ vote manquant':'✅ vote reçu';
    return mention(id)+' · '+written+' · '+voted+(r.delivery?.[k]?.ok===false?' · ⚠️ MP impossible':'');
   }
   return `${mention(id)} · ✅ ${a}/${qs.length}${p?' · ⏭️ '+p:''}${miss.length?' · ❌ Q'+miss.join(','):''}${parts.length?' · 🟠 Q'+parts.join(', Q'):''}${mpFail.length?' · ⚠️ MP Q'+mpFail.join(','):''}`;
  });
  rows.push(`**Binôme ${s.couples.indexOf(c)+1}**\n${names.join('\n')}`);
 }
 const total=cs.length*2*qs.length,done=answered+passed;
 let header=`**${current(s).epreuve}**${current(s).e==='E8'?' — '+(heartPhase(s)==='writing'?'Écriture des SMS':'Vote anonyme'):''} · Q${qNumber(qs[0])} à Q${qNumber(qs.at(-1))}\n${s.paused?'⏸️ En pause':stagePublished(s,current(s).e)?'🔒 Jauges publiées':stageClosed(s,current(s).e)?'🔒 Clôturée, en attente de révélation':'🔓 Réponses en cours'}\n**${done}/${total} traitées** · ✅ ${answered} complètes · ⏭️ ${passed} passées · 🟠 ${partial} partielles · ❌ ${absent} manquantes\nLes numéros Q sont ceux des questions. /tentation statut question:… pour le détail.`;
 // Maximum 12 couples; compact missing lists fit comfortably in a Discord embed even with failed DMs.
 const text=[header,...rows].join('\n\n');
 return new EmbedBuilder().setTitle('📋 Suivi privé de l’épreuve').setDescription(text.slice(0,4090)).setColor(0xe83e8c);
}
let dashboardMessage=null,dashboardSeason=null,dashboardRunning=false,dashboardDirty=false,dashboardPromise=null;
async function refreshDashboard(){
 const s=await read();if(!s||s.follow!==true)return false;
 const payload={embeds:[batchStatusEmbed(s)],...no};
 if(dashboardMessage&&dashboardSeason===s.season){
  try{await dashboardMessage.edit(payload);return true;}catch{dashboardMessage=null;}
 }
 const u=await client.users.fetch(owner);dashboardMessage=await u.send(payload);dashboardSeason=s.season;return true;
}
function queueDashboard(){
 dashboardDirty=true;if(!owner)return Promise.resolve(false);
 if(dashboardRunning)return dashboardPromise;
 dashboardRunning=true;
 dashboardPromise=(async()=>{let ok=false;try{while(dashboardDirty){dashboardDirty=false;try{ok=await refreshDashboard();}catch(e){ok=false;console.warn('Tentation suivi privé indisponible :',e.message);}}return ok;}finally{dashboardRunning=false;}})();
 return dashboardPromise;
}
function reportEmbeds(details){
 const pages=[];let page='';
 for(const line of details.split('\n')){
  if(page.length+line.length+1>3950){pages.push(page);page='';}
  page+=(page?'\n':'')+line;
 }
 if(page)pages.push(page);
 return pages.map((p,j)=>new EmbedBuilder().setTitle('🔎 Contrôle du casting'+(pages.length>1?' — '+(j+1)+'/'+pages.length:'')).setDescription(p).setColor(0xe4b84a));
}
// Final scores are public only here. Never expose raw scores or penalty history.
function finalRankingText(s){
 const all=standings(s),ranked=all.filter(x=>x.eligible),unranked=all.filter(x=>!x.eligible);
 const eq=(a,b)=>Math.abs(a-b)<1e-8;
 const lines=['🏁 **GRANDE FINALE — LA TENTATION DES DRÔLES D’HUMAINS**','💜 **Le classement officiel du dernier au premier**',''];
 if(unranked.length){
  lines.push('**Hors classement — participation incomplète**');
  for(const x of unranked)lines.push(`${pair(x.c)} — ${fmt(x.total)}/75 (note incomplète)`);
  lines.push('');
 }
 const ranks=ranked.map((x,j)=>({x,rank:ranked.findIndex(y=>eq(y.total,x.total))+1,tied:ranked.some((y,k)=>k!==j&&eq(y.total,x.total))}));
 for(const {x,rank,tied} of ranks.reverse()){
  const icon=rank===1?'🥇':rank===2?'🥈':rank===3?'🥉':'🔸';
  lines.push(`${icon} **${rank}${rank===1?'er':'e'}${tied?' ex æquo':''}** — ${pair(x.c)} • **${fmt(x.total)}/75**`);
 }
 if(!ranked.length)lines.push('Aucun binôme classé.');
 return lines.join('\n');
}
function finalAwardsText(s){
 const t=titles(standings(s));
 return `🏆 **LES TITRES OFFICIELS**\n\n💍 **Le Couple Indestructible**\n${t.top.map(x=>pair(x.c)).join(' ; ')||'Non attribué (moins de deux couples classés).'}\n\n🔥 **Le Couple à Problèmes**\n${t.bottom.map(x=>pair(x.c)).join(' ; ')||'Non attribué (égalité générale ou classement insuffisant).'}\n\n💜 Merci à tous les Drôles d’Humains pour cette aventure !`;
}
async function sendFinal(s){
 // Two distinct public announcements; if the second fails, retry only the missing part.
 for(const [key,content] of [['ranking',finalRankingText(s)],['awards',finalAwardsText(s)]]){
  if(s.finalPublication?.[key])continue;
  await announce(s,content);
  await change(cur=>{if(cur?.season!==s.season||cur.phase!=='finale')return out(undefined,'');cur.finalPublication??={};cur.finalPublication[key]=Date.now();return out(cur,'');});
 }
}
async function after(i,res){let msg=res.message;const s=res.state;if(res.penaltyLog)return privateReport(i,'🔒 Journal des sanctions',res.penaltyLog);if(res.track){const pending=queueDashboard();if(res.trackCheck){if(!await pending)msg+='\n⚠️ MP impossible. Vérifie que tes MP sont ouverts : /tentation statut reste disponible.';}}if(res.details)return i.editReply({content:msg,embeds:reportEmbeds(res.details),...no});try{if(res.notice)await announce(s,res.notice,res.signup?[row(button(`tent:${s.season}:signup:open`,'💘 Choisir mon binôme',ButtonStyle.Success))]:[]);if(res.assigned){const {chooser,target}=res.assigned;const ok=await sendDM(target,{content:`💘 ${mention(chooser)} t’a choisi(e) pour La Tentation des Drôles d’Humains. Votre binôme est inscrit directement, sans acceptation supplémentaire. Tu peux aussi faire ton propre choix pendant les inscriptions ; si tu choisis cette même personne, vous ne formerez qu’un seul binôme. Chaque binôme reçoit ses propres questions et scores. Jeu réservé aux majeurs ; certaines réponses données pourront être révélées publiquement à la demande de la production. Tu peux passer une question ou te retirer de cette saison avec /tentation retirer.`,...no});if(!ok)msg+=' MP impossible : le partenaire peut consulter son inscription avec /tentation couples.';}
 if(res.dispatch){const failed=await dispatch(s);msg+=failed.length?'\nMP impossibles : '+failed.join(', ')+' — /tentation repondre dans le serveur.':'\nMP envoyés.';}
 if(res.reveal)await sendResults(s);if(res.final){await sendFinal(s);msg='✅ Finale publiée : classement du dernier au premier et titres officiels.';}
 }catch(e){console.error('Tentation publication:',e.message);msg+=res.final?'\n⚠️ Finale enregistrée, publication incomplète. Réessaie /tentation finale (seule la partie manquante sera envoyée).':'\n⚠️ État enregistré mais publication partiellement échouée. /tentation statut, puis relancer ou reveler pour réessayer.';}
 return i.editReply({content:msg.slice(0,1950),...no});}
async function memberRoles(id){const g=await client.guilds.fetch(guild);const m=await g.members.fetch({user:id,force:true});return m.roles.cache;}
async function inspectCasting(s){
 fail(s.roles?.femmes&&s.roles?.hommes&&s.roles.femmes!==s.roles.hommes,'Rôles du casting non configurés ou identiques.');
 const g=await client.guilds.fetch(guild);
 const present=new Map(),absent=new Map(),uncertain=[];
 const members=[...new Set(active(s).flatMap(c=>[c.a,c.b]))];
 for(const id of members){
  try{const m=await g.members.fetch({user:id,force:true});present.set(id,m.roles.cache);}
  catch(e){
   const code=Number(e.code??e.rawError?.code);
   if(code===10007||code===10013){
    let label='Compte introuvable';
    try{const u=await client.users.fetch(id,{force:true});label=(u.displayName||u.globalName||u.username||label).replace(/\s+/g,' ').slice(0,80);}catch{}
    absent.set(id,label);
   }else uncertain.push({id,message:String(e.message||e).slice(0,100)});
  }
 }
 const missingPairs=active(s).filter(c=>absent.has(c.a)||absent.has(c.b));
 const badRoles=[];
 for(const c of active(s)){
  if(missingPairs.includes(c))continue;
  for(const [id,side] of [[c.a,'femmes'],[c.b,'hommes']]){
   const roles=present.get(id);if(roles&&!roles.has(s.roles[side]))badRoles.push({c,id,side});
  }
 }
 return {members,absent,uncertain,missingPairs,badRoles,valid:active(s).filter(c=>!missingPairs.includes(c)&&!badRoles.some(x=>x.c===c)&&!uncertain.some(x=>x.id===c.a||x.id===c.b))};
}
function castingReport(s,c){
 const lines=[`🔎 **Contrôle du casting** — ${active(s).length} binômes · ${c.members.length} membres distincts`,`✅ Binômes valides : ${c.valid.length}`];
 if(c.absent.size){lines.push('\n❌ **Membres introuvables dans le serveur :**');for(const [id,label] of c.absent){lines.push(`${mention(id)} — ${label} (ID : ${id})`);for(const p of c.missingPairs.filter(x=>x.a===id||x.b===id))lines.push('  Binôme '+(s.couples.indexOf(p)+1)+' : '+pair(p));}}
 if(c.badRoles.length){lines.push('\n⚠️ **Rôles à corriger :**');for(const x of c.badRoles)lines.push(`${mention(x.id)} — rôle ${x.side==='femmes'?'Femmes':'Hommes'} manquant (${pair(x.c)})`);}
 if(c.uncertain.length){lines.push('\n⚠️ **Vérifications impossibles (pas de retrait automatique) :**');for(const x of c.uncertain)lines.push(`${mention(x.id)} (ID : ${x.id}) — ${x.message}`);}
 if(!c.absent.size&&!c.badRoles.length&&!c.uncertain.length)lines.push('Tous les membres et les rôles sont valides.');
 else if(c.absent.size&&!c.badRoles.length&&!c.uncertain.length)lines.push(s.phase==='inscriptions'?'\nPour écarter uniquement ces binômes et lancer : /tentation lancer ignorer_absents:Oui.':'\nAprès vérification, tu peux retirer un binôme précis avec /tentation retirer-binome numero:…');
 return lines.join('\n');
}
async function register(s,id,u){
 fail(s.phase==='inscriptions','Les inscriptions sont fermées.');fail(s.signupVersion===3,'Ancien casting : la production doit annuler puis ouvrir une nouvelle saison.');fail(!u.bot&&u.id!==id,'Choisis un autre membre humain.');
 const side=signupSide(s.roles,await memberRoles(id));const other=signupSide(s.roles,await memberRoles(u.id));fail(side!==other,'Choisis un membre du rôle opposé.');
 const {c,created,mutual}=choosePartner(s,id,u.id,side);
 const notice=mutual?`💞 **ALERTE MATCH RÉCIPROQUE !** 💞\n${pair(c)} se sont choisis mutuellement ! Deux choix, un seul binôme. La production valide ce match… Reste à savoir si les huit épreuves confirmeront leur complicité ! 🍿`:`💘 **Nouveau binôme :** ${pair(c)} — ${mention(id)} a fait son choix !`;
 return out(s,mutual?'💞 Match réciproque ! Votre binôme existant est confirmé, sans doublon.':'✅ Ton choix est enregistré !',{assigned:created?{chooser:id,target:u.id}:undefined,notice});
}
const admin=new Set(['cloturer','ouvrir','verifier','lancer','suivant','reveler','relancer','absent','statut','classement','pause','reprise','finale','annuler']);
async function slash(i){const sub=i.options.getSubcommand(),id=i.user.id;if(['ouvrir','annuler','admin','suivi','retirer-binome','classement','resultats','sanction'].includes(sub))fail(id===owner,'Commande réservée au propriétaire.');else if(admin.has(sub)){const s=await read();fail(id===owner||s?.admins?.includes(id),'Commande réservée à la production.');}
 if(sub==='apercu'){
  fail(id===owner,'Commande réservée au propriétaire.');
  const target='918637213162537011';
  fail(owner&&target!==owner,'Identifiant propriétaire mal configuré.');
  const s=await read();prepareBatch(s);allowed(s,undefined,true);
  const c=active(s).find(c=>(c.a===owner&&c.b===target)||(c.b===owner&&c.a===target));
  fail(c,'Le binôme configuré ne participe pas à cette saison.');
  const n=i.options.getInteger('question');
  if(current(s)?.e==='E8'){
   const q=current(s),r=round(s,q);
   fail(n==null||n===qNumber(q),'Question hors épreuve.');
   const sms=heartText(r,c,target);
   if(sms===undefined)return i.editReply({content:'Tropi n’a pas encore écrit son SMS.',...no});
   if(sms==='skip')return i.editReply({content:'Tropi a passé l’écriture du SMS.',...no});
   let content='💌 **Aperçu privé de Tropi — Les mots du cœur**\n'+safeHeartText(sms);
   if(r.heartPhase==='voting'){
    const number=heartBallot(r,c,id).findIndex(j=>r.heartPool?.[j]?.key===heartKey(r,c,target));
    content+='\n\n'+(number>=0?'Dans ton bulletin de vote pour ce binôme, son SMS correspond au **Texte '+(number+1)+'**.':'Ce SMS ne figure pas dans ton bulletin (vote indisponible).');
   }else content+='\n\nLe numéro dans ton bulletin sera disponible au lancement des votes.';
   return i.editReply({content,...no});
  }
  if(n==null)return i.editReply({embeds:previewBatch(s,c,target),...no});
  const q=questions[n-1];fail(q,'Question inconnue.');allowed(s,q,true);const v=answer(s,c,target,q);
  return i.editReply({content:v===undefined?'Tropi n’a pas encore répondu entièrement à cette question.':v==='skip'?'Tropi a passé cette question.':`🏝️ **${q.epreuve}** — Question ${qNumber(q)}/${questions.length}\n${q.question}\n**Réponse de Tropi :** ${displayAnswer(q,v,c)}`,...no});
 }
 if(sub==='classement'){
  const s=await read();fail(s,'Aucune saison ouverte.');prepareBatch(s);
  return privateReport(i,'📊 Notes et classement — propriétaire',scoreLines(s).split('\n'));
 }
 if(sub==='resultats'){
  const s=await read();fail(s&&s.bankVersion===BANK_VERSION&&['jeu','finale'].includes(s.phase),'Aucune épreuve disponible.');prepareBatch(s);
  const numero=i.options.getInteger('numero'),n=i.options.getInteger('question'),q=n==null?null:questions[n-1],pub=i.options.getBoolean('public')===true,tous=i.options.getBoolean('tous')===true;
  fail(n==null||q,'Question inconnue.');
  if(tous){
   fail(numero==null&&n==null,'Pour tous les binômes, ne précise ni numero ni question.');
   fail(pub,'Ajoute public:Oui uniquement si les deux membres de chaque binôme ont donné leur accord.');
   const qs=batchQs(s);fail(qs.length&&qs.every(q=>round(s,q)&&stageClosed(s,q.e)),'Clôture cette épreuve avant de consulter les réponses.');
   return publishAllPairAnswers(i,s,qs);
  }
  fail(numero!=null,'Indique le numéro du binôme, ou tous:Oui public:Oui si tous les binômes consentent.');
  const c=s.couples[numero-1];fail(c&&!c.withdrawn,'Binôme actif introuvable. Consulte /tentation couples.');
  const qs=q?[q]:batchQs(s);fail(qs.length&&qs.every(q=>round(s,q)&&stageClosed(s,q.e)),'Clôture cette épreuve avant de consulter les réponses.');
  if(pub){
   if(!q)return publishPairAnswers(i,s,c,qs);
   fail(stagePublished(s,q.e),'Révèle d’abord l’épreuve concernée.');
   const a=answer(s,c,c.a,q),b=answer(s,c,c.b,q);
   fail(a!==undefined&&b!==undefined&&a!=='skip'&&b!=='skip','Question passée ou incomplète : aucune publication.');
   await announce(s,`🎙️ **Les confidences de la Maîtresse du Jeu**\n${pair(c)}\n\n`+responseBlock(s,q,c,true));
   return i.editReply({content:'✅ Réponse choisie publiée, sans points.',...no});
  }
  return privateReport(i,'🔒 Réponses privées du binôme',[pair(c),...qs.map(q=>responseBlock(s,q,c))]);
 }
 if(sub==='statut'){const s=await read();fail(s,'Aucune saison ouverte.');prepareBatch(s);const n=i.options.getInteger('question');return i.editReply({embeds:[n==null?batchStatusEmbed(s):statusEmbed(s,n-1)],...no});}
 if(sub==='repondre'){
 const s=await read();prepareBatch(s);allowed(s);const filter=pairFilter(i),n=i.options.getInteger('question');
 const q=n==null?null:questions[n-1];if(n!=null){fail(q,'Question inconnue.');allowed(s,q);}
 const matches=active(s).filter(c=>(c.a===id||c.b===id)&&(!filter.femme||filter.femme===c.a)&&(!filter.homme||filter.homme===c.b));
 fail(matches.length,'Binôme introuvable.');const candidates=q?[q]:batchQs(s).filter(q=>!round(s,q).revealed);
 const c=matches.find(c=>candidates.some(q=>phaseAnswer(s,c,id,q)===undefined))||matches[0];
 const todo=q?[q]:candidates.filter(q=>phaseAnswer(s,c,id,q)===undefined);
 if(!todo.length)return i.editReply({content:'Toutes tes réponses sont enregistrées pour '+pair(c)+'. Indique un numéro de question si tu souhaites en modifier une.',...no});
 const pages=await packedPrompts(s,id,c,todo);
 for(const [j,page] of pages.entries()){const {qs,...payload}=page;if(j===0)await i.editReply({...payload,...no});else await i.followUp({...payload,...no,flags:E});}
 return;
 }
 const res=await change(async s=>{
 if(sub==='ouvrir'){fail(!s||['finale','annule'].includes(s.phase),'Une saison est déjà active. Termine-la ou annule-la avant.');const c=i.options.getChannel('salon',true);fail(c.guildId===guild,'Salon incorrect.');const oldAdmins=s?.admins||[];s=fresh(c.id,randomUUID().slice(0,12));s.admins=oldAdmins;s.auto=false;s.follow=false;const femmes=i.options.getRole('femmes',true),hommes=i.options.getRole('hommes',true);fail(femmes.id!==hommes.id&&femmes.id!==guild&&hommes.id!==guild,'Choisis deux rôles distincts, différents de @everyone.');s.roles={femmes:femmes.id,hommes:hommes.id};return out(s,'Inscriptions ouvertes !',{signup:true,notice:'🏝️ **LA TENTATION DES DRÔLES D’HUMAINS — INSCRIPTIONS OUVERTES**\n💘 **Cette fois, tout le monde a le pouvoir !** Mesdames, choisissez un homme. Messieurs, choisissez une femme. Chacun dispose d’un seul choix personnel, mais peut être choisi autant de fois que le casting le permet. Le binôme est inscrit directement, sans validation supplémentaire. Si vous vous choisissez mutuellement, la production annoncera votre match et vous ne jouerez qu’une seule fois ensemble ! Jeu réservé aux majeurs. Certaines réponses données pourront être révélées publiquement à la demande de la production ; chacun peut passer une question ou se retirer avec /tentation retirer. Huit épreuves, deux titres, et beaucoup de popcorn !'});}
 fail(s,'Aucune saison ouverte.');
 if(s.phase==='finale'&&[PREVIOUS_BANK_VERSION,E5_PREVIOUS_BANK_VERSION,E3_PREVIOUS_BANK_VERSION,LEGACY_BANK_VERSION].includes(s.bankVersion))upgradeBank(s);
 if(['jeu','finale'].includes(s.phase)&&s.bankVersion!==BANK_VERSION&& !['couples','annuler','retirer','admin'].includes(sub))throw Error('Partie lancée sous V6.3 : termine-la avec V6.3 avant d’installer V6.4.');
 if(sub==='admin'){const u=i.options.getUser('membre',true);fail(!u.bot&&u.id!==owner,'Choisis un autre membre humain.');s.admins=(s.admins||[]).filter(x=>x!==u.id);if(i.options.getBoolean('autorise',true))s.admins.push(u.id);return out(s,'Droits de coanimation mis à jour.');}
 if(sub==='inscrire')return register(s,id,i.options.getUser('partenaire',true));
 if(sub==='couples')return out(undefined,active(s).map(c=>`**${s.couples.indexOf(c)+1}.** ${pair(c)}`).join('\n')||'Aucun couple inscrit.');
 if(sub==='retirer'){fail(['inscriptions','jeu'].includes(s.phase),'Cette saison est terminée.');s.excluded??=[];if(!s.excluded.includes(id))s.excluded.push(id);const cs=active(s).filter(c=>c.a===id||c.b===id);for(const c of cs)c.withdrawn=true;const ids=maybeReveal(s);return out(s,cs.length?'Tous tes binômes sont retirés du jeu et du classement. Tu ne pourras plus être choisi(e) cette saison.':'Tu ne pourras pas être choisi(e) cette saison.',{track:s.phase==='jeu',reveal:ids.length>0,revealQuestions:ids});}
 if(sub==='retirer-binome'){
  fail(['inscriptions','jeu'].includes(s.phase),'Aucune saison active.');
  const n=i.options.getInteger('numero',true),c=s.couples[n-1];fail(c&&!c.withdrawn,'Binôme actif introuvable : consulte /tentation couples.');
  c.withdrawn=true;c.withdrawReason='production';
  const ids=maybeReveal(s);
  return out(s,`✅ Binôme ${n} retiré : ${pair(c)}. Les autres inscriptions et réponses sont conservées.`,{track:s.phase==='jeu',reveal:ids.length>0,revealQuestions:ids});
 }
 if(sub==='verifier'){fail(['inscriptions','jeu'].includes(s.phase),'Aucune saison active.');return out(undefined,'Vérification terminée.',{details:castingReport(s,await inspectCasting(s))});}
 if(sub==='suivi'){s.follow=i.options.getBoolean('actif',true);return out(s,s.follow?'✅ Suivi privé activé. Le tableau est actualisé en MP à chaque réponse.':'Suivi automatique en MP désactivé. /tentation statut reste disponible.',{track:s.follow,trackCheck:s.follow});}
 if(sub==='lancer'){
  fail(s.phase==='inscriptions','Les inscriptions ne sont pas ouvertes.');fail(s.signupVersion===3,'Ancien casting : annule puis ouvre une nouvelle saison.');fail(active(s).length>=2,'Il faut au moins deux couples inscrits.');
  const report=await inspectCasting(s),skipMissing=i.options.getBoolean('ignorer_absents')===true;
  if(report.uncertain.length||report.badRoles.length||(report.absent.size&&!skipMissing)||report.valid.length<2)return out(undefined,'❌ Lancement bloqué : contrôle du casting.',{details:castingReport(s,report)+(report.valid.length<2?'\n❌ Au moins deux binômes valides sont nécessaires.':'')});
  for(const c of report.missingPairs){c.withdrawn=true;c.withdrawReason='unknown_member';}
  const result=startRound(s,0);if(report.missingPairs.length)result.message+='\n⚠️ Binômes retirés (membre introuvable) : '+report.missingPairs.map(pair).join(', ');
  result.message+='\n✅ '+active(s).length+' binômes actifs.';
  return result;
 }
 if(sub==='sanction'){
  const numero=i.options.getInteger('numero'),amount=i.options.getNumber('points'),reason=i.options.getString('motif')?.trim(),n=i.options.getInteger('epreuve'),cancel=i.options.getString('annuler')?.trim();
  const log=s.penalties||[];
  if(numero==null&&amount==null&&!reason&&n==null&&!cancel){
   return out(undefined,'🔒 Historique confidentiel des sanctions.',{penaltyLog:log.map(p=>{
    const c=s.couples.find(c=>pairId(c)===p.pair);
    return `**${p.id}** · ${c?pair(c):'Binôme retiré'} · ${p.stage} · −${fmt(p.points)} pt(s) · ${p.cancelledAt?'annulée':'active'}\n${p.reason} · ${new Date(p.at).toLocaleString('fr-FR',{timeZone:'Europe/Paris'})}`;
   })});
  }
  fail(s.phase==='jeu'&&s.bankVersion===BANK_VERSION,'Les sanctions sont modifiables uniquement pendant la saison, avant la finale.');
  s.penalties??=[];
  if(cancel){
   fail(numero==null&&amount==null&&!reason&&n==null,'Indique seulement l’identifiant à annuler.');
   const p=s.penalties.find(x=>x.id===cancel);fail(p&&!p.cancelledAt,'Sanction active introuvable.');
   p.cancelledAt=Date.now();p.cancelledBy=id;return out(s,`✅ Sanction ${p.id} annulée. Classement recalculé en privé.`);
  }
  fail(numero!=null&&amount!=null&&Number.isFinite(amount)&&amount>=.1&&amount<=10&&Math.abs(amount*10-Math.round(amount*10))<1e-8&&reason&&reason.length<=300,'Indique numero, points (0,1 à 10, une décimale maximum), motif.');
  const c=s.couples[numero-1];fail(c&&!c.withdrawn,'Binôme actif introuvable.');
  const e=n==null?current(s).e:bank[n-1]?.id;fail(e&&stageClosed(s,e),'Clôture d’abord l’épreuve à sanctionner.');
  fail(penaltyFor(s,c,e)+amount<=stageMax(e)+1e-8,'Les retraits cumulés de cette épreuve ne peuvent pas dépasser '+stageMax(e)+' points.');
  const p={id:randomUUID().slice(0,12),pair:pairId(c),stage:e,points:amount,reason,at:Date.now(),by:id};
  s.penalties.push(p);
  return out(s,`✅ Sanction privée ${p.id} : −${fmt(amount)} point(s) sur l’épreuve ${e.slice(1)} pour ${pair(c)}. Aucun message envoyé. Note minimale : 0.`);
 }
 if(sub==='cloturer'){
  fail(s.phase==='jeu'&&!s.paused,'Aucune épreuve active (ou jeu en pause).');
  fail(!batchRevealed(s),'Cette épreuve est déjà révélée.');
  if(stageClosed(s,current(s).e))return out(undefined,'🔒 Épreuve déjà clôturée. /tentation classement, puis /tentation reveler.');
  fail(active(s).length>0,'Aucun binôme actif.');
  const pending=missing(s);
  fail(!pending.length||i.options.getBoolean('passer_manquantes')===true,`${pending.length} ${current(s).e==='E8'?(heartPhase(s)==='writing'?'textes manquants':'votes manquants'):'réponses manquantes'}. /tentation statut ou /tentation cloturer passer_manquantes:Oui pour les passer explicitement.`);
  if(current(s).e==='E8'){
   const q=current(s),r=round(s,q);
   if(r.heartPhase==='writing'){
    for(const {c,id} of pending)r.heartTexts[heartKey(r,c,id)]='skip';
    freezeHeart(s,r);
    return out(s,'🔒 Textes verrouillés. Vote anonyme ouvert : /tentation statut pour suivre les votes, puis /tentation cloturer pour fermer le vote.',{dispatch:true,track:true,notice:'💌 **LES MOTS DU CŒUR — phase 2 : vote anonyme**\nChoisissez le texte qui vous touche le plus, dans vos MP. L’ordre est personnalisé : ne partagez ni les textes ni les numéros. Aucun auteur n’est dévoilé. /tentation repondre si MP fermés.'});
   }
   for(const {c,id} of pending)r.answers[heartKey(r,c,id)]='skip';
  }else for(const {q,c,id} of pending)setAnswer(s,id,'skip',c,q,true);
  s.closedTrials??={};s.closedTrials[current(s).e]={at:Date.now(),by:id};s.auto=false;
  return out(s,`🔒 Épreuve clôturée : réponses verrouillées, ${pending.length} réponses manquantes passées. Rien n’a été publié. /tentation classement puis /tentation reveler.`,{track:true});
 }
 if(sub==='annuler'){fail(['inscriptions','jeu'].includes(s.phase),'Aucune saison active.');s.phase='annule';return out(s,'Saison annulée. Cartes et Champions inchangés.',{track:true});}
 if(sub==='pause'||sub==='reprise'){fail(s.phase==='jeu','Aucune partie en cours.');s.paused=sub==='pause';return out(s,s.paused?'Partie en pause.':'Partie reprise.',{track:true});}
 if(sub==='finale'){
  if(s.phase==='finale'){
   if(i.options.getBoolean('republier')===true){s.finalPublication={};return out(s,'Republication de la finale demandée.',{final:true});}
   if(s.finalPublication?.ranking&&s.finalPublication?.awards)return out(undefined,'✅ Finale déjà publiée. Pour republier : /tentation finale republier:Oui.');
   return out(s,'Publication de la finale demandée.',{final:true});
  }
  fail(s.phase==='jeu'&&batchQs(s).at(-1)===questions.at(-1)&&batchRevealed(s)&&bank.every(e=>stageClosed(s,e.id)&&stagePublished(s,e.id)),'Termine et révèle toutes les épreuves avant la finale.');
  s.phase='finale';s.finalPublication={};return out(s,'Finale enregistrée : classement et titres à publier.',{final:true,track:true});
 }
 if(sub==='reveler'){fail(s.phase==='jeu'&&!s.paused,'Partie indisponible.');fail(stageClosed(s,current(s).e),'Clôture d’abord l’épreuve avec /tentation cloturer.');if(s.publishedTrials?.[current(s).e]&&i.options.getBoolean('republier')!==true)return out(undefined,'✅ Jauges déjà publiées. Pour les republier : /tentation reveler republier:Oui.');fail(missing(s).length===0,'Des réponses manquent dans cette épreuve.');const ids=revealBatch(s);return out(s,ids.length?'Jauges de compatibilité publiées.':'Épreuve déjà révélée : republication des jauges demandée.',{reveal:true,revealQuestions:ids.length?ids:undefined,track:true});}
 if(sub==='suivant'){fail(s.phase==='jeu'&&!s.paused&&batchRevealed(s)&&stagePublished(s,current(s).e),'Révèle toute l’épreuve actuelle avant de continuer.');const next=questions.indexOf(batchQs(s).at(-1))+1;fail(next<questions.length,'Dernière épreuve terminée : /tentation finale.');return startRound(s,next);}
 if(sub==='relancer'){allowed(s);return out(s,`Envoi de toutes les questions restantes de ${current(s).epreuve}.`,{dispatch:true,track:true});}
 if(sub==='absent'){
  allowed(s);const u=i.options.getUser('membre',true).id,c=resolvePair(s,u,pairFilter(i)),n=i.options.getInteger('question');
  if(i.options.getBoolean('toutes')===true){
   fail(n==null,'Choisis soit toutes, soit une question précise.');
   const pending=batchQs(s).filter(q=>!round(s,q).revealed&&phaseAnswer(s,c,u,q)===undefined);fail(pending.length,'Ce candidat a déjà traité les questions du binôme.');
   for(const q of pending)q.e==='E8'?setHeartAnswer(s,u,'skip',c,q,heartPhase(s)):setAnswer(s,u,'skip',c,q,true);
   const ids=maybeReveal(s);return out(s,`${pending.length} questions restantes passées pour ${mention(u)} (${pair(c)}).`,{track:true,reveal:ids.length>0,revealQuestions:ids});
  }
  const q=chosenQuestion(s,u,c,n);fail(phaseAnswer(s,c,u,q)===undefined,'Ce candidat a déjà répondu à cette question.');return q.e==='E8'?setHeartAnswer(s,u,'skip',c,q,heartPhase(s)):setAnswer(s,u,'skip',c,q);
 }
 if(sub==='passer'){allowed(s);const c=resolvePair(s,id,pairFilter(i)),q=chosenQuestion(s,id,c,i.options.getInteger('question'));return q.e==='E8'?setHeartAnswer(s,id,'skip',c,q,heartPhase(s)):setAnswer(s,id,'skip',c,q);}
 throw Error('Commande inconnue.');});return after(i,res);}
async function component(i){const [,season,qid,fourth,fifth]=i.customId.split(':');const action=fifth||fourth,token=fifth?fourth:undefined;const id=i.user.id;
 if(action==='form'){const s=await read();prepareBatch(s);const q=questions.find(q=>q.id===qid);fail(s?.season===season&&q&&token,'Ce formulaire n’est plus disponible.');allowed(s,q);if(q.e==='E8'){
 const r=round(s,q),c=resolvePair(s,id,{token});fail(r.heartPhase==='writing','Les textes sont verrouillés.');
 const field=new TextInputBuilder().setCustomId('heart').setLabel('Ton SMS anonyme (2 phrases max.)').setStyle(TextInputStyle.Paragraph).setRequired(true).setMaxLength(300);
 const previous=heartText(r,c,id);if(previous&&previous!=='skip')field.setValue(previous);
 return i.showModal(new ModalBuilder().setCustomId(prefix(s,q)+':'+pairId(c)+':heartsubmit').setTitle('Les mots du cœur').addComponents(row(field)));
 }fail(q.e==='E4','Formulaire obsolète. Utilise /tentation repondre.');const modal=new ModalBuilder().setCustomId(prefix(s,q)+':'+pairId(resolvePair(s,id,{token}))+':submit').setTitle(q.e==='E4'?'Classement':'Le miroir des défauts');const field=(key,label,max)=>row(new TextInputBuilder().setCustomId(key).setLabel(label.slice(0,45)).setStyle(q.e==='E4'?TextInputStyle.Short:TextInputStyle.Paragraph).setRequired(true).setMaxLength(max));if(q.e==='E4')modal.addComponents(field('rank','Ordre des 4 numéros (ex. 3,1,4,2)',15));else throw Error('Formulaire non prévu.');return i.showModal(modal);}
 if(qid==='signup'&&action==='open'){const s=await read();fail(s?.season===season&&s.phase==='inscriptions'&&i.guildId===guild,'Inscriptions fermées.');fail(s.signupVersion===3,'Ancien casting : la production doit annuler puis ouvrir une nouvelle saison.');const side=signupSide(s.roles,await memberRoles(id));fail(!Object.hasOwn(s.choices||{},id),'Tu as déjà choisi ton partenaire pour cette saison.');return i.editReply({content:`Choisis ${side==='femmes'?'un homme':'une femme'} du serveur. Tu disposes d’un seul choix personnel, même si plusieurs membres t’ont déjà choisi(e). Un choix mutuel confirme un seul binôme. En participant, tu confirmes être majeur(e). Certaines réponses données pourront être révélées publiquement à la demande de la production.`,components:[row(new UserSelectMenuBuilder().setCustomId(`tent:${season}:signup:select`).setPlaceholder('Choisis ton partenaire').setMinValues(1).setMaxValues(1))],...no});}
 const res=await change(async s=>{fail(s&&s.season===season,'Cette interaction appartient à une ancienne saison.');if(qid==='signup'){fail(action==='select'&&i.guildId===guild&&i.isUserSelectMenu(),'Inscription invalide.');const u=i.users.get(i.values[0]);fail(u,'Membre introuvable.');return register(s,id,u); }const q=questions.find(q=>q.id===qid);fail(s.phase==='jeu'&&s.bankVersion===BANK_VERSION&&q&&batchQs(s).includes(q),'Cette question est terminée ou appartient à une ancienne version.');const r=round(s,q);
 if(action==='vote'){fail(i.guildId===guild&&q.e==='E7'&&r.revealed&&!s.paused,'Vote fermé.');const v=Number(i.values[0]);fail(Number.isInteger(v)&&v>=0&&v<4,'Vote invalide.');r.votes[id]=v;return out(s,'Vote enregistré, sans effet sur le score.');}
 allowed(s,q);fail(token,'Binôme manquant.');const c=resolvePair(s,id,{token});if(q.e==='E8'){
 if(action==='heartsubmit'&&i.isModalSubmit())return setHeartAnswer(s,id,i.fields.getTextInputValue('heart'),c,q,'writing');
 if(action==='skip')return setHeartAnswer(s,id,'skip',c,q,'writing');
 if(action==='heartvote'&&i.isStringSelectMenu()){
  const value=i.values[0];fail(value==='skip'||/^\d+$/.test(value),'Choix de texte invalide.');
  return setHeartAnswer(s,id,value==='skip'?'skip':Number(value),c,q,'voting');
 }
 throw Error('Interaction du défi inconnue.');
 }if(action==='skip')return setAnswer(s,id,'skip',c,q);if(action==='submit'){if(q.e==='E4')return setAnswer(s,id,parseRanking(i.fields.getTextInputValue('rank')),c,q);throw Error('Formulaire obsolète. Utilise /tentation repondre.');}
 if(q.e==='E5'){
  fail(['self','other'].includes(action)&&i.isStringSelectMenu(),'Choix du miroir invalide.');
  if(i.values[0]==='skip')return setAnswer(s,id,'skip',c,q);const complete=setMirrorChoice(q,r,c,id,action==='self'?0:1,Number(i.values[0]));
  if(complete!==null)return setAnswer(s,id,complete,c,q);
  return out(s,'✅ Premier choix enregistré. Choisis aussi l’autre menu pour valider ta réponse. Binôme : '+pair(c),{track:true});
 }
 fail(action==='select'&&i.isStringSelectMenu(),'Réponse inconnue.');const v=i.values[0];if(v==='skip')return setAnswer(s,id,'skip',c,q);if(q.e==='E1'){fail([c.a,c.b].includes(v),'Choix invalide.');return setAnswer(s,id,v,c,q);}const n=Number(v);fail(Number.isInteger(n)&&n>=0&&n<q.choix.length,'Choix invalide.');return setAnswer(s,id,n,c,q);});return after(i,res);}
async function handle(i){if(i.guildId&&i.guildId!==guild)return;const form=i.isButton()&&i.customId.endsWith(':form');try{if(isParler(i))return await handleParler(i);if(!form)await i.deferReply(i.guildId?{flags:E}:{});return await (i.isChatInputCommand()?slash(i):component(i));}catch(e){console.error('Tentation:',e.message);const content='❌ '+String(e.message).slice(0,300);try{if(i.deferred||i.replied)await i.editReply({content,...no});else await i.reply({content,...(i.guildId?{flags:E}:{}),...no});}catch{}}}
module.exports={commands,handles,init,handle};
