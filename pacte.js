'use strict';
const {SlashCommandBuilder,ChannelType,MessageFlags,ActionRowBuilder,ButtonBuilder,ButtonStyle,UserSelectMenuBuilder,ModalBuilder,TextInputBuilder,TextInputStyle,EmbedBuilder,PermissionFlagsBits}=require('discord.js');
const C=require('./pacte-core'), {missions,challenges,evaluate,parseAnswers,publicCorrection}=require('./pacte-bank');
const {fail,ids,active,shadows,guardians,current,CAMP,record,paris}=C;
const no={allowedMentions:{parse:[]}}, E=MessageFlags.Ephemeral, tag=id=>'<@'+id+'>', role=id=>'<@&'+id+'>';
let pool,client,guild,owner,timer,ticking=false;
const cmd=new SlashCommandBuilder().setName('manoir').setDescription('🕯️ Le Pacte des Ombres').setDMPermission(false);
const text=(s,n,d,req=false,max=1500)=>s.addStringOption(o=>o.setName(n).setDescription(d).setRequired(req).setMaxLength(max));
const user=(s,n='membre',d='Joueur concerné',req=true)=>s.addUserOption(o=>o.setName(n).setDescription(d).setRequired(req));
const yes=(s,n,d,req=false)=>s.addBooleanOption(o=>o.setName(n).setDescription(d).setRequired(req));
const int=(s,n,d,req=false,min=1,max=9999)=>s.addIntegerOption(o=>o.setName(n).setDescription(d).setRequired(req).setMinValue(min).setMaxValue(max));
const choice=(s,n,d,values,req=true)=>s.addStringOption(o=>o.setName(n).setDescription(d).setRequired(req).addChoices(...values.map(([name,value])=>({name,value}))));
const campOpt=(s,req=true)=>choice(s,'camp','Camp',[['Ombres','ombre'],['Gardiens','gardien']],req);
const powerOpt=(s,req=false)=>choice(s,'pouvoir','Récompense (tirage automatique si non précisé)',Object.entries(C.POWER_NAMES).map(([value,label])=>[label,value]),req);
const sub=(builder,n,d,fn)=>builder.addSubcommand(s=>{s.setName(n).setDescription(d);return fn?fn(s):s;});
const group=(name,desc,fn)=>cmd.addSubcommandGroup(g=>{g.setName(name).setDescription(desc);fn(g);return g;});
sub(cmd,'creer','Production : préparer les salons et la nouvelle saison');
sub(cmd,'inscriptions','Production : publier le casting avec boutons',s=>s.addChannelOption(o=>o.setName('salon').setDescription('Salon pour publier l’annonce (sinon salon créé)').addChannelTypes(ChannelType.GuildText,ChannelType.GuildAnnouncement)));
sub(cmd,'inscrire','Rejoindre librement la saison');sub(cmd,'retirer','Quitter les inscriptions');sub(cmd,'profil','Consulter ton camp, ta mission et tes avantages');sub(cmd,'joueurs','Liste des inscrits / joueurs actifs');sub(cmd,'statut','Production : tableau complet et confidentiel');
sub(cmd,'tempete','Esty : déclencher une tempête exceptionnelle et un indice secret',s=>yes(text(s,'indice','Indice unique envoyé uniquement aux Gardiens',true,800),'confirmer','Confirme la suppression de tous les avantages inutilisés',true));
sub(cmd,'pause','Production : suspendre toutes les actions');sub(cmd,'reprise','Production : reprendre le jeu');
sub(cmd,'finale','Production : clôturer et attribuer les rôles',s=>campOpt(yes(s,'confirmer','Confirme la clôture définitive',true),false));
group('casting','Production : préparer et valider les rôles',g=>{
 sub(g,'preparer','Fermer les inscriptions et proposer les camps',s=>int(s,'ombres','Nombre d’Ombres (défaut 25 %)'));
 sub(g,'voir','Afficher les deux camps privés avant ou après validation');
 sub(g,'modifier','Modifier le camp proposé avant distribution',s=>campOpt(user(s)));
 sub(g,'rouvrir','Rouvrir les inscriptions et annuler le brouillon');
 sub(g,'valider','Confirmer le casting et envoyer les rôles',s=>text(yes(s,'confirmer','Confirme les rôles',true),'date','Premier jour YYYY-MM-DD (défaut demain)',false,10));
 sub(g,'renvoyer','Renvoyer le rôle d’un joueur en MP',s=>user(s));
});
group('jour','Production : déclencher manuellement chaque étape',g=>{
 sub(g,'reveil','Publier les événements de la nuit et ouvrir le jour');
 sub(g,'epreuve','Publier l’épreuve et envoyer les missions',s=>int(s,'numero','Épreuve spécifique (facultatif)',false,1,challenges.length));
 sub(g,'resultats','Verrouiller les réponses, corriger et annoncer les avantages');
 sub(g,'conseil','Ouvrir le vote anonyme du Conseil');
 sub(g,'verdict','Clôturer et traiter le résultat ou le second tour',s=>user(s,'arbitrage','Arbitrage exceptionnel du verdict',false));
 sub(g,'nuit','Ouvrir la décision des Ombres ou la nuit blanche',s=>choice(s,'action','Action de la nuit',[['Repos','repos'],['Élimination (une nuit sur deux)','elimination'],['Recrutement','recrutement']],false));
 sub(g,'evenement','Déclencher un événement facultatif',s=>choice(s,'nom','Événement',[['Nuit blanche','blanche'],['Bal masqué','bal'],['Révolte du manoir','revolte'],['Nuit du pardon','pardon'],['Nuit des Revenants','revenants']]));
});
group('nuit','Choix et résolution nocturne',g=>{
 sub(g,'choisir','Ombres : voter en privé pour une cible',s=>user(s,'cible','Gardien actif'));
 sub(g,'salon','Ombres : transmettre un message privé aux autres Ombres',s=>text(s,'message','Message de stratégie dans le jeu',true,800));
 sub(g,'cloturer','Production : résoudre la nuit en privé',s=>user(s,'arbitrage','Cible si arbitrage exceptionnel',false));
 sub(g,'repos','Production : fermer la nuit sans victime ni recrutement');
 sub(g,'recrutement','Invité : accepter ou décliner le pacte',s=>yes(s,'accepter','Accepter de devenir une Ombre',true));
});
group('gazette','Production : journal public et rumeurs du manoir',g=>{
 sub(g,'article','Publier un article dans la Gazette',s=>text(text(s,'titre','Titre de ton article',true,150),'texte','Texte destiné à tous les membres du serveur',true,1800));
 sub(g,'rumeur','Publier une rumeur fictive de ton choix',s=>text(s,'texte','Rumeur de jeu, sans révéler de secret ni conversation privée',true,1000));
 sub(g,'republier','Renvoyer ou actualiser une édition du matin',s=>int(s,'jour','Jour à republier (par défaut aujourd’hui)'));
 sub(g,'activer-rumeurs','Activer les suggestions anonymisées après information des joueurs');
 sub(g,'desactiver-rumeurs','Désactiver la lecture et les suggestions');
 sub(g,'suggestions','Recevoir en MP les suggestions du Grand Salon à valider');
});
group('jouer','Actions privées des joueurs',g=>{
 sub(g,'voter','Voter au Conseil de façon anonyme',s=>user(s,'suspect','Joueur à bannir'));
 sub(g,'repondre','Répondre à l’épreuve du jour',s=>text(s,'reponse','Réponse ou choix demandé',true,1000));
 sub(g,'allie','Choisir un joueur pour l’un des trois sceaux',s=>int(user(s,'membre','Joueur actif'),'tour','Sceau numéro 1, 2 ou 3 (sinon premier libre)',false,1,3));
 sub(g,'mission','Consulter ta mission secrète');
 sub(g,'relique','Échanger une relique contre un bouclier nocturne');
 sub(g,'pouvoirs','Consulter tes pouvoirs et leurs commandes');
 sub(g,'vision','Inspecter secrètement la protection d’un Gardien',s=>user(s,'membre','Gardien à sonder'));
 sub(g,'lame','Retirer un bouclier à un Gardien pendant la nuit',s=>user(s,'membre','Gardien ciblé'));
 sub(g,'neant','Détruire tout l’inventaire d’un Gardien pendant la nuit',s=>user(s,'membre','Gardien ciblé'));
 sub(g,'oeil','Connaître tes propres votes reçus au dernier Conseil');
 sub(g,'pacte','Réserver un départage du vote nocturne',s=>user(s,'membre','Cible à égalité'));
 sub(g,'cadeau','Offrir un de tes boucliers à un autre joueur',s=>user(s,'membre','Bénéficiaire du bouclier'));
 sub(g,'double-vote','Faire compter ton bulletin double pour ce Conseil');
 sub(g,'silence-vote','Suspendre le vote d’un autre invité pour ce Conseil',s=>user(s,'membre','Joueur dont le vote sera suspendu'));

});
group('gestion','Production : configuration, aperçu et arbitrages',g=>{
 sub(g,'recompense','Choisir le rôle Discord du camp gagnant',s=>campOpt(s).addRoleOption(o=>o.setName('role').setDescription('Rôle existant').setRequired(true)));
 sub(g,'role-creer','Créer et configurer un rôle de récompense',s=>text(campOpt(s),'nom','Nom à donner au rôle',true,80));
 sub(g,'staff','Définir le rôle staff pour les missions',s=>s.addRoleOption(o=>o.setName('role').setDescription('Rôle Staff').setRequired(true)));
 sub(g,'missions','Nombre de missions secrètes par jour',s=>int(s,'nombre','Nombre de joueurs sélectionnés',true,1,1000));
 sub(g,'suivi-missions','Renvoyer le récapitulatif privé avec boutons de validation',s=>int(s,'jour','Jour concerné (facultatif)'));
 sub(g,'preuve','Valider ou refuser une mission',s=>int(powerOpt(yes(user(s),'reussie','Mission réussie ?',true)),'jour','Jour de la mission (facultatif)'));
 sub(g,'noter','Arbitrage exceptionnel : attribuer / retirer une réussite',s=>yes(user(s),'reussie','Réponse réussie ?',true));
 sub(g,'avantage','Attribuer ou retirer un avantage',s=>yes(powerOpt(user(s),true),'retirer','Retirer au lieu d’attribuer'));
 sub(g,'indice','Envoyer un indice personnalisé en MP',s=>text(user(s),'texte','Indice à communiquer',true,800));
 sub(g,'apercu','Voir le casting, les réponses, missions, votes et décisions nocturnes');
 sub(g,'retirer','Retirer un inscrit avant la distribution des rôles',s=>user(s));
 sub(g,'eliminer','Arbitrer une élimination ou réintégrer un joueur',s=>yes(user(s),'reintegrer','Réintégrer au lieu d’éliminer'));
 sub(g,'camp','Modifier le camp d’un joueur (arbitrage exceptionnel)',s=>campOpt(user(s)));
 sub(g,'ombre-acces','Ajouter ou retirer manuellement un membre dans la Chambre des Ombres',s=>yes(user(s),'autorise','Donner ou retirer l’accès ?',true));
 sub(g,'ombres-liste','Vérifier en privé les accès à la Chambre des Ombres');
 sub(g,'historique','Afficher les derniers arbitrages et événements');
 sub(g,'reparer','Recréer ce qui manque et resynchroniser les accès');
 sub(g,'reglement','Mettre à jour le règlement public sans recréer les salons');
 sub(g,'annonce','Remplacer une annonce d’inscriptions existante',s=>s.addChannelOption(o=>o.setName('salon').setDescription('Salon de l’annonce à remplacer').addChannelTypes(ChannelType.GuildText,ChannelType.GuildAnnouncement)));
 sub(g,'date','Modifier la date du jour (planning)',s=>text(s,'date','Date YYYY-MM-DD',true,10));
 sub(g,'co-maitre','Désigner ou retirer le co-maître de cérémonie',s=>yes(yes(user(s),'autorise','Donner ou retirer la délégation',true),'missions','Autoriser la validation des missions secrètes (facultatif)'));
 sub(g,'co-maitre-liste','Vérifier qui reçoit les rappels et ses permissions');

});
const commands=[cmd];
function handles(i){return i.isChatInputCommand?.()&&i.commandName==='manoir'||((i.isButton?.()||i.isUserSelectMenu?.()||i.isModalSubmit?.())&&i.customId?.startsWith('pacte:'));}
async function init(db,bot){pool=db;client=bot;guild=process.env.GUILD_ID;owner=process.env.OWNER_ID;fail(guild&&owner,'GUILD_ID et OWNER_ID requis pour Le Pacte des Ombres.');await pool.query('CREATE TABLE IF NOT EXISTS ldh_pacte_state(guild_id TEXT PRIMARY KEY,state JSONB NOT NULL)');await pool.query('CREATE TABLE IF NOT EXISTS ldh_pacte_archive(guild_id TEXT NOT NULL,season TEXT NOT NULL,state JSONB NOT NULL,PRIMARY KEY(guild_id,season))');if(timer)clearInterval(timer);timer=setInterval(()=>tick().catch(e=>console.error('Pacte rappels:',e.message)),30000);timer.unref?.();}
async function read(){return (await pool.query('SELECT state FROM ldh_pacte_state WHERE guild_id=$1',[guild])).rows[0]?.state;}
async function change(fn){const db=await pool.connect();try{await db.query('BEGIN');await db.query('SELECT pg_advisory_xact_lock(hashtext($1))',['ldh_pacte:'+guild]);let s=(await db.query('SELECT state FROM ldh_pacte_state WHERE guild_id=$1',[guild])).rows[0]?.state;const result=await fn(s,db);s=result?.state??s;if(s)await db.query('INSERT INTO ldh_pacte_state(guild_id,state) VALUES($1,$2::jsonb) ON CONFLICT(guild_id) DO UPDATE SET state=EXCLUDED.state',[guild,JSON.stringify(s)]);await db.query('COMMIT');return {...result,state:s};}catch(e){await db.query('ROLLBACK').catch(()=>{});throw e;}finally{db.release();}}
const res=(message,effects=[],state)=>({message,effects,state});
const btn=(id,label,style=ButtonStyle.Primary)=>new ButtonBuilder().setCustomId(id).setLabel(label).setStyle(style);
const row=(...components)=>new ActionRowBuilder().addComponents(...components);
const custom=(s,action)=>'pacte:'+s.season+':'+action+(['join','leave'].includes(action)?'':':'+s.day+':'+(action==='vote'?(current(s)?.vote?.round||1):0));
const choiceRow=(s,action,label)=>row(new UserSelectMenuBuilder().setCustomId(custom(s,action)).setPlaceholder(label).setMinValues(1).setMaxValues(1));
const embed=(title,desc)=>new EmbedBuilder().setColor(0x731B39).setTitle(title).setDescription(desc).setFooter({text:'Le Pacte des Ombres • Les Drôles d’Humains'});
function chunks(x,max=1800){const out=[];let rest=String(x);while(rest.length>max){let cut=rest.lastIndexOf('\n',max);if(cut<max/3)cut=max;out.push(rest.slice(0,cut));rest=rest.slice(cut).replace(/^\n/,'');}out.push(rest||'—');return out;}
async function dm(id,payload){const u=await client.users.fetch(id);return u.send(typeof payload==='string'?{content:payload,...no}:{...payload,...no});}
async function sendChannel(id,payload){const ch=await client.channels.fetch(id);fail(ch?.guildId===guild&&typeof ch.send==='function','Salon du manoir introuvable.');return ch.send(typeof payload==='string'?{content:payload,...no}:{...payload,...no});}
const channel=(s,key='annonces')=>s.config.channels?.[key];
const pub=(s,title,desc,key='annonces',components=[])=>({type:'public',id:channel(s,key),payload:{embeds:[embed(title,desc)],components}});
const msg=(id,payload)=>({type:'dm',id,payload});
const info=(s,id)=>{let p=s.players[id];return '🕯️ **Ton rôle confidentiel : '+CAMP[p.camp]+'**\n'+(!p.active?revenantNotice(s,id):p.camp==='ombre'?'Complices : '+ids(s).filter(u=>u!==id&&s.players[u].active&&s.players[u].camp==='ombre').map(tag).join(', ')+'\nTon accès à la Chambre des Ombres sera ouvert. /manoir nuit salon reste disponible comme relais privé.':'Identifie les Ombres. Tes votes et missions restent privés.')+'\n/manoir profil si les MP sont fermés.'+(s.gazetteConfig?.enabled?'\n\n'+RUMOR_NOTICE:'');};
function shadowBase(guildId){
 const view=PermissionFlagsBits.ViewChannel,send=PermissionFlagsBits.SendMessages,history=PermissionFlagsBits.ReadMessageHistory;
 return [{id:guildId,type:0,deny:[view]},{id:client.user.id,type:1,allow:[view,send,history]},{id:owner,type:1,allow:[view,send,history]}];
}
function shadowPerm(id){return {id,type:1,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory]};}
async function shadowsChannel(s){
 const ch=channel(s,'ombres')?await client.channels.fetch(channel(s,'ombres'),{force:true}):null;
 fail(ch?.guildId===guild&&ch.permissionOverwrites,'Chambre des Ombres indisponible : /manoir gestion reparer.');
 return ch;
}
async function shadowAccess(s,id,allow){
 fail(id!==owner&&id!==client.user.id,'Esty et le bot conservent leurs accès techniques.');
 const c=await shadowsChannel(s);
 if(allow){
  fail(C.canShadowAccess(s,id),'Seule une Ombre active dont le rôle est déjà validé peut être ajoutée.');
  const g=await client.guilds.fetch(guild);const member=await g.members.fetch(id);
  await c.permissionOverwrites.edit(member,{ViewChannel:true,SendMessages:true,ReadMessageHistory:true});
  s.shadowAccess=[...new Set([...(s.shadowAccess||[]),id])];
 }else{
  if(c.permissionOverwrites.cache.has(id))await c.permissionOverwrites.delete(id);
  s.shadowAccess=(s.shadowAccess||[]).filter(x=>x!==id);
 }
}
async function archiveShadow(s){
 if(!channel(s,'ombres'))return;
 let c;
 try{c=await client.channels.fetch(channel(s,'ombres'),{force:true});}catch(e){if(e.code===10003)return;throw e;}
 if(!c)return;
 fail(c.guildId===guild&&c.permissionOverwrites,'Chambre précédente introuvable.');
 await c.permissionOverwrites.set(shadowBase(guild));
 await c.setName('🌑・archives-ombres-'+s.season);
}
function nameKey(name){return String(name??'').normalize('NFKD').replace(/[\u0300-\u036f\uFE0E\uFE0F]/g,'').trim().toLowerCase().replace(/\s+/g,'-');}
function safeFind(collection,predicate){return collection?.find(x=>x!=null&&predicate(x));}
function channelById(collection,id,type){const c=id?collection?.get(id):null;return c?.type===type?c:null;}
async function setup(s){
 const g=await client.guilds.fetch(guild);
 // Some guild channels are not represented by this discord.js version. fetch() can return
 // null entries in its Collection: ignore them before dereferencing names / parent IDs.
 const channels=await g.channels.fetch();const roles=await g.roles.fetch();
 fail(channels&&roles,'Discord n’a pas retourné la liste des salons ou des rôles.');
 s.config.channels??={};s.config.gameRoles??={};
 async function gameRole(k,name,color){
  let r=(s.config.gameRoles[k]?roles.get(s.config.gameRoles[k]):null)||safeFind(roles,x=>nameKey(x.name)===nameKey(name)&&!x.managed);
  if(!r)r=await g.roles.create({name,color,permissions:[],mentionable:false,reason:'Pacte des Ombres : rôle temporaire'});
  fail(r?.editable,'Le rôle '+name+' doit être sous celui du bot.');
  // The two game-only roles should confer access only by channel overwrites.
  // Existing roles created in a partial V7.2 setup inherited @everyone permissions.
  if(r.permissions?.bitfield!=null&&r.permissions.bitfield!==0n&&typeof r.setPermissions==='function')await r.setPermissions([],'Pacte des Ombres : permissions limitées aux salons du jeu');
  s.config.gameRoles[k]=r.id;return r.id;
 }
 const guest=await gameRole('invite','🕯️ Invité du manoir',0x58425e),rev=await gameRole('revenant','👻 Revenant du manoir',0x8c949e);
 const catName='🕯️ LE PACTE DES OMBRES';
 let cat=channelById(channels,s.config.channels.category,ChannelType.GuildCategory)||safeFind(channels,x=>x.type===ChannelType.GuildCategory&&nameKey(x.name)===nameKey(catName));
 if(!cat)cat=await g.channels.create({name:catName,type:ChannelType.GuildCategory});
 fail(cat?.id,'La catégorie du manoir n’a pas pu être créée. Vérifie la permission Gérer les salons du bot.');
 s.config.channels.category=cat.id;
 const view=PermissionFlagsBits.ViewChannel,send=PermissionFlagsBits.SendMessages,readHistory=PermissionFlagsBits.ReadMessageHistory;
 const self=[{id:client.user.id,type:1,allow:[view,send,readHistory]},{id:owner,type:1,allow:[view,send,readHistory]}];
 const publicRead=[{id:g.id,type:0,allow:[view,readHistory],deny:[send]},...self];
 const privateRev=[{id:g.id,type:0,deny:[view]},{id:rev,type:0,allow:[view,send,readHistory]},...self];
 const privateActive=[{id:g.id,type:0,deny:[view]},{id:guest,type:0,allow:[view,send,readHistory]},...self];
 const activeRead=[{id:g.id,type:0,deny:[view]},{id:guest,type:0,allow:[view,readHistory],deny:[send]},...self];
 const list=[['reglement','📜・règlement',publicRead],['annonces','📢・annonces-du-manoir',publicRead],['salon','🤝・le-grand-salon',privateActive],['epreuves','🧩・les-épreuves',activeRead],['conseil','⚖️・le-conseil',privateActive],['gazette','📰・la-gazette-du-manoir',publicRead],['revenants','👻・le-monde-des-revenants',privateRev]];
 function existingText(k,name){const saved=channelById(channels,s.config.channels[k],ChannelType.GuildText);return (saved?.parentId===cat.id?saved:null)||safeFind(channels,x=>x.type===ChannelType.GuildText&&x.parentId===cat.id&&nameKey(x.name)===nameKey(name));}
 for(const [key,name,perms] of list){
  let c=existingText(key,name);
  try{
   if(!c)c=await g.channels.create({name,type:ChannelType.GuildText,parent:cat.id,permissionOverwrites:perms});
   else await c.permissionOverwrites.set(perms);
   fail(c?.id,'Discord n’a pas renvoyé le salon.');
  }catch(e){throw Error('Création ou permissions de '+name+' : '+e.message);}
  s.config.channels[key]=c.id;
 }
 const shadowName='🌑・la-chambre-des-ombres';
 let chamber=existingText('ombres',shadowName);
 const manual=chamber?[...chamber.permissionOverwrites.cache.values()].filter(x=>x?.type===1&&x.id!==owner&&x.id!==client.user.id&&x.allow?.has(view)&&C.canShadowAccess(s,x.id)).map(x=>x.id):(s.shadowAccess||[]).filter(id=>C.canShadowAccess(s,id));
 const shadowPermissions=[...shadowBase(g.id),...manual.map(shadowPerm)];
 if(!chamber)chamber=await g.channels.create({name:shadowName,type:ChannelType.GuildText,parent:cat.id,permissionOverwrites:shadowPermissions});
 else await chamber.permissionOverwrites.set(shadowPermissions);
 fail(chamber?.id,'La Chambre des Ombres n’a pas pu être créée.');
 s.shadowAccess=manual;s.config.channels.ombres=chamber.id;
 return {guest,rev};
}
async function memberRole(id,rid,add){const g=await client.guilds.fetch(guild);const m=await g.members.fetch(id);if(add&&!m.roles.cache.has(rid)){await m.roles.add(rid,'Pacte des Ombres');return true;}if(!add&&m.roles.cache.has(rid))await m.roles.remove(rid,'Pacte des Ombres');return false;}
async function syncPlayer(s,id){const p=s.players[id],r=s.config.gameRoles;if(!r||!p)return;if(channel(s,'ombres')&&!C.canShadowAccess(s,id)&&id!==owner&&id!==client.user.id)await shadowAccess(s,id,false);await memberRole(id,r.invite,s.status!=='termine'&&p.active);await memberRole(id,r.revenant,s.status!=='termine'&&!p.active);}
async function effects(s,es){const failed=[];for(const e of es||[]){try{if(e.type==='dm'){if(e.stormClue){const latest=await read();if(latest?.season!==s.season||!stormClue(latest,e.id))continue;}if(e.cohostMission&&!await allowCohostDM(s,e.id,true))continue;const payload=e.privateNames&&typeof e.payload==='string'?await formatPrivateNames(e.payload):e.payload;for(const piece of typeof payload==='string'?chunks(payload):[payload])await dm(e.id,piece);}else if(e.type==='public'){await sendChannel(e.id,e.payload);}else if(e.type==='update'){const c=await client.channels.fetch(e.id,{force:true});fail(c?.guildId===guild&&c.messages,'Salon introuvable.');const messages=await c.messages.fetch({limit:50});const prev=safeFind(messages,x=>x.author?.id===client.user.id&&x.embeds?.some(y=>y?.title===e.title));if(prev)await prev.edit({...e.payload,...no});else await sendChannel(e.id,e.payload);}else if(e.type==='sync')await syncPlayer(s,e.id);else if(e.type==='reward'){const added=await memberRole(e.id,e.role,true);if(added)await change(x=>{x.rewarded??=[];if(!x.rewarded.some(z=>z.id===e.id&&z.role===e.role))x.rewarded.push({id:e.id,role:e.role});return res('');});}else if(e.type==='remove'){await memberRole(e.id,e.role,false);await change(x=>{x.previous=(x.previous||[]).filter(z=>z.id!==e.id||z.role!==e.role);return res('');});}}catch(err){failed.push(e.type+' '+(e.id?tag(e.id):'')+' : '+String(err.message).slice(0,130));}}return failed;}
function casting(s,live=false){
 const assigned=live?Object.fromEntries(ids(s).map(id=>[id,s.players[id].camp])):s.draft;
 const sections=['ombre','gardien'].map(c=>{
  const players=Object.entries(assigned).filter(([id,camp])=>camp===c&&(!live||s.players[id]?.active)).map(([id])=>'• '+tag(id));
  return '**'+(c==='ombre'?'🌑 ':'🛡️ ')+CAMP[c]+' ('+players.length+')**\n'+(players.join('\n')||'Aucun');
 });
 if(live){const out=ids(s).filter(id=>!s.players[id].active).map(id=>'• '+tag(id)+' — '+(CAMP[s.players[id].camp]||'non attribué'));if(out.length)sections.push('**👻 Éliminés ('+out.length+')**\n'+out.join('\n'));}
 return sections.join('\n\n');
}
// Discord mobile may not resolve a mention even when the member exists.
// Resolve names explicitly only in private lists; never alter public messages or stored IDs.
function plainName(value){return String(value??'').replace(/[\r\n\u2028\u2029]/g,' ').replace(/[<>]/g,'').replace(/([\\`*_~|])/g,'\\$1').slice(0,120);}
async function formatPrivateNames(content){
 const pattern=/<@!?(\d{17,20})>/g,all=[...new Set([...content.matchAll(pattern)].map(x=>x[1]))];
 if(!all.length)return content;
 let g;try{g=await client.guilds.fetch(guild);}catch{}
 const names=new Map();
 // Small batches avoid hitting Discord's member endpoint too aggressively.
 for(let i=0;i<all.length;i+=5)await Promise.all(all.slice(i,i+5).map(async id=>{
  let member,user,absent=false;
  try{if(g)member=await g.members.fetch({user:id,force:true,cache:false});}catch(e){absent=Number(e.code)===10007;}
  if(member){
   const display=plainName(member.displayName||member.user?.globalName||member.user?.username);
   const username=plainName(member.user?.username);
   if(display){names.set(id,'**'+display+'**'+(username&&username!==display?' (@'+username+')':''));return;}
  }
  try{user=await client.users.fetch(id,{force:true,cache:false});}catch{}
  const display=plainName(user?.globalName||user?.username);
  names.set(id,(display?'**'+display+'**':'Compte non retrouvé')+' ⚠️ '+(absent?'absent du serveur':'présence non vérifiée')+' (ID : '+id+')');
 }));
 return content.replace(pattern,(_,id)=>names.get(id)||('Compte non retrouvé (ID : '+id+')'));
}
function privateListCommand(i){
 if(!i.isChatInputCommand?.())return false;
 const a=i.options.getSubcommand(),g=i.options.getSubcommandGroup(false)||'';
 return (!g&&['joueurs','statut'].includes(a))||(g==='casting'&&['preparer','voir','modifier','valider'].includes(a))||(g==='gestion'&&['apercu','ombres-liste','co-maitre','co-maitre-liste'].includes(a));
}
function summary(s,detail=false){const r=current(s),p=ids(s).map(id=>tag(id)+' — '+(CAMP[s.players[id].camp]||'non attribué')+' '+(s.players[id].active?'actif':'revenant')+' · '+(s.players[id].inventory.join(', ')||'aucun avantage')).join('\n');let info='Saison '+s.season+' · '+s.status+'\n'+ids(s).length+' inscrits, '+active(s).length+' actifs\nJour '+s.day+' · '+(s.date||'à fixer')+' · étape '+(C.DAY_STEPS[s.step]||'fin de journée')+(s.paused?' · PAUSE':'')+'\n'+p;if(detail){info+='\n\n**Casting proposé**\n'+casting(s);if(r){info+='\n\n**Épreuve** '+(r.challenge?.title||'—')+'\n'+Object.entries(r.answers).map(([a,b])=>tag(a)+': '+b).join('\n')+'\n\n**Missions**\n'+Object.entries(r.missions).map(([a,m])=>tag(a)+' : '+m.text+' ['+m.status+'] '+(m.proof||'')).join('\n')+'\n\n**Votes confidentiels**\n'+Object.entries(r.vote?.ballots||{}).map(([a,b])=>tag(a)+' → '+tag(b)).join('\n')+'\n\n**Pouvoirs du Conseil**\n'+(r.councilPowers?.double?'Vote double : '+tag(r.councilPowers.double)+'\n':'')+(r.councilPowers?.silenced?'Vote suspendu : '+tag(r.councilPowers.silenced)+'\n':'')+'\n**Choix nocturnes**\n'+Object.entries(r.night?.ballots||{}).map(([a,b])=>tag(a)+' → '+tag(b)).join('\n')+'\nRecrutement : '+(r.night?.offer?tag(r.night.offer)+' '+r.night.offerStatus:'—');}}return info;}
const rules="🏰 **Bienvenue au manoir…**\nUne mystérieuse invitation vous a conduits dans un manoir, où chaque invité semble dissimuler ses véritables intentions.\n\nParmi vous se cachent des individus ayant secrètement scellé un pacte. Leur objectif ? Manipuler, mentir et semer le doute pour prendre le contrôle du manoir.\n\nLes apparences sont trompeuses, les alliances fragiles et la confiance pourrait bien devenir votre plus grande faiblesse.\n\n**Saurez-vous reconnaître vos ennemis avant qu'il ne soit trop tard ?**\n\n🎭 **LES DEUX CAMPS**\n🌑 Les Ombres : elles connaissent leurs complices et doivent dissimuler leur véritable identité, manipuler les autres invités et éviter de se faire démasquer.\n🛡️ Les Gardiens : ils doivent enquêter, observer les comportements, former des alliances et identifier les Ombres qui se cachent parmi eux.\nChaque joueur recevra son rôle confidentiellement par message privé.\n\n🧩 **LES ÉPREUVES**\nChaque jour, une nouvelle épreuve vous sera proposée. Votre logique, votre mémoire, votre intuition et votre capacité à faire confiance aux autres seront mises à rude épreuve. Réussir une épreuve pourra vous permettre d'obtenir des avantages précieux pour la suite de l'aventure.\n\n🤫 **LES MISSIONS SECRÈTES**\nCertains joueurs recevront quotidiennement une mission confidentielle à accomplir. Ces missions pourront vous demander d'interagir avec les autres membres du serveur, de relever des défis ou de faire preuve de discrétion.\nUne mission attribuée ne pourra pas être échangée. Les modalités de validation seront précisées dans le message privé accompagnant votre mission.\nAttention… Un comportement inhabituel ne signifie pas forcément qu'un joueur appartient aux Ombres.\n\n⚖️ **LE CONSEIL DES SOUPÇONS**\nChaque soir, les joueurs pourront débattre, partager leurs soupçons et défendre leur innocence.\nUn vote anonyme vis-à-vis des autres joueurs permettra de désigner le joueur à bannir du manoir. En cas d'égalité, un second tour sera organisé. Si l'égalité persiste, aucun joueur ne sera banni.\nIl n'est pas obligatoire de voter et vous pouvez modifier votre choix jusqu'à la clôture du scrutin. Vous ne pouvez pas voter contre vous-même.\nLorsqu'un joueur sera éliminé, son véritable camp sera révélé.\n\n🌙 **LES NUITS DU MANOIR**\nUne nuit sur deux, les Ombres pourront agir secrètement. Au réveil, les invités découvriront les conséquences des événements survenus pendant la nuit.\nMais prenez garde : toutes les nuits ne se ressemblent pas. Des événements inattendus pourraient bouleverser vos certitudes.\n\n🔮 **LES POUVOIRS ET AVANTAGES**\nAu cours de votre aventure, vous pourrez obtenir différents pouvoirs, protections et indices. Certains vous permettront d'échapper à une élimination ou d'obtenir des informations précieuses.\nÀ vous de les utiliser intelligemment.\n\n🏆 **LES CONDITIONS DE VICTOIRE**\nLes Gardiens remportent l'aventure lorsqu'ils ont éliminé toutes les Ombres.\nLes Ombres remportent l'aventure lorsqu'elles deviennent aussi nombreuses ou plus nombreuses que les Gardiens encore en jeu.\nLe camp vainqueur remportera un rôle exclusif sur le serveur, conservé jusqu'à la prochaine saison.\n\n⚠️ **LES RÈGLES À RESPECTER**\nLes mensonges, les alliances, les manipulations et les trahisons font partie du jeu.\n• Les attaques personnelles et le harcèlement sont interdits.\n• Les conflits de la vie réelle doivent rester en dehors de l'animation.\n• Les informations confidentielles ne doivent pas être divulguées hors du cadre prévu.\n• Aucune mission ne justifie de mettre un membre mal à l'aise ou de provoquer une véritable sanction de modération.\n• Le respect des autres participants reste primordial. Le principal objectif est de s'amuser ensemble.\n\n🕯️ **Les portes du manoir s'apprêtent à s'ouvrir…**\n*Faites confiance à votre instinct, mais surtout, ne faites confiance à personne.*";
function announcement(s){return {embeds:[embed('🕯️ LE PACTE DES OMBRES — Inscriptions ouvertes','Une invitation a été déposée devant les portes du manoir…\n\nParmi vous, des Ombres dissimulent leurs intentions. Les Gardiens devront les démasquer avant que le pacte ne prenne le contrôle.\n\n🔪 Alliances, mensonges, missions secrètes, épreuves et votes anonymes.\n🏆 Un rôle exclusif sur le serveur attend le camp vainqueur.\n\nInscriptions libres, staff compris. Aucun maximum fixé ; départ à partir de '+s.config.minimum+' joueurs.\n\nEn rejoignant, tu acceptes le règlement du manoir. Clique pour t’inscrire !')],components:[row(btn(custom(s,'join'),'Je rejoins le manoir'),btn(custom(s,'leave'),'Me désinscrire',ButtonStyle.Secondary))]};}
function revenantNotice(s,id){return '👻 **Un secret t’attend…**\nTu as quitté la partie active, mais ton histoire au manoir n’est pas terminée. Tu rejoins les Revenants. Tu peux participer aux activités réservées à ce groupe et gagner le rôle final si ton camp remporte la partie. Tu ne peux plus voter ni transmettre de secrets aux joueurs actifs. Garde cette seconde partie de l’aventure confidentielle. Rendez-vous dans <#'+channel(s,'revenants')+'>.';}
function eliminatedEffects(s,id){return [{type:'sync',id},msg(id,revenantNotice(s,id))];}
function missionInstructions(m){return '🤫 **Ta mission secrète obligatoire**\n'+m.text+'\n\n⏳ Tu peux réaliser ta mission jusqu’à 22h00 (heure de Paris) aujourd’hui.\n📸 Envoie personnellement ta preuve en message privé à Esty ('+tag(owner)+') avant la fin du délai. À 20h00, tu recevras un rappel si ta mission reste à valider. Ne la publie pas dans les salons et ne dévoile pas ta mission. Aucune pression ni sanction réelle.';}
const powerHelp={
 bouclier:'Protège d’une attaque nocturne et se consomme automatiquement.',
 indice:'Contacte Esty : elle t’enverra un indice confidentiel.',
 relique:'Échange cette relique avec /manoir jouer relique.',
 vision:'Pendant une nuit d’élimination : /manoir jouer vision membre:@Gardien. Deux visions maximum par nuit pour toutes les Ombres.',
 lame:'Pendant une nuit d’élimination : /manoir jouer lame membre:@Gardien. Une Lame maximum par nuit pour toutes les Ombres. Le pouvoir est consommé même si la cible n’a pas de bouclier.',
 neant:'Pendant une nuit d’élimination : /manoir jouer neant membre:@Gardien. Détruit tous les avantages encore dans son inventaire, sans le prévenir. Ne retire pas les indices déjà reçus ni les pouvoirs déjà activés. Une Malédiction maximum par nuit pour toutes les Ombres. Consommée même si l’inventaire est vide.',
 oeil:'Après un Conseil clôturé : /manoir jouer oeil. Tu découvriras seulement tes propres votes reçus, sans les votants.',
 pacte:'Après une égalité du vote nocturne : /manoir jouer pacte membre:@cible. Le jeton est utilisé à la clôture seulement si le départage est nécessaire et encore valide.',
 cadeau:'Possède un bouclier, puis /manoir jouer cadeau membre:@joueur. Tu perds ce bouclier et le don devient effectif immédiatement. Un jeton par transfert.',
 'double-vote':'Pendant le Conseil : /manoir jouer double-vote. Ton bulletin comptera deux fois pour ce Conseil, second tour compris. Un vote double maximum par Conseil.',
 'silence-vote':'Pendant le Conseil : /manoir jouer silence-vote membre:@joueur. Son bulletin est annulé et il ne peut plus voter à ce Conseil, second tour compris. Un joueur suspendu maximum par Conseil.'
};
const powerLabel=p=>C.POWER_NAMES[p]||p;
function rewardText(r){
 if(!r)return 'Aucun avantage.';
 return powerLabel(r.primary)+'\n'+powerHelp[r.primary]+(r.primary==='cadeau'&&r.items.includes('bouclier')?'\nUn bouclier à offrir a aussi été ajouté à ton inventaire.':'')+(r.bonus?'\n\n🎲 **Bonus de mission :** '+powerLabel(r.bonus)+'\n'+powerHelp[r.bonus]:'');
}
function inventoryText(p){
 const counts=Object.fromEntries([...new Set(p.inventory)].map(x=>[x,p.inventory.filter(y=>y===x).length]));
 return Object.entries(counts).map(([x,n])=>'**'+powerLabel(x)+' ×'+n+'** — '+(powerHelp[x]||'')).join('\n')||'Aucun pouvoir actuellement.';
}
const reviewId=(s,action,day,id)=>'pacte:'+s.season+':'+action+':'+day+':'+id;
function missionReviewEffects(s,r,recipients=[owner,...(s.cohost?.missions&&isCohost(s,s.cohost.id)?[s.cohost.id]:[])]){
 const entries=Object.entries(r.missions),out=[];
 for(let n=0;n<entries.length;n+=5){
  const piece=entries.slice(n,n+5),body=piece.map(([id,m],j)=>'**Mission '+(n+j+1)+' · '+tag(id)+'**\n'+m.text+'\nÉtat : '+m.status).join('\n\n');
  for(const recipient of recipients){
   const note=recipient===owner?'Les joueurs t’enverront leur preuve directement en MP avant 22h00 (Paris). Rappel à 20h00. Valide ou refuse après examen : tu peux traiter après 22h une preuve reçue à temps. Le bot ne peut pas lire tes échanges privés.':'Les preuves sont envoyées uniquement en MP à Esty avant 22h00. Demande-lui la preuve et sa date de réception avant validation. Tu ne peux pas traiter ta propre mission ni attribuer un avantage personnalisé.';
   const effect=msg(recipient,{embeds:[embed('🔒 Missions du jour '+r.day+' · confidentiel',body+'\n\n'+note)],components:piece.map(([id],j)=>row(btn(reviewId(s,'mission-ok',r.day,id),'Valider '+(n+j+1),ButtonStyle.Success),btn(reviewId(s,'mission-no',r.day,id),'Refuser '+(n+j+1),ButtonStyle.Danger)))});
   if(recipient!==owner)effect.cohostMission=true;
   out.push(effect);
  }
 }
 return out;
}
function missionDecision(s,i,target,day,success,power){
 game(s);fail(canReviewMissions(s,i.user.id),'Validation réservée à Esty.');
 if(i.user.id!==owner){fail(target!==i.user.id,'Impossible de valider ou refuser ta propre mission.');fail(!power,'Les avantages personnalisés sont réservés à Esty. Laisse le tirage automatique.');}
 const m=C.validateMission(s,target,success,power||null,day);
 decision(s,i,'mission_validee',{joueur:target,jour:day,statut:m.status,recompense:m.reward||null});
 const base='Mission '+m.status+' · '+tag(target)+' (jour '+day+').';
 const details=success?'\n'+m.reward.items.map(powerLabel).join(' · '):'';
 return res(base+(i.user.id===owner?details:''),[msg(target,success?'✅ Mission validée ! Ton avantage :\n'+rewardText(m.reward):'❌ Mission non validée. Aucun avantage.'),...(i.user.id!==owner?[msg(owner,'🔒 '+base+details)]:[])]);
}
function dateValid(d){return /^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d+'T12:00Z').toISOString().slice(0,10)===d;}
function game(s){fail(s?.status==='jeu'&&!s.paused,'Le jeu n’est pas actif.');}
function player(s,id){fail(s.players[id],'Tu ne participes pas à cette saison.');return s.players[id];}
function answer(s,id,value,tour){
 game(s);fail(player(s,id).active&&current(s).challenge&&s.step===2,'Épreuve fermée ou joueur éliminé.');
 const r=current(s),c=r.challenge;
 if(['ally','sacrifice'].includes(c.type)){
  fail(active(s).includes(value)&&value!==id,'Choisis un autre joueur actif.');
  if(!c.rounds){r.answers[id]=value;return;}
  const slots=Array.isArray(r.answers[id])?r.answers[id]:Array(c.rounds).fill(null);
  const slot=tour!=null?tour-1:slots.indexOf(null)>=0?slots.indexOf(null):0;
  fail(slot>=0&&slot<slots.length,'Sceau invalide.');slots[slot]=value;r.answers[id]=slots;return;
 }
 if(c.type==='memory'){fail(r.memorySeen?.[id]&&Date.now()-r.memorySeen[id]>=25000,'Observe d’abord les objets et attends 25 secondes.');}
 // Legacy day started in an earlier version (the bank was a single question).
 if(!c.questions){if(c.type==='trust')fail(['collectif','individuel'].includes(String(value).toLowerCase().trim()),'Réponds COLLECTIF ou INDIVIDUEL.');r.answers[id]=String(value);return;}
 r.answers[id]=parseAnswers(c,value);
}
function legacyEvaluate(c,answers,eligible){
 const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,'');
 const a=Object.entries(answers).filter(([id])=>eligible.includes(id));let win=[];
 if(c.type==='trust'){const collect=a.filter(([,v])=>norm(v)==='collectif');win=(collect.length>=Math.ceil(eligible.length/2)?collect:a.filter(([,v])=>norm(v)==='individuel')).map(([id])=>id);}
 else if(c.type==='ally')win=a.filter(([id,v])=>id!==v&&eligible.includes(v)&&answers[v]===id).map(([id])=>id);
 else if(c.type==='sacrifice')win=a.filter(([id,v])=>id!==v&&eligible.includes(v)).map(([,v])=>v);
 else if(c.type!=='manual')win=a.filter(([,v])=>[c.answer,...(c.alternatives||[])].map(norm).includes(norm(v))).map(([id])=>id);
 return Object.fromEntries(eligible.map(id=>[id,{score:win.includes(id)?1:0,total:1,success:win.includes(id)}]));
}
function pendingWinner(s){return C.win(s);}
const stormRound=s=>s?.rounds?.find(r=>r.storm);
function stormClue(s,id){
 const st=stormRound(s)?.storm;
 return st&&s.players[id]?.active&&s.players[id].camp==='gardien'&&st.recipients.includes(id)?st.clue:null;
}
const stormClueText=clue=>'🔍 **Le murmure de la Tempête — indice réservé aux Gardiens**\n'+clue+'\n\nTous les Gardiens actifs au moment de la tempête ont reçu exactement le même indice. Gardez-le confidentiel.';
function stormNightDue(s,d=new Date()){
 if(!s||s.status!=='jeu'||s.paused||s.step!==5||pendingWinner(s))return false;
 const r=current(s),p=paris(d);
 return !!r?.storm&&!r.night&&!C.holiday(s.date)&&!r.events?.includes('blanche')&&p.date===s.date&&p.time>=(s.config.times?.[5]||C.TIMES[5]);
}
function nightOpenEffects(s,mode){
 const r=current(s),intro=r?.storm?'🌪️ Les Ombres réclament vengeance après la Tempête du Néant. Le Conseil exceptionnel est ouvert.\n':'';
 return shadows(s).map(id=>msg(id,'🌑 **Conseil secret des Ombres**\n'+intro+'Action : '+mode+'\nGardiens actifs : '+guardians(s).map(tag).join(', ')+'\n/manoir nuit choisir cible:@joueur ; /manoir nuit salon message:… pour échanger en privé.'));
}
async function autoStormNight(d=new Date()){
 const result=await change(s=>{
  if(!stormNightDue(s,d))return res('');
  C.openNight(s,'elimination');record(s,'tempete_conseil_auto',owner,{jour:s.day});
  return res('ouvert',[...nightOpenEffects(s,'elimination'),msg(owner,'🌪️ Le Conseil exceptionnel des Ombres est ouvert automatiquement. Laisse les Ombres voter, puis utilise /manoir nuit cloturer à l’heure de ton choix.')]);
 });
 if(!result.message)return false;
 const errors=await effects(result.state,result.effects);
 if(errors.length){try{await dm(owner,'⚠️ Conseil de la tempête ouvert, mais certaines notifications ont échoué :\n'+errors.join('\n'));}catch(e){console.error('Pacte tempête :',e.message);}}
 return true;
}
function publicElimination(s,id,camp,arbitrage=false){return pub(s,'⚖️ Le verdict',tag(id)+' quitte le manoir. Son camp était : **'+CAMP[camp]+'**.'+(arbitrage?'\nDécision arbitrée.':''));}
const gazetteEditorials=[
 'Une invitation, des visages familiers et des intentions inconnues. Le manoir accueille ses invités : à qui accorder sa confiance ?',
 'Les couloirs se réveillent. Même les portes les mieux fermées ne protègent pas des soupçons.',
 'La lumière du matin chasse les ombres, mais pas les questions. Chaque certitude mérite d’être interrogée.',
 'Au détour des couloirs, les alliances semblent aussi fragiles que la cire des chandelles.',
 'Les portraits observent en silence. Le prochain chapitre de l’histoire dépendra des choix des invités.',
 'Les jeux se poursuivent, et le manoir ne manque jamais de mystères. La confiance reste un précieux pari.',
 'Sous les voûtes du manoir, chaque décision compte. La vérité n’attend que d’être découverte.',
 'Une nouvelle page s’écrit. Le manoir a encore des secrets, et la prudence est de mise.',
 'Les chandelles vacillent. Les invités devront se fier à leur jugement plutôt qu’aux apparences.',
 'Le manoir a traversé bien des nuits. La prochaine décision pourrait changer le cours de son histoire.'
];
const rumorThemes=[
 {pattern:/\b(alliance|alliances|allies?|equipe|pacte|confiance)\b/iu, texts:['Et si le salut des invités dépendait d’une alliance que personne n’ose encore annoncer ?','Les amitiés d’un soir survivront-elles au prochain Conseil ?','Une alliance conclue au coin du feu pourrait bien se fissurer au réveil.']},
 {pattern:/\b(suspect[s]?|soupcons?|doutes?|menteurs?|mensonges?|innocent[s]?)\b/iu, texts:['Les soupçons pourraient changer de direction… Les apparences seraient-elles trompeuses ?','Et si les accusations les plus évidentes étaient aussi les plus trompeuses ?','Le manoir rappelle à ses invités qu’un beau discours n’est pas une preuve d’innocence.']},
 {pattern:/\b(votes?|voter|conseil|bannir|bannissement)\b/iu, texts:['Le prochain Conseil pourrait réserver une surprise. Les certitudes d’aujourd’hui ne sont pas forcément celles de demain.','La balance du Conseil pourrait pencher là où personne ne l’attend.','Les voix pourraient se disperser au prochain scrutin. Une conviction suffit-elle à faire basculer le verdict ?']},
 {pattern:/\b(epreuves?|enigmes?|defis?|jeux|score[s]?)\b/iu, texts:['Une épreuve pourrait rebattre les cartes du manoir… La victoire du jour ne garantit pas celle de la saison.','Le prochain défi pourrait révéler un talent jusque-là insoupçonné.','Les énigmes du manoir pourraient être plus décisives que les grands discours.']},
 {pattern:/\b(bouclier[s]?|protection[s]?|proteger|pouvoir[s]?)\b/iu, texts:['Une protection pourrait bouleverser les plans les mieux préparés. Mais qui saurait l’utiliser au bon moment ?','Le plus précieux trésor du manoir est peut-être un bouclier dont personne ne parle.','Même une parfaite stratégie pourrait se heurter à une protection inattendue.']}
];
const RUMOR_NOTICE='📰 **La Gazette du Manoir** — Les échanges liés au jeu dans ce Grand Salon pourront servir à proposer des rumeurs fictives. Le bot repère uniquement des thèmes généraux ; aucune citation, aucun nom, aucun MP ni aucun salon secret n’est utilisé. Les propositions sont relues avant publication dans la Gazette publique. Ne partagez pas d’informations personnelles ou confidentielles ici.';
function gazetteEdition(s,previous){
 const r=current(s),date=r.date.split('-').reverse().join('/');
 const parts=['**'+active(s).length+' invités encore en jeu**',gazetteEditorials[s.day===1?0:1+(s.day-2)%(gazetteEditorials.length-1)]];
 if(previous){
  const c=previous.publicCouncil;
  parts.push('⚖️ **Le Conseil précédent**\n'+(c?.type==='elimination'?tag(c.id)+' a quitté le manoir. Son camp était **'+CAMP[c.camp]+'**.'+(c.arbitrated?' Décision arbitrée.':''):c?.type==='treve'?'Une trêve a suspendu le bannissement.':c?.type==='aucun'?'Personne n’a été banni.':'Retrouvez le verdict précédent dans les annonces du manoir.'));
  const n=previous.night;
  parts.push('🌑 **La nuit précédente**\n'+(n?.outcome?.type==='elimination'?tag(n.outcome.target)+' a disparu. Son camp était **'+CAMP[n.outcome.camp]+'**.':n?.recruited?'Un pacte secret a changé l’équilibre du manoir.':'Aucun invité n’a disparu cette nuit.'));
  if(Array.isArray(previous.winners))parts.push('🧩 **La dernière épreuve**\n'+previous.winners.length+' joueur(s) ont réussi l’épreuve et remporté un avantage.');
 }else parts.push('🏰 **Le premier chapitre**\nLes rôles secrets ont été distribués. Les premières épreuves et les premiers soupçons attendent les invités.');
 if(C.holiday(r.date))parts.push('🎆 **Nuit blanche**\nUne trêve exceptionnelle protège tous les invités : pas de bannissement ni de disparition nocturne.');
 parts.push('*La rédaction vous donne rendez-vous au prochain réveil.*');
 return {title:'📰 La Gazette du Manoir — Jour '+r.day+' · '+date,desc:parts.join('\n\n')};
}
function gazetteEffect(s,r){
 const e=r.gazette;
 return {type:'update',id:channel(s,'gazette'),title:e.title,payload:{embeds:[embed(e.title,e.desc)]}};
}
function rumorSuggestions(messages,s,since,until){
 // Only fixed fictional templates leave this function; no message text, author, or counts.
 return rumorThemes.filter(theme=>{
  const authors=new Set();
  for(const m of messages){
   if(m?.author?.bot||!s.players[m?.author?.id]||!Number.isFinite(m.createdTimestamp)||m.createdTimestamp<since||m.createdTimestamp>until||typeof m.content!=='string')continue;
   if(theme.pattern.test(m.content.normalize('NFD').replace(/\p{M}/gu,'')))authors.add(m.author.id);
  }
  return authors.size>=2;
 }).slice(0,3).map(theme=>({text:theme.texts[((s.day||1)-1)%theme.texts.length],status:'pending'}));
}
function rumorReview(s,r){
 const pending=(r.gazetteRumors||[]).map((x,n)=>({...x,n})).filter(x=>x.status==='pending');
 if(!pending.length)return [];
 return [msg(owner,{embeds:[embed('🔒 Gazette — propositions du jour '+r.day,'Thèmes anonymisés du Grand Salon, réécrits en rumeurs de fiction. Aucune d’elles n’est un indice officiel.\n\n'+pending.map(x=>'**'+(x.n+1)+'.** '+x.text).join('\n\n')+'\n\nValide celles que tu souhaites publier. Les autres resteront confidentielles.')],components:pending.map(x=>row(btn(reviewId(s,'rumor-ok',r.day,x.n), 'Publier '+(x.n+1),ButtonStyle.Success),btn(reviewId(s,'rumor-no',r.day,x.n),'Refuser '+(x.n+1),ButtonStyle.Danger)))} )];
}
async function prepareRumors(s,r){
 if(!s.gazetteConfig?.enabled)return [];
 if(r.gazetteRumors?.length)return rumorReview(s,r);
 const ch=await client.channels.fetch(channel(s,'salon'));
 fail(ch?.guildId===guild&&ch.messages,'Grand Salon introuvable.');
 const messages=await ch.messages.fetch({limit:100,cache:false});
 const prev=s.rounds.at(-2);
 const since=Math.max(s.gazetteConfig.since||Date.now(),prev?.wokeAt||0);
 const now=Date.now();
 r.gazetteRumors=rumorSuggestions([...messages.values()],s,since,now);
 return rumorReview(s,r);
}
function rumorPost(s,value){
 return pub(s,'👀 Rumeur du manoir',value,'gazette');
}
function reqOwner(i){fail(i.user.id===owner,'Commande de gestion réservée à la production.');}
function isCohost(s,id){return !!id&&id!==owner&&s?.cohost?.id===id&&s.status!=='termine';}
function canReviewMissions(s,id){return id===owner||(isCohost(s,id)&&s.cohost.missions===true);}
const delegateSteps=new Set(['jour/reveil','jour/epreuve','jour/resultats','jour/conseil','jour/verdict','jour/nuit','nuit/cloturer']);
const delegateMissions=new Set(['gestion/preuve','gestion/suivi-missions']);
async function memberPresent(id){
 const g=await client.guilds.fetch(guild);
 const m=await g.members.fetch({user:id,force:true,cache:false});
 return !!m&&!m.user?.bot;
}
async function allowCohostDM(s,id,missions=false){
 // Recheck the live delegation just before confidential delivery.
 const latest=await read();
 return latest?.season===s.season&&isCohost(latest,id)&&(!missions||latest.cohost.missions===true)&&await memberPresent(id);
}

const op={};
function decision(s,i,name,details={}){record(s,name,i.user.id,details);}
async function run(i,s,db){
 const id=i.user.id,o=i.options,g=o.getSubcommandGroup(false)||'',a=o.getSubcommand(),key=g?g+'/'+a:a;
 const uid=n=>o.getUser(n||'membre')?.id, str=n=>o.getString(n), bl=n=>o.getBoolean(n), num=n=>o.getInteger(n), rid=n=>o.getRole(n||'role')?.id;
 const ordinary=['inscrire','retirer','profil','joueurs','jouer/voter','jouer/repondre','jouer/allie','jouer/mission','jouer/relique','jouer/pouvoirs','jouer/vision','jouer/lame','jouer/neant','jouer/oeil','jouer/pacte','jouer/cadeau','jouer/double-vote','jouer/silence-vote','nuit/choisir','nuit/salon','nuit/recrutement'];
 if(!ordinary.includes(key)&&id!==owner){
  const phase=isCohost(s,id)&&delegateSteps.has(key),mission=canReviewMissions(s,id)&&delegateMissions.has(key);
  fail(i.guildId===guild&&(phase||mission),'Commande de gestion réservée à la production.');
  if(phase){
   fail(!((['jour/verdict','nuit/cloturer'].includes(key)&&uid('arbitrage'))||(key==='jour/epreuve'&&num('numero')!=null)||(key==='jour/nuit'&&str('action')!=null)),'Option réservée à Esty : utilise la commande sans option.');
   decision(s,i,'phase_deleguee',{commande:key});
  }
 }

 if(key==='creer'){
  if(s?.status==='termine'){await db.query('INSERT INTO ldh_pacte_archive(guild_id,season,state) VALUES($1,$2,$3::jsonb) ON CONFLICT(guild_id,season) DO NOTHING',[guild,s.season,JSON.stringify(s)]);const previous=s.rewarded||[];await archiveShadow(s);const cfg=structuredClone(s.config);delete cfg.channels.ombres;s=C.fresh(cfg,previous);}
  else s??=C.fresh();
  fail(s.status==='configuration','Une saison est déjà ouverte. /manoir gestion reparer si besoin.');
  await setup(s);return res('✅ Salons et rôles temporaires prêts. /manoir inscriptions pour publier l’annonce.',[{type:'update',id:channel(s,'reglement'),title:'📜 Règles du manoir',payload:{embeds:[embed('📜 Règles du manoir',rules)]}}],s);
 }
 fail(s,'Lance /manoir creer d’abord.');
 if(key==='inscriptions'){
  fail(['configuration','inscriptions'].includes(s.status),'Casting déjà fermé.');
  fail(channel(s),'Crée les salons d’abord.');
  s.status='inscriptions';const chosen=o.getChannel('salon')?.id||channel(s);const es=[{type:'public',id:chosen,payload:announcement(s)}];
  // Retire uniquement les titres que le bot avait réellement ajoutés.
  for(const z of s.previous||[])es.push({type:'remove',id:z.id,role:z.role});
  return res('✅ Annonce prête, inscriptions ouvertes. Les membres cliquent sur le bouton. Aucune clôture automatique.',es);
 }
 if(key==='inscrire'){C.signup(s,id,i.user.bot);return res('✅ Bienvenue au manoir ! Tu es inscrit(e).',[{type:'sync',id},msg(id,'🕯️ Inscription confirmée au Pacte des Ombres. Ton rôle te sera communiqué au lancement.'+(s.gazetteConfig?.enabled?'\n\n'+RUMOR_NOTICE:''))]);}
 if(key==='retirer'){C.withdraw(s,id);return res('Tu es désinscrit(e).',s.config.gameRoles?.invite?[{type:'remove',id,role:s.config.gameRoles.invite}]:[]);}
 if(key==='tempete'){
  game(s);
  fail(id===owner&&bl('confirmer')===true,'Seule Esty peut confirmer la Tempête du Néant.');
  fail(!pendingWinner(s),'Un camp a gagné : organise la finale.');
  const clue=str('indice')?.trim(),r=current(s);
  fail(clue&&clue.length<=800,'Fournis un indice véridique non vide (800 caractères maximum).');
  fail(!stormRound(s),'La Tempête du Néant a déjà été déclenchée cette saison.');
  fail([1,2].includes(s.step),'Déclenche la tempête après le réveil et avant la publication des résultats, même si l’épreuve est ouverte.');
  fail(!C.holiday(s.date)&&!r.events?.includes('blanche'),'Impossible pendant une trêve.');
  fail(channel(s,'annonces'),'Salon des annonces introuvable.');
  const recipients=[...guardians(s)],removed={};
  fail(recipients.length&&shadows(s).length,'Il faut des Gardiens et des Ombres actifs.');
  for(const uid of active(s))removed[uid]=s.players[uid].inventory.splice(0);
  r.events??=[];r.events.push('tempete');
  r.storm={clue,recipients,removed,at:new Date().toISOString()};
  const total=Object.values(removed).reduce((a,v)=>a+v.length,0);
  decision(s,i,'tempete',{jour:s.day,actifs:active(s).length,avantagesRetires:total});
  const announcement='Le Manoir tremble. Une tempête surnaturelle vient de s’abattre sur ses murs, dévorant tous les trésors que vous aviez accumulés.\n\n🛡️ Vos protections ont disparu.\n🔮 Vos pouvoirs inutilisés se sont dissipés.\n\nGardien ou Ombre, aucun invité actif n’a été épargné. Vos camps n’ont pas changé et les indices dont vous vous souvenez restent acquis. Les prochaines épreuves vous permettront de reconstruire votre puissance.\n\nMais les Ombres ne comptent pas subir cet affront sans réagir. Furieuses d’avoir été dépouillées, elles réclament un Conseil secret exceptionnel ce soir, même si la nuit devait normalement être paisible.\n\n🕯️ Les cartes du destin viennent d’être rebattues. À présent, chaque choix compte…';
  return res('🌪️ Tempête déclenchée. '+total+' avantage(s) retirés aux joueurs actifs. '+recipients.length+' Gardiens recevront ton indice en MP. Le Conseil secret s’ouvrira ce soir à '+(s.config.times?.[5]||C.TIMES[5])+' (Paris) si le verdict est terminé ; sinon après sa clôture. Tu clôtureras la nuit manuellement.',[
   pub(s,'🌪️ LA TEMPÊTE DU NÉANT',announcement),
   ...recipients.map(uid=>({...msg(uid,stormClueText(clue)),stormClue:true}))
  ]);
 }
 if(key==='joueurs')return res('**'+ids(s).length+' inscrits**\n'+ids(s).map(x=>(s.players[x].active?'🕯️ ':'❌ ')+tag(x)).join('\n'));
 if(key==='profil'){const p=player(s,id);return res('**Ton profil**\n'+(p.camp?info(s,id):'Rôle non distribué.')+'\nStatut : '+(p.active?'actif':'Revenant')+'\nAvantages : '+(p.inventory.map(powerLabel).join(', ')||'aucun')+'\nMission : '+(current(s)?.missions[id]?missionInstructions(current(s).missions[id]):'aucune aujourd’hui')+'\n'+(current(s)?.challenge&&s.step===2?'Épreuve : '+current(s).challenge.prompt:'')+(current(s)?.night?.offer===id&&current(s).night.offerStatus==='pending'?'\n🌑 Invitation à rejoindre les Ombres : /manoir nuit recrutement accepter:Oui ou Non.':''));}
 if(key==='statut'||key==='gestion/apercu')return res(summary(s,key==='gestion/apercu'));
 if(key==='gazette/article'){const title=str('titre')?.trim(),body=str('texte')?.trim();fail(title&&body,'Écris un titre et un article non vides.');return res('Article destiné à la Gazette publique.',[pub(s,'📰 '+title,body,'gazette')]);}
 if(key==='gazette/rumeur'){const body=str('texte')?.trim();fail(body,'Écris une rumeur non vide.');return res('Rumeur destinée à la Gazette publique.',[rumorPost(s,body)]);}
 if(key==='gazette/republier'){const r=s.rounds.find(x=>x.day===(num('jour')??s.day));fail(r?.gazette,'Cette édition n’a pas encore été créée au réveil.');return res('Édition de la Gazette demandée.',[gazetteEffect(s,r)]);}
 if(key==='gazette/activer-rumeurs'){
  fail(['inscriptions','casting','jeu'].includes(s.status),'Ouvre d’abord les inscriptions.');
  fail(!s.gazetteConfig?.enabled,'Les suggestions sont déjà activées.');
  await sendChannel(channel(s,'salon'),RUMOR_NOTICE);
  s.gazetteConfig={enabled:true,since:Date.now()};
  return res('Suggestions activées. Le Grand Salon a été informé. Vérifie que Message Content Intent est activé dans le portail Discord. Tu recevras des propositions en MP au réveil, uniquement si un thème revient.');
 }
 if(key==='gazette/desactiver-rumeurs'){
  s.gazetteConfig={enabled:false};
  for(const r of s.rounds)for(const x of r.gazetteRumors||[])if(x.status==='pending')x.status='refused';
  return res('Lecture du Grand Salon désactivée. Les propositions non validées sont annulées.');
 }
 if(key==='gazette/suggestions'){
  game(s);fail(s.gazetteConfig?.enabled,'Active d’abord les suggestions de la Gazette.');
  const es=await prepareRumors(s,current(s));
  return res(es.length?'Propositions confidentielles envoyées en MP.':'Aucune nouvelle proposition : pas assez de thèmes récurrents, propositions déjà traitées, ou contenu indisponible (vérifie Message Content Intent dans le portail Discord).',es);
 }
 if(key==='gestion/co-maitre'){
  fail(['configuration','inscriptions','casting','jeu'].includes(s.status),'Aucune saison en cours.');
  const target=uid(),allow=bl('autorise')===true;
  fail(target&&target!==owner,'Esty conserve automatiquement tous les droits.');
  if(!allow){
   fail(s.cohost?.id===target,'Ce membre n’est pas le co-maître désigné.');
   delete s.cohost;decision(s,i,'co_maitre_retiré',{membre:target});
   return res('Délégation retirée : '+tag(target)+'. Aucun nouveau rappel ni commande déléguée.',[msg(target,'Ton accès de co-maître du manoir a été retiré par Esty.')]);
  }
  fail(!o.getUser('membre')?.bot&&await memberPresent(target),'Choisis un membre humain présent sur le serveur.');
  const old=s.cohost?.id,permissions=bl('missions')??(old===target?s.cohost?.missions===true:false);
  s.cohost={id:target,missions:permissions};
  decision(s,i,'co_maitre_désigné',{membre:target,missions:permissions});
  const body='🎭 **Co-maître de cérémonie — Le Pacte des Ombres**\nEsty t’a confié le déclenchement des étapes. Tu recevras les commandes en MP 10 minutes avant chaque horaire, en plus d’Esty. Lance les commandes normales sans option ; coordonne-toi avec elle pour éviter les doubles actions. Tu peux aussi clôturer la nuit par /manoir nuit cloturer, sans arbitrage. Les rôles, les bulletins, les résultats nocturnes secrets et les décisions exceptionnelles restent réservés à Esty.'+(permissions?'\nTu peux valider les missions (récompense tirée au sort automatiquement) d’autres joueurs après transmission de la preuve par Esty. Ne valide jamais ta propre mission.':'\nLes missions et leurs preuves restent réservées à Esty.');
  return res('Co-maître désigné : '+tag(target)+' · rappels de phase ON · missions '+(permissions?'ON':'OFF')+'.'+(s.players[target]?'\nCe membre joue aussi : veille à préserver la confidentialité des missions et à respecter les horaires.':'')+'\nEsty conserve tous les droits.',[...(old&&old!==target?[msg(old,'Esty a désigné une autre personne. Tes accès de co-maître ont été retirés.')]:[]),msg(target,body)]);
 }
 if(key==='gestion/co-maitre-liste')return res(s.cohost?'**Co-maître de cérémonie**\n'+tag(s.cohost.id)+' · rappels de phase ON · missions '+(s.cohost.missions?'ON':'OFF')+'\nEsty reste propriétaire.':'Aucun co-maître désigné.');
 if(key==='gestion/historique')return res(s.log.slice(-60).map(x=>x.at+' '+x.action+' '+JSON.stringify(x)).join('\n')||'Aucun arbitrage.');
 if(key==='gestion/recompense'||key==='gestion/role-creer'){
  const gld=await client.guilds.fetch(guild);const c=str('camp');let r=key.endsWith('role-creer')?await gld.roles.create({name:str('nom'),color:c==='ombre'?0x761c35:0x25496c,reason:'Titre du Pacte des Ombres'}):await gld.roles.fetch(rid());
  fail(r&&r.id!==gld.id&&r.editable&&!r.managed&&!Object.values(s.config.gameRoles||{}).includes(r.id),'Le bot doit pouvoir gérer un rôle honorifique distinct des rôles temporaires.');fail(!r.permissions.has(PermissionFlagsBits.Administrator)&&!r.permissions.has(PermissionFlagsBits.ManageGuild)&&!r.permissions.has(PermissionFlagsBits.ManageRoles),'Utilise un rôle honorifique sans permission administrative.');s.config.rewards??={};s.config.rewards[c]=r.id;return res('✅ Récompense '+CAMP[c]+' : '+role(r.id));
 }
 if(key==='gestion/ombre-acces'){const u=uid(),allow=bl('autorise')===true;await shadowAccess(s,u,allow);decision(s,i,'acces_chambre_ombres',{joueur:u,autorise:allow});return res(allow?'✅ '+tag(u)+' a accès à la Chambre des Ombres.':'🔒 Accès individuel retiré.');}
 if(key==='gestion/ombres-liste'){
  fail(['jeu','termine'].includes(s.status),'Rôles non distribués. Utilise /manoir casting voir.');
  let c;try{c=await shadowsChannel(s);}catch{}
  const entries=c?[...c.permissionOverwrites.cache.values()].filter(x=>x?.type===1&&x.id!==owner&&x.id!==client.user.id&&x.allow?.has(PermissionFlagsBits.ViewChannel)):[];
  const list=shadows(s).map(id=>'• '+tag(id)+(id===owner?' — accès propriétaire':!c?' — accès non vérifié':entries.some(x=>x.id===id)?' ✅ accès accordé':' ⚠️ à ajouter')).join('\n');
  const extra=entries.filter(x=>!C.canShadowAccess(s,x.id)).map(x=>'• '+tag(x.id)+' ⚠️ accès à retirer').join('\n');
  return res('🔒 **Ombres actives ('+shadows(s).length+')**\n'+(list||'Aucune')+'\n\n'+(c?'Chambre : <#'+c.id+'>':'Chambre indisponible : /manoir gestion reparer.')+(extra?'\n\n**Accès supplémentaires à retirer**\n'+extra:'')+'\nRappel : permission Administrateur Discord = accès potentiel malgré les restrictions.');
 }
 if(key==='gestion/reglement'){return res('Règlement actualisé.',[{type:'update',id:channel(s,'reglement'),title:'📜 Règles du manoir',payload:{embeds:[embed('📜 Règles du manoir',rules)]}}]);}
 if(key==='gestion/annonce'){fail(s.status==='inscriptions','Les inscriptions doivent déjà être ouvertes.');return res('Annonce d’inscription actualisée.',[{type:'update',id:o.getChannel('salon')?.id||channel(s),title:'🕯️ LE PACTE DES OMBRES — Inscriptions ouvertes',payload:announcement(s)}]);}
 if(key==='gestion/staff'){s.config.staff=rid();return res('✅ Rôle staff enregistré : '+role(s.config.staff)+'. Missions vocales à valider manuellement.');}
 if(key==='gestion/suivi-missions'){const r=s.rounds.find(x=>x.day===(num('jour')??s.day));fail(r,'Aucun jour correspondant.');return res('Récapitulatif privé demandé.',missionReviewEffects(s,r,[id]));}
 if(key==='gestion/missions'){s.config.missions=num('nombre');return res('✅ '+s.config.missions+' missions différentes par jour.');}
 if(key==='gestion/reparer'){await setup(s);const es=(s.previous||[]).map(z=>({type:'remove',id:z.id,role:z.role}));if(['inscriptions','casting','jeu','termine'].includes(s.status))es.push(...ids(s).map(id=>({type:'sync',id})));if(s.status==='termine'&&s.config.rewards?.[s.winner])es.push(...ids(s).filter(id=>s.players[id].camp===s.winner).map(id=>({type:'reward',id,role:s.config.rewards[s.winner]})));return res('✅ Salons vérifiés, synchronisation des rôles.',es);}
 if(key==='gestion/retirer'){fail(['inscriptions','casting'].includes(s.status)&&s.players[uid()],'Inscrit introuvable ou casting déjà distribué.');delete s.players[uid()];delete s.draft[uid()];decision(s,i,'inscrit_retire',{joueur:uid()});return res('Inscrit retiré.',s.config.gameRoles?.invite?[{type:'remove',id:uid(),role:s.config.gameRoles.invite}]:[]);}
 if(key==='casting/preparer'){C.draftRoles(s,num('ombres')??undefined);decision(s,i,'casting_prepare');return res('🔒 Inscriptions fermées. RÔLES NON ENVOYÉS.\n'+casting(s)+'\n/manoir casting modifier puis /manoir casting valider confirmer:Oui.');}
 if(key==='casting/voir'){fail(['casting','jeu','termine'].includes(s.status),'Aucun casting disponible.');return res(casting(s,s.status!=='casting'));}
 if(key==='casting/modifier'){C.setDraft(s,uid(),str('camp'));decision(s,i,'casting_modifie',{joueur:uid(),camp:str('camp')});return res('✅ Casting modifié en privé. Aucun rôle envoyé.\n'+casting(s));}
 if(key==='casting/rouvrir'){fail(s.status==='casting','Aucun casting à rouvrir.');s.status='inscriptions';s.draft={};return res('✅ Inscriptions rouvertes.',[{type:'public',id:channel(s),payload:announcement(s)}]);}
 if(key==='casting/valider'){
  fail(bl('confirmer')===true,'Confirme la distribution des rôles.');
  const d=str('date')||C.nextDate(paris().date);fail(dateValid(d)&&d>=paris().date,'Date invalide ou passée (YYYY-MM-DD).');
  // Verify members exist before assigning camps. A removed member must be removed from draft explicitly.
  const gld=await client.guilds.fetch(guild);const missing=[];for(const uid of ids(s)){try{await gld.members.fetch(uid);}catch{missing.push(uid);}}fail(!missing.length,'Membres absents du serveur : '+missing.map(tag).join(', ')+' ; utilise /manoir gestion retirer membre:… puis vérifie le casting.');
  C.approve(s,d);decision(s,i,'casting_valide');return res('✅ Rôles distribués. Premier jour : '+d+'. Les rappels sont actifs. Ajoute les Ombres individuellement dans la Chambre via /manoir gestion ombre-acces ou les permissions Discord.',[...ids(s).map(id=>msg(id,info(s,id))),...ids(s).map(id=>({type:'sync',id})),pub(s,'🔒 Le pacte est scellé',ids(s).length+' invités ont rejoint le manoir. Les rôles ont été attribués. Premier jour : '+d+'.')]);
 }
 if(key==='casting/renvoyer'){fail(s.players[uid()]?.camp,'Rôle non distribué.');return res('MP demandé.',[msg(uid(),info(s,uid()))]);}
 if(key==='pause'||key==='reprise'){fail(s.status==='jeu','Aucune aventure en cours.');s.paused=key==='pause';decision(s,i,key);return res(s.paused?'⏸️ Jeu en pause. Aucun rappel de phase ni vote.':'▶️ Partie reprise.');}
 if(key==='gestion/date'){fail(s.status==='jeu'&&dateValid(str('date')),'Date invalide.');s.date=str('date');current(s).date=s.date;decision(s,i,'date_modifiee',{date:s.date});return res('✅ Date de la journée : '+s.date);}
 if(key==='finale'){
  fail(bl('confirmer')===true&&s.status==='jeu','Confirme la finale pendant une partie active.');const natural=pendingWinner(s),w=str('camp')||natural;fail(w&&CAMP[w],'Partie non terminée : continue le Conseil ou utilise un arbitrage de camp explicite.');const rr=s.config.rewards?.[w];fail(rr,'Configure un rôle de récompense avec /manoir gestion recompense ou role-creer avant la finale.');const gld=await client.guilds.fetch(guild),r=await gld.roles.fetch(rr);fail(r?.editable,'Rôle de récompense inaccessible au bot.');
  s.status='termine';s.winner=w;s.paused=false;decision(s,i,'finale',{camp:w,arbitrage:w!==natural});const winIds=ids(s).filter(id=>s.players[id].camp===w);
  return res('🏆 Saison terminée. Attribution au camp '+CAMP[w]+'.',[pub(s,'🏆 Le dernier pacte','Les **'+CAMP[w]+'** remportent la saison ! Ils reçoivent le rôle '+role(rr)+' jusqu’à la prochaine saison.\n\n'+(w!==natural?'Verdict arbitré.':'Verdict selon les règles de victoire.')),...winIds.map(id=>({type:'reward',id,role:rr})),...ids(s).map(id=>({type:'sync',id})),...chunks(ids(s).map(id=>tag(id)+' — '+CAMP[s.players[id].camp]).join('\n')).map(x=>pub(s,'🎭 Les masques tombent',x))]);
 }
 if(key==='jour/reveil'){
  game(s);
  if(s.step===6){fail(paris().date>s.date,'Le prochain réveil doit avoir lieu un autre jour.');const prev=current(s).night;fail(prev?.offerStatus!=='pending','Termine ou annule le recrutement avant le réveil.');C.nextDay(s,paris().date);}
  C.canStep(s,'reveil');fail(paris().date>=s.date,'Le premier jour est prévu le '+s.date+'.');
  const previous=s.rounds.at(-2)?.night;let news='Le manoir ouvre ses portes.';
  if(previous?.outcome?.type==='elimination')news+='\n'+tag(previous.outcome.target)+' a disparu cette nuit. Son camp était **'+CAMP[previous.outcome.camp]+'**.';
  else if(previous?.recruited)news+='\nUn pacte secret a changé l’équilibre du manoir.';
  else if(previous)news+='\nAucun invité n’a disparu cette nuit.';
  if(C.holiday(s.date))news+='\n🎆 Nuit blanche du 31 décembre : pas de bannissement ni d’élimination nocturne.';
  const r=current(s);r.wokeAt=Date.now();r.gazette=gazetteEdition(s,s.rounds.at(-2));
  let suggestions=[];
  try{suggestions=await prepareRumors(s,r);}catch(e){suggestions=[msg(owner,'⚠️ Lecture du Grand Salon indisponible. La Gazette reste publiée. Vérifie les permissions et Message Content Intent, puis /manoir gazette suggestions.')];}
  C.advance(s);return res('Réveil et édition de la Gazette prêts. '+(pendingWinner(s)?'Un camp a gagné : /manoir finale confirmer:Oui.':'Prochaine étape : /manoir jour epreuve.'),[pub(s,'☀️ Jour '+s.day+' — Réveil',news),...(previous?.outcome?.type==='elimination'?eliminatedEffects(s,previous.outcome.target):[]),gazetteEffect(s,r),...suggestions]);
 }
 if(key==='jour/epreuve'){
  C.canStep(s,'epreuve');fail(!pendingWinner(s),'Un camp a gagné : organise la finale.');const r=current(s),index=(num('numero')??((s.day-1)%challenges.length+1))-1;r.challenge={...challenges[index],index};r.answers={};r.manual={};r.memorySeen={};const local=paris();const missionWindowOpen=local.date<s.date||(local.date===s.date&&local.time<'22:00');if(!C.holiday(s.date)&&missionWindowOpen)C.assignMissions(s,missions);C.advance(s);
  const c=r.challenge,components=['ally','sacrifice'].includes(c.type)?Array.from({length:c.rounds},(_,n)=>choiceRow(s,'allie'+(n+1),'Sceau '+(n+1)+' : choisir un joueur')):[row(...(c.type==='memory'?[btn(custom(s,'memory'),'Observer les objets',ButtonStyle.Secondary)]:[]),btn(custom(s,'answer'),'Répondre en privé'))];
  return res('Épreuve ouverte · '+Object.keys(r.missions).length+' missions confidentielles. Les preuves sont attendues avant 22h00. Le récapitulatif privé est envoyé à Esty'+(s.cohost?.missions?' et au co-maître autorisé.':'.'),[pub(s,'🧩 '+c.title,c.prompt+'\nRéponds avant les résultats. Les joueurs actifs gagnent un avantage secret tiré au sort en cas de réussite.','epreuves',components),...Object.entries(r.missions).map(([id,m])=>msg(id,missionInstructions(m))),...missionReviewEffects(s,r)]);
 }
 if(key==='jouer/repondre'||key==='jouer/allie'){answer(s,id,key.endsWith('allie')?uid():str('reponse'),num('tour'));return res('✅ Réponse privée enregistrée, modifiable tant que l’épreuve reste ouverte.');}
 if(key==='jouer/mission'){const m=current(s)?.missions[id];return res(m?missionInstructions(m)+'\nStatut : '+m.status:'Aucune mission secrète pour toi aujourd’hui.');}
 if(key==='gestion/preuve'){return missionDecision(s,i,uid(),num('jour')??s.day,bl('reussie'),str('pouvoir'));}
 if(key==='gestion/noter'){game(s);fail(s.step===2&&current(s).challenge,'Épreuve fermée.');fail(active(s).includes(uid()),'Joueur non actif.');current(s).manual[uid()]=bl('reussie');decision(s,i,'evaluation',{joueur:uid(),reussie:bl('reussie')});return res('✅ Évaluation privée enregistrée.');}
 if(key==='jour/resultats'){
  C.canStep(s,'resultats');const r=current(s),c=r.challenge;fail(c,'Pas d’épreuve.');
  const scores=c.questions||c.rounds?evaluate(c,r.answers,active(s)):legacyEvaluate(c,r.answers,active(s));
  const winSet=new Set(Object.entries(scores).filter(([,v])=>v.success).map(([id])=>id));
  for(const [id,b] of Object.entries(r.manual||{})){if(b)winSet.add(id);else winSet.delete(id);}
  const successful=[...winSet].filter(id=>active(s).includes(id));r.rewards={};
  for(const uid of successful)r.rewards[uid]=C.grantReward(s,uid,'epreuve');
  r.winners=successful;r.scores=scores;C.advance(s);
  const review=successful.length?successful.map(uid=>tag(uid)+' — '+r.rewards[uid].items.map(powerLabel).join(' · ')).join('\n'):'Personne n’a remporté d’avantage.';
  return res('Épreuve verrouillée. '+successful.length+' avantages distribués automatiquement. '+active(s).length+' scores calculés.',[
   pub(s,'🧩 Résultats — '+c.title,successful.length+' joueur(s) ont remporté un avantage. Les scores et récompenses individuels restent privés.\n\n**📖 Correction de l’épreuve**\n'+publicCorrection(c,r.answers,active(s)),'epreuves'),
   ...active(s).filter(id=>Object.hasOwn(r.answers,id)||successful.includes(id)).map(id=>msg(id,'🧩 **Ton résultat — '+c.title+'**\n'+(scores[id]?.total==null?'Sceaux reçus : '+(scores[id]?.score||0):'Score : '+(scores[id]?.score||0)+' / '+scores[id].total)+'\n'+(successful.includes(id)?rewardText(r.rewards[id]):'Aucun avantage gagné cette fois.'))),
   {...msg(owner,'🔒 **Récompenses de l’épreuve du jour '+r.day+'**\n'+review),privateNames:true}
  ]);

 }
 if(key==='jour/conseil'){C.canStep(s,'conseil');fail(!pendingWinner(s),'Un camp a gagné : organise la finale.');if(C.holiday(s.date)||current(s).events.includes('blanche')){C.advance(s);return res('Pas de vote aujourd’hui.',[pub(s,'🎆 Conseil suspendu','Une trêve protège les invités. Aucun bannissement ce soir.','conseil')]);}C.openVote(s);C.advance(s);return res('Conseil ouvert. Votes anonymes et modifiables.',[pub(s,'⚖️ Conseil des soupçons','Débattez puis votez en privé. Le vote est facultatif. Le Conseil sera clôturé, puis un second tour sera ouvert en cas d’égalité.','conseil',[choiceRow(s,'vote','Choisir un suspect')])]);}
 if(key==='jouer/voter'){C.vote(s,id,uid('suspect'));return res('✅ Vote anonyme enregistré. Tu peux le modifier avant clôture.');}
 if(key==='jour/verdict'){C.canStep(s,'verdict');if(!current(s).vote?.open){fail(C.holiday(s.date)||current(s).events.includes('blanche'),'Aucun vote ouvert.');current(s).publicCouncil={type:'treve'};C.advance(s);return res('Trêve confirmée.');}const ov=uid('arbitrage'),v=C.closeVote(s,ov);if(ov)decision(s,i,'verdict_arbitre',{cible:ov,totaux:v.totals});if(v.runoff)return res('Égalité : second tour ouvert, utilise la même commande quand il est terminé.',[pub(s,'⚖️ Second tour','À égalité : '+v.leaders.map(tag).join(', ')+'\nVoter uniquement entre ces suspects.','conseil',[choiceRow(s,'vote','Voter au second tour')])]);C.advance(s);if(!v.target){current(s).publicCouncil={type:'aucun'};return res('Aucun bannissement après clôture.',[pub(s,'⚖️ Verdict','Personne n’est banni (égalité persistante ou aucun vote).','conseil')]);}const camp=C.eliminate(s,v.target,'conseil');current(s).publicCouncil={type:'elimination',id:v.target,camp,arbitrated:!!ov};return res('Verdict publié. '+(pendingWinner(s)?'Un camp a gagné : /manoir finale confirmer:Oui.':'Prochaine étape : la nuit.'),[publicElimination(s,v.target,camp,!!ov),...eliminatedEffects(s,v.target)]);}
 if(key==='jour/nuit'){
  game(s);
  fail(!pendingWinner(s),'Un camp a gagné : organise la finale.');
  const r=current(s),requested=str('action');
  // Une trêve exceptionnelle ne prend pas le tour de repos ou d'action des Ombres.
  const white=round=>C.holiday(round?.date)||round?.events?.includes('blanche');
  const lastNormal=s.rounds.slice(0,-1).reverse().find(x=>x.night&&!white(x));
  const eligible=!white(r)&&!C.holiday(s.date)&&(!!r.storm||!lastNormal||lastNormal.night.mode==='repos');
  // Réparation d'une nuit fermée automatiquement sans résolution, par Esty seule.
  const repair=s.step===6&&id===owner&&['elimination','recrutement'].includes(requested)&&eligible&&
   r.night?.mode==='repos'&&r.night.open===false&&!r.night.outcome&&!r.night.target&&
   !r.night.offer&&!r.night.recruited&&!Object.keys(r.night.ballots||{}).length;
  if(!repair){C.canStep(s,'nuit');fail(!r.night,'La nuit est déjà ouverte.');}
  fail(!r.storm||requested!=='repos','La Tempête impose un Conseil des Ombres ce soir.');
  let mode=requested||(eligible?'elimination':'repos');
  if(!eligible)mode='repos';
  mode=C.openNight(s,mode);
  if(repair){s.step=C.DAY_STEPS.indexOf('nuit');decision(s,i,'nuit_reouverte',{mode,raison:'alternance_apres_treve'});}
  if(mode==='repos'){C.advance(s);return res('🌙 Nuit sans élimination. Prochain réveil demain.');}
  return res('🌑 Nuit '+mode+' ouverte. Les Ombres votent en privé. /manoir nuit cloturer à l’heure de ton choix.',nightOpenEffects(s,mode));
 }
 if(key==='nuit/choisir'){C.nightVote(s,id,uid('cible'));return res('Vote nocturne privé enregistré.');}
 if(key==='nuit/salon'){game(s);fail(shadows(s).includes(id),'Seules les Ombres actives peuvent échanger.');decision(s,i,'message_ombres',{message:str('message')});return res('Message privé relayé.',[...new Set([...shadows(s).filter(x=>x!==id),owner])].map(x=>msg(x,'🌑 '+tag(id)+' (chambre des Ombres) : '+str('message'))));}
 if(key==='nuit/cloturer'){C.canStep(s,'nuit');const ov=uid('arbitrage'),out=C.closeNight(s,ov);current(s).night.outcome=out;if(ov)decision(s,i,'nuit_arbitree',{cible:ov});C.advance(s);const es=[];if(out.type==='offre')es.push(msg(out.target,'🌑 Une invitation secrète t’est adressée. Rejoindre les Ombres ? /manoir nuit recrutement accepter:Oui ou Non.'));if(out.type==='protégé')es.push(msg(owner,'🛡️ La cible a utilisé automatiquement un bouclier. Personne ne disparaît.'));const details='Nuit résolue en privé : '+out.type+(out.target?' · '+tag(out.target):'')+'. Le verdict sera annoncé au réveil.';if(id!==owner){es.push(msg(owner,'🎭 Nuit clôturée par le co-maître. '+details));return res('Nuit clôturée. Les détails confidentiels sont transmis uniquement à Esty ; le verdict public sera annoncé au réveil.',es);}return res(details,es);}
 if(key==='nuit/repos'){game(s);const n=current(s).night;if(n?.offerStatus==='pending'){n.offerStatus='expired';return res('Recrutement expiré sans changement de camp.');}C.canStep(s,'nuit');fail(!n||n.open,'Nuit déjà terminée.');current(s).night={mode:'repos',open:false,ballots:{},outcome:{type:'repos'}};C.advance(s);return res('Nuit close, sans victime.');}
 if(key==='nuit/recrutement'){game(s);const acc=C.recruitment(s,id,bl('accepter')===true);return res(acc?'Tu es désormais une Ombre.':'Pacte décliné.',acc?[...shadows(s).map(x=>msg(x,info(s,x))),msg(owner,tag(id)+' a rejoint les Ombres. Ajoute-le manuellement via /manoir gestion ombre-acces.')]:[msg(owner,tag(id)+' a refusé le recrutement.')]);}
 if(key==='jouer/pouvoirs'){const p=player(s,id),clue=stormClue(s,id);return res('🎒 **Ton inventaire confidentiel**\n'+inventoryText(p)+(clue?'\n\n'+stormClueText(clue):''));}
 if(key==='jouer/vision'){const target=uid(),protectedNow=C.vision(s,id,target);decision(s,i,'pouvoir_vision',{cible:target,protege:protectedNow});return res('🔮 '+tag(target)+(protectedNow?' possède actuellement au moins un bouclier.':' ne possède actuellement aucun bouclier.')+' La situation peut évoluer avant la clôture de la nuit.');}
 if(key==='jouer/lame'){const target=uid(),removed=C.cursedBlade(s,id,target);decision(s,i,'pouvoir_lame',{cible:target,bouclierRetire:removed});return res(removed?'🗡️ Lame maudite : un bouclier de '+tag(target)+' a été retiré.':'🗡️ Lame maudite consommée : la cible n’avait aucun bouclier.');}
 if(key==='jouer/neant'){const target=uid(),removed=C.voidCurse(s,id,target);decision(s,i,'pouvoir_neant',{cible:target,avantagesRetires:removed});return res(removed.length?'🕯️ Malédiction du Néant : '+removed.length+' avantage(s) de '+tag(target)+' ont été détruits.':'🕯️ Malédiction du Néant consommée : la cible ne possédait aucun avantage.');}
 if(key==='jouer/oeil'){const result=C.eye(s,id);decision(s,i,'pouvoir_oeil',{jour:result.day});return res('👁️ Conseil du jour '+result.day+' — tes voix reçues (pondérées si un vote double a été activé) :\n'+result.rounds.map(v=>'Tour '+v.round+' : '+v.count+' voix').join('\n')+'\nL’identité des votants reste secrète.');}
 if(key==='jouer/pacte'){const target=uid();C.reservePacte(s,id,target);decision(s,i,'pouvoir_pacte_reserve',{cible:target});return res('🤝 Pacte réservé pour '+tag(target)+'. Il départagera l’égalité à la clôture seulement si elle persiste sur cette cible. Le jeton restera disponible sinon.');}
 if(key==='jouer/cadeau'){const target=uid();C.gift(s,id,target);decision(s,i,'pouvoir_cadeau',{cible:target});return res('🎁 Un de tes boucliers a été transféré à '+tag(target)+'.',[{...msg(target,'🎁 '+tag(id)+' t’a offert un bouclier nocturne. Il est ajouté à ton inventaire.'),privateNames:true}]);}
 if(key==='jouer/double-vote'){C.councilPower(s,id,'double-vote');decision(s,i,'pouvoir_vote_double');return res('⚖️ Ton vote comptera double pour ce Conseil, second tour compris.');}
 if(key==='jouer/silence-vote'){const target=uid();C.councilPower(s,id,'silence-vote',target);decision(s,i,'pouvoir_vote_suspendu',{cible:target});return res('🤫 Le vote de '+tag(target)+' est suspendu pour ce Conseil, second tour compris.',[msg(target,'🤫 Un pouvoir du manoir suspend ton droit de vote pour ce Conseil uniquement. Tu peux toujours discuter dans les salons et participer normalement au reste du jeu.')]);}
 if(key==='jouer/relique'){game(s);const p=player(s,id);fail(p.active&&p.inventory.includes('relique'),'Pas de relique utilisable.');p.inventory.splice(p.inventory.indexOf('relique'),1);C.addPower(s,id,'bouclier');return res('Relique transformée en bouclier nocturne.');}
 if(key==='gestion/avantage'){game(s);const id=uid(),p=player(s,id),power=str('pouvoir');if(bl('retirer')){const n=p.inventory.indexOf(power);fail(n>=0,'Avantage introuvable.');p.inventory.splice(n,1);}else C.addPower(s,id,power);decision(s,i,'avantage_arbitre',{joueur:id,pouvoir:power,retirer:!!bl('retirer')});return res('✅ Inventaire ajusté.');}
 if(key==='gestion/indice'){game(s);const p=player(s,uid()),n=p.inventory.indexOf('indice');fail(n>=0,'Ce joueur ne détient pas de jeton indice.');p.inventory.splice(n,1);decision(s,i,'indice_envoye',{joueur:uid()});return res('Indice délivré.',[msg(uid(),'🔍 Indice du manoir : '+str('texte'))]);}
 if(key==='gestion/eliminer'){game(s);const u=uid(),p=player(s,u);if(bl('reintegrer')){fail(!p.active,'Joueur déjà actif.');p.active=true;delete p.eliminated;decision(s,i,'reintegration',{joueur:u});return res('Joueur réintégré.',[{type:'sync',id:u},pub(s,'⚖️ Décision du manoir',tag(u)+' revient en jeu.')]);}const c=C.eliminate(s,u,'arbitrage');decision(s,i,'elimination_arbitree',{joueur:u});return res('Joueur banni.',[publicElimination(s,u,c,true),...eliminatedEffects(s,u)]);}
 if(key==='gestion/camp'){game(s);const u=uid(),p=player(s,u);p.camp=str('camp');if(p.camp!=='ombre')s.shadowAccess=(s.shadowAccess||[]).filter(x=>x!==u);decision(s,i,'camp_arbitre',{joueur:u,camp:p.camp});return res('Camp modifié en privé. Si nouvelle Ombre, ajoute-la manuellement.',[{type:'sync',id:u},msg(u,info(s,u)),...shadows(s).filter(x=>x!==u).map(x=>msg(x,info(s,x)))]);}
 if(key==='jour/evenement'){game(s);const n=str('nom'),r=current(s);fail(!r.events.includes(n),'Événement déjà déclenché.');r.events.push(n);decision(s,i,'evenement',{nom:n});let body,es=[];if(n==='blanche'){fail(!r.storm,'Une Tempête impose déjà un Conseil exceptionnel ce soir.');fail(s.step<=3,'Déclenche la trêve avant le Conseil.');body='Trêve : ni bannissement, ni élimination cette nuit.';}if(n==='bal')body='Bal masqué : partagez des théories fictives dans le Grand Salon, sans attaques personnelles. La rédaction pourra en publier une version anonymisée dans la Gazette.';if(n==='revolte')body='La révolte : proposez une décision collective dans le Grand Salon ; une décision sera annoncée.';if(n==='pardon'){for(const id of active(s))C.addPower(s,id,'bouclier');body='Chaque joueur actif reçoit un bouclier nocturne.';}if(n==='revenants'){const rev=ids(s).filter(id=>!s.players[id].active);for(const id of rev)es.push(msg(id,'👻 Mission des Revenants : proposez une énigme collective au manoir. Esty validera la participation.'));return res('Événement secret des Revenants déclenché.',es);}return res('Événement déclenché.',[pub(s,'✨ Événement du manoir',body),...es]);}
 throw Error('Commande inconnue.');
}
async function component(i,s){
 const [,season,action,day,target]=i.customId.split(':');
 if(['rumor-ok','rumor-no'].includes(action)){
  reqOwner(i);fail(s&&s.season===season&&s.status==='jeu'&&s.gazetteConfig?.enabled,'Proposition obsolète ou suggestions désactivées.');
  const r=current(s),n=Number(target),x=r?.day===Number(day)?r?.gazetteRumors?.[n]:null;
  fail(i.customId===reviewId(s,action,Number(day),n)&&r&&x?.status==='pending','Proposition introuvable ou déjà traitée.');
  const accepted=action==='rumor-ok';x.status=accepted?'published':'refused';
  return res(accepted?'Rumeur validée pour la Gazette.':'Rumeur refusée.',accepted?[rumorPost(s,x.text)]:[]);
 }
 if(['mission-ok','mission-no'].includes(action)){
  fail(canReviewMissions(s,i.user.id),'Validation réservée à Esty.');if(i.user.id!==owner)fail(await memberPresent(i.user.id),'Accès de co-maître non vérifié.');fail(s&&s.season===season&&i.customId===reviewId(s,action,Number(day),target),'Validation obsolète.');return missionDecision(s,i,target,Number(day),action==='mission-ok',null);
 }
 fail(s&&s.season===season&&i.customId===custom(s,action),'Cette interaction appartient à une ancienne saison ou étape.');const id=i.user.id;
 if(action==='join'){fail(i.guildId===guild,'Inscription sur le serveur uniquement.');C.signup(s,id,i.user.bot);return res('✅ Tu as rejoint le manoir !',[{type:'sync',id},msg(id,'🕯️ Inscription enregistrée. Tu as accès au Grand Salon ; ton camp secret sera attribué lors du lancement du jeu.'+(s.gazetteConfig?.enabled?'\n\n'+RUMOR_NOTICE:''))]);}
 if(action==='leave'){C.withdraw(s,id);return res('Tu es désinscrit(e).',s.config.gameRoles?.invite?[{type:'remove',id,role:s.config.gameRoles.invite}]:[]);}
 if(action==='vote'){fail(i.isUserSelectMenu(),'Sélection invalide.');C.vote(s,id,i.values[0]);return res('✅ Vote anonyme enregistré.');}
 if(/^allie[1-3]$/.test(action)||action==='allie'){fail(i.isUserSelectMenu(),'Sélection invalide.');answer(s,id,i.values[0],Number(action.slice(-1))||undefined);return res('✅ Choix privé enregistré.');}
 if(action==='memory'){game(s);fail(player(s,id).active&&s.step===2&&current(s).challenge?.type==='memory','Épreuve fermée.');const r=current(s);r.memorySeen??={};fail(!r.memorySeen[id],'Tu as déjà observé les objets. Passe au formulaire après 25 secondes.');r.memorySeen[id]=Date.now();return {...res('🕯️ **Observe pendant 25 secondes**\n'+r.challenge.study),memory:true};}
 if(action==='answer-submit'){fail(i.isModalSubmit(),'Formulaire invalide.');const c=current(s).challenge;const vals=c.questions?c.questions.map((_,n)=>i.fields.getTextInputValue('rep'+n)):i.fields.getTextInputValue('reponse');answer(s,id,vals);return res('✅ Réponses privées enregistrées.');}
 throw Error('Interaction inconnue.');
}
async function handle(i){
 if(i.guildId&&i.guildId!==guild)return;
 try{
  if(i.isButton?.()&&i.customId?.split(':')[2]==='answer'){
   const s=await read();fail(s&&i.customId===custom(s,'answer')&&s.status==='jeu'&&!s.paused&&s.step===2&&s.players[i.user.id]?.active,'Épreuve fermée ou joueur non actif.');
   const c=current(s).challenge;fail(!['ally','sacrifice'].includes(c.type),'Utilise le choix d’un allié.');
   if(c.type==='memory')fail(current(s).memorySeen?.[i.user.id]&&Date.now()-current(s).memorySeen[i.user.id]>=25000,'Observe d’abord les objets puis attends 25 secondes.');
   const modal=new ModalBuilder().setCustomId(custom(s,'answer-submit')).setTitle('Réponses confidentielles');
   if(c.questions){for(let n=0;n<c.questions.length;n++){const field=new TextInputBuilder().setCustomId('rep'+n).setLabel('Réponse '+(n+1)).setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(150);const prior=current(s).answers[i.user.id]?.[n];if(prior)field.setValue(String(prior).slice(0,150));modal.addComponents(row(field));}}
   else modal.addComponents(row(new TextInputBuilder().setCustomId('reponse').setLabel('Ta réponse').setStyle(TextInputStyle.Paragraph).setRequired(true).setMaxLength(1000)));
   return i.showModal(modal);
  }
  await i.deferReply(i.guildId?{flags:E}:{});
  const result=await change((s,db)=>i.isChatInputCommand()?run(i,s,db):component(i,s));
  const privateMessage=privateListCommand(i)?await formatPrivateNames(result.message):result.message;
  const parts=chunks(privateMessage);await i.editReply({content:parts.shift(),...no});for(const part of parts)await i.followUp({content:part,...no,...(i.guildId?{flags:E}:{})});
  if(result.memory){const t=setTimeout(()=>i.editReply({content:'⏳ Les objets ont disparu. Tu peux maintenant répondre aux questions via le bouton de l’épreuve.',...no}).catch(()=>{}),25000);t.unref?.();}
  const errors=await effects(result.state,result.effects);if(errors.length){const report='⚠️ Certaines actions Discord n’ont pas abouti. L’état du jeu est sauvegardé.\n'+errors.join('\n')+'\nRéessaie les MP de rôles via /manoir casting renvoyer, ou les accès via /manoir gestion reparer. Pour un indice de tempête non reçu, le Gardien peut le retrouver dans /manoir jouer pouvoirs. Pour une édition de la Gazette : /manoir gazette republier.';for(const p of chunks(report))await i.followUp({content:p,...no,...(i.guildId?{flags:E}:{})});}
 }catch(e){console.error('Pacte:',e.message);try{const errorText='❌ '+String(e.message);const errorDisplay=privateListCommand(i)?await formatPrivateNames(errorText):errorText;const p={content:errorDisplay.slice(0,1700),...no};if(i.deferred||i.replied)await i.editReply(p);else await i.reply({...p,...(i.guildId?{flags:E}:{})});}catch{}}
}
const reminders=[
 ['reveil','/manoir jour reveil','Annonce le retour des invités, la victime de la veille et le camp révélé. Publie aussi la Gazette et, si activées, les suggestions de rumeurs à valider en MP. Si la nuit était blanche, aucune élimination. Vérifie le verdict éventuel avec /manoir statut.'],
 ['epreuve','/manoir jour epreuve','Publie l’épreuve du jour et envoie les missions secrètes à quelques joueurs. Tu recevras en MP le récapitulatif des missions et leurs boutons de validation. Les joueurs t’envoient leurs preuves directement avant 22h00. Un rappel distinct sera envoyé à 20h00.'],
 ['resultats','/manoir jour resultats','La commande verrouille les réponses, corrige automatiquement les quatre questions ou les trois sceaux et distribue les avantages secrets tirés au sort. Tu peux valider les preuves de mission reçues en MP séparément grâce aux boutons.'],
 ['conseil','/manoir jour conseil','Ouvre le Conseil et le bouton de vote anonyme. Les votes sont facultatifs. Si c’est le 31 décembre ou une nuit blanche annoncée, le Conseil sera suspendu.'],
 ['verdict','/manoir jour verdict','Clôture le vote. Si égalité, un second tour s’ouvre automatiquement : relance ensuite la même commande. Si l’égalité persiste, personne n’est banni. Le camp du banni est révélé.'],
 ['nuit','/manoir jour nuit','Une nuit sur deux, ouvre le vote confidentiel des Ombres. Choisis action:recrutement si tu souhaites autoriser le recrutement à la place. La nuit du 31 décembre reste sans élimination. Après les votes, /manoir nuit cloturer ; la victime est annoncée au réveil suivant.']
];
function reminderPlan(s,d=new Date(),recipient=owner){
 if(!s||s.status!=='jeu'||s.paused||!s.date||(recipient!==owner&&!isCohost(s,recipient)))return null;
 const p=paris(d);let step=s.step,date=s.date,extra='';
 if(step===6){date=C.nextDate(s.date);step=0;if(current(s).night?.offerStatus==='pending')extra='\n⚠️ Invitation encore en attente : attends sa réponse ou /manoir nuit repos pour l’expirer.';}
 if(step===5&&current(s).night?.open){date=C.nextDate(s.date);step=0;extra='\n⚠️ Nuit non clôturée ! Fais d’abord /manoir nuit cloturer, puis le réveil.';}
 if(p.date<date)return null;
 const time=s.config.times[step]||C.TIMES[step], mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3)),elapsed=p.date===date?mins(p.time)-(mins(time)-10):1440+mins(p.time);
 if(elapsed<0)return null;
 const [name,command,description]=reminders[step];const delegated=recipient!==owner;
 const key=(delegated?'co-maitre:'+recipient+':':'')+date+':'+name+':'+(extra?'attente':'normal');
 const safeExtra=delegated&&extra&&step===0&&s.step===6?'\n⚠️ Esty doit finaliser une action nocturne avant le réveil.':extra;
 const safeDescription=delegated?[
 'Publie le réveil et la Gazette. Si une victoire est annoncée, préviens Esty : seule elle organise la finale.',
 'Ouvre l’épreuve du jour et envoie les missions secrètes aux joueurs. Les preuves restent envoyées à Esty ; elle reçoit le récapitulatif.'+(s.cohost?.missions?' Tu reçois aussi le récapitulatif autorisé.':''),
 'Clôture et corrige l’épreuve ; les avantages secrets sont attribués automatiquement.',
 'Ouvre le Conseil et le bouton de vote. Une trêve suspend automatiquement le scrutin.',
 'Clôture normalement le scrutin. En cas de second tour, laisse les joueurs voter puis relance la commande sans option. Aucun arbitrage.',
 'Ouvre la nuit normale via la commande sans option. Après les votes nocturnes, /manoir nuit cloturer sans option. Seule Esty reçoit les détails confidentiels.'
 ][step]:description;
 // One scheduled notification, one reminder 15 minutes later at most; no repeated spam.
 const sent=s.reminders[key]||0;const now=d.getTime();if(sent&&now-sent<15*60000)return null;if(s.reminders[key+':relance'])return null;
 return {key:sent?key+':relance':key,command,time,description:safeDescription+safeExtra,name,relance:!!sent};
}
function missionReminderPlan(s,d=new Date()){
 if(!s||s.status!=='jeu'||s.paused)return null;
 const p=paris(d),r=current(s),entries=Object.entries(r?.missions||{});
 if(!r||r.date!==p.date||p.time<'20:00'||p.time>='22:00'||!entries.length)return null;
 const base='missions20:'+r.date+':'+r.day,now=d.getTime(),sent=s.reminders||{};
 const due=key=>!sent[key]&&(!sent[key+':try']||now-sent[key+':try']>=300000);
 const pending=entries.filter(([,m])=>['assigned','submitted'].includes(m.status));
 return {day:r.day,date:r.date,total:entries.length,pending,players:pending.filter(([id])=>s.players[id]?.active&&due(base+':joueur:'+id)).map(([id,m])=>({id,mission:m,key:base+':joueur:'+id})),ownerKey:due(base+':owner')?base+':owner':null,cohostKey:s.cohost?.missions&&isCohost(s,s.cohost.id)&&due(base+':co-maitre:'+s.cohost.id)?base+':co-maitre:'+s.cohost.id:null};
}
async function sendMissionReminders(s,d=new Date()){
 const plan=missionReminderPlan(s,d);if(!plan)return;
 const jobs=plan.players.map(({id,mission,key})=>({id,key,payload:'⏰ **Rappel confidentiel — mission du jour '+plan.day+'**\n'+mission.text+'\n\nLa mission se termine à 22h00 (heure de Paris). Si ce n’est pas encore fait, envoie directement ta preuve en MP à Esty ('+tag(owner)+') avant cette heure. Si tu as déjà transmis ta preuve, ne la renvoie pas.'}));
 if(plan.ownerKey){
  const detail=plan.pending.map(([id,m])=>tag(id)+' — '+m.text+' ['+m.status+']').join('\n');
  jobs.unshift({id:owner,key:plan.ownerKey,payload:'👑 **Rappel de 20h — missions confidentielles, jour '+plan.day+'**\n'+plan.pending.length+' mission(s) sur '+plan.total+' restent à valider. Heure limite d’envoi des preuves : 22h00 (Paris).\n\n'+(detail||'Toutes les missions ont déjà été traitées.')+'\n\nTu peux valider après 22h une preuve reçue avant cette heure. Le bot ne lit pas tes MP personnels : vérifie l’heure de réception de chaque preuve, puis utilise les boutons de validation ou /manoir gestion suivi-missions si nécessaire.'});
 }
 if(plan.cohostKey){
  const detail=plan.pending.map(([id,m])=>tag(id)+' — '+m.text+' ['+m.status+']').join('\n');
  jobs.push({id:s.cohost.id,key:plan.cohostKey,cohostMission:true,payload:'🎭 **Rappel de 20h — missions, jour '+plan.day+'**\n'+(detail||'Toutes les missions ont déjà été traitées.')+'\nLes preuves restent à envoyer à Esty avant 22h00. Attends qu’elle te transmette les preuves avant de valider ; aucune validation personnelle.'});
 }
 for(const job of jobs){
  let success=false;
  try{if(job.cohostMission&&!await allowCohostDM(s,job.id,true))continue;for(const piece of chunks(job.payload))await dm(job.id,piece);success=true;}catch(e){console.error('Pacte rappel mission:',String(e.message).slice(0,200));}
  await change(x=>{if(x&&x.season===s.season){x.reminders??={};x.reminders[success?job.key:job.key+':try']=d.getTime();}return res('');});
 }
}
async function sendPhaseReminders(s,d=new Date()){
 if(!s)return;
 const recipients=[owner,...(isCohost(s,s.cohost?.id)?[s.cohost.id]:[])];
 for(const recipient of recipients){
  // Read current phase and delegation again so advancing or revoking during a send stops subsequent reminders.
  const latest=await read();
  if(latest?.season!==s.season)continue;
  const p=reminderPlan(latest,d,recipient);if(!p)continue;
  const isOwner=recipient===owner;
  if(latest.reminders?.[p.key+':try']&&d.getTime()-latest.reminders[p.key+':try']<300000)continue;
  let success=false;
  try{
   if(!isOwner&&!await allowCohostDM(latest,recipient))continue;
   const title=(p.relance?'⏰ Relance — ':isOwner?'👑 Esty, prochaine étape — ':'🎭 Co-maître, prochaine étape — ')+p.name;
   const body='Horaire prévu : **'+p.time+'** (Paris)\n\nCommande : `'+p.command+'`\n\n'+p.description+'\n\nJour '+latest.day+' · '+active(latest).length+' actifs.'+(isOwner?' · '+ids(latest).filter(id=>!latest.players[id].active).length+' Revenants.':'')+'\nLe bot attend une commande : coordonne-toi avec '+(isOwner?'le co-maître s’il est désigné.':'Esty pour ne pas lancer deux fois la même étape.');
   await dm(recipient,{embeds:[embed(title,body)]});success=true;
  }catch(e){console.error('Pacte rappel de phase:',String(e.message).slice(0,200));}
  await change(x=>{if(x&&x.season===s.season&&(isOwner||isCohost(x,recipient))){x.reminders??={};x.reminders[success?p.key:p.key+':try']=d.getTime();}return res('');});
 }
}
async function tick(){
 if(ticking||!client?.isReady?.())return;ticking=true;
 try{let s=await read();try{await sendMissionReminders(s);}catch(e){console.error('Pacte rappels missions:',e.message);}if(stormNightDue(s)){await autoStormNight();s=await read();}await sendPhaseReminders(s);}
 finally{ticking=false;}
}
module.exports={commands,handles,init,handle,reminderPlan,missionReminderPlan,sendMissionReminders,gazetteEdition,rumorSuggestions,formatPrivateNames,sendPhaseReminders,stormNightDue,autoStormNight};
