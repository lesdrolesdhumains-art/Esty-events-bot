'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const {SlashCommandBuilder,ChannelType,MessageFlags,AttachmentBuilder,EmbedBuilder,ActionRowBuilder,ButtonBuilder,ButtonStyle}=require('discord.js');
const {parisDay,chooseTime,chooseCard}=require('./legendes-core');
// Compatible avec les fichiers à la racine ou dans cards/.
const cardDirs=[__dirname,path.join(__dirname,'cards')];
const cataloguePath=cardDirs.map(dir=>path.join(dir,'catalogue.json')).find(file=>fs.existsSync(file));
if(!cataloguePath)throw Error('catalogue.json introuvable : ajoute-le à côté de cartes.js ou dans cards/.');
const catalogue=require(cataloguePath);
const byId=new Map(catalogue.map(c=>[c.id,c]));
const DEFAULT_CHANNEL='1513137267772751993';
const E=MessageFlags.Ephemeral;
const noMentions={allowedMentions:{parse:[]}};
let pool,client,guildId,timer,running=false;
const command=(name,desc)=>new SlashCommandBuilder().setName(name).setDescription(desc).setDMPermission(false);
const admin=command('cartes-admin','Administration des Drôles de Légendes (propriétaire)')
 .addSubcommand(s=>s.setName('configurer-salon').setDescription('Changer le salon des apparitions').addChannelOption(o=>o.setName('salon').setDescription('Salon texte').addChannelTypes(ChannelType.GuildText).setRequired(true)))
 .addSubcommand(s=>s.setName('statut').setDescription('Vérifier le salon et le fonctionnement du bot'))
 .addSubcommand(s=>s.setName('pause').setDescription('Suspendre les apparitions automatiques'))
 .addSubcommand(s=>s.setName('reprise').setDescription('Réactiver les apparitions automatiques'))
 .addSubcommand(s=>s.setName('drop').setDescription('Avancer la carte du jour, sans deuxième apparition'))
 .addSubcommand(s=>s.setName('test').setDescription('Voir un aperçu privé, sans distribution'));
const commands=[command('cartes','Consulter mes cartes légendaires'),command('collection','Voir le catalogue des cartes légendaires'),command('classement-cartes','Classement des collectionneurs'),command('profil','Voir ma progression de collection'),command('regles','Règles des Drôles de Légendes'),command('carte','Afficher une carte du catalogue').addIntegerOption(o=>o.setName('numero').setDescription('Numéro de carte').setMinValue(1).setRequired(true)),admin];
function handles(i){return (i.isChatInputCommand()&&commands.some(c=>c.name===i.commandName))||(i.isButton()&&i.customId.startsWith('ldh2:'))||((i.isButton()||i.isModalSubmit())&&i.customId.startsWith('ldh:'));}
const code=n=>`LDH-${String(n).padStart(3,'0')}`;
function cardPath(card){return cardDirs.map(dir=>path.join(dir,card.file)).find(file=>fs.existsSync(file))||path.join(path.dirname(cataloguePath),card.file);}
function render(card,dropId,{winner=null,preview=false,expired=false}={}){
 const title=preview?'🧪 Aperçu privé — Les Drôles de Légendes':winner?'🏆 Carte récupérée !':expired?'⌛ Apparition terminée':'👑 UNE DRÔLE DE LÉGENDE APPARAÎT !';
 const description=`**${code(card.id)} — ${card.title}**\n\n${preview?'Aperçu uniquement : aucune carte attribuée.':winner?`Carte remportée par <@${winner}> !`:expired?'Cette apparition est terminée.':'Le premier membre qui ne possède pas encore cette carte et clique sur le bouton la remporte !'}`;
 const em=new EmbedBuilder().setColor(0xe4b84a).setTitle(title).setDescription(description).setImage('attachment://carte.png').setFooter({text:preview?'Les Drôles d’Humains':`LDH2:${dropId}`});
 const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`ldh2:claim:${dropId}`).setLabel(winner?'Carte remportée':expired?'Apparition terminée':'Récupérer la carte').setEmoji('🃏').setStyle(ButtonStyle.Success).setDisabled(Boolean(winner||preview||expired)));
 return {embeds:[em],files:[new AttachmentBuilder(cardPath(card),{name:'carte.png'})],components:preview?[]:[row],...noMentions};
}
async function init(db,bot){pool=db;client=bot;guildId=process.env.GUILD_ID;
 if(catalogue.length!==byId.size)throw Error('IDs dupliqués dans catalogue.json');
 const missing=catalogue.filter(c=>!fs.existsSync(cardPath(c)));
 if(missing.length)throw Error('Images des légendes manquantes : '+missing.map(c=>c.file).join(', '));
 await pool.query(`CREATE TABLE IF NOT EXISTS ldh2_config(guild_id TEXT PRIMARY KEY,channel_id TEXT NOT NULL,paused BOOLEAN NOT NULL DEFAULT FALSE);
 CREATE TABLE IF NOT EXISTS ldh2_drops(guild_id TEXT NOT NULL, day TEXT NOT NULL, id TEXT NOT NULL UNIQUE, card_id INTEGER NOT NULL, planned_at TIMESTAMPTZ NOT NULL, attempted_at TIMESTAMPTZ, channel_id TEXT, message_id TEXT, winner_id TEXT, won_at TIMESTAMPTZ, expired BOOLEAN NOT NULL DEFAULT FALSE, PRIMARY KEY(guild_id,day));
 CREATE TABLE IF NOT EXISTS ldh2_collection(guild_id TEXT NOT NULL,user_id TEXT NOT NULL,card_id INTEGER NOT NULL,won_at TIMESTAMPTZ NOT NULL DEFAULT now(),PRIMARY KEY(guild_id,user_id,card_id));`);
 await pool.query('INSERT INTO ldh2_config(guild_id,channel_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[guildId,process.env.LDH_SHARE_CHANNEL_ID||DEFAULT_CHANNEL]);
 console.log(`✅ Les Drôles de Légendes : tables prêtes, ${catalogue.length} cartes.`);
}
async function withLock(fn){const db=await pool.connect();let locked=false;try{const r=await db.query('SELECT pg_try_advisory_lock(hashtextextended($1, 0)) AS locked',[`ldh2:${guildId}`]);locked=r.rows[0]?.locked===true;if(!locked)return {busy:true};return await fn(db);}finally{try{if(locked)await db.query('SELECT pg_advisory_unlock(hashtextextended($1, 0))',[`ldh2:${guildId}`]);}finally{db.release();}}}
async function config(db=pool){return (await db.query('SELECT * FROM ldh2_config WHERE guild_id=$1',[guildId])).rows[0];}
async function getChannel(id){const c=await client.channels.fetch(id);if(!c||c.guildId!==guildId||!c.isTextBased()||typeof c.send!=='function')throw Error('Salon de partage inaccessible ou hors serveur.');return c;}
async function getToday(db,now=Date.now()){
 const day=parisDay(now);let r=await db.query('SELECT * FROM ldh2_drops WHERE guild_id=$1 AND day=$2',[guildId,day]);if(r.rows[0])return r.rows[0];
 const c=chooseCard(catalogue);const id=randomUUID();
 r=await db.query('INSERT INTO ldh2_drops(guild_id,day,id,card_id,planned_at) VALUES($1,$2,$3,$4,$5) ON CONFLICT(guild_id,day) DO NOTHING RETURNING *',[guildId,day,id,c.id,new Date(chooseTime(now))]);
 return r.rows[0]||(await db.query('SELECT * FROM ldh2_drops WHERE guild_id=$1 AND day=$2',[guildId,day])).rows[0];
}
async function recover(channel,drop){
 // Inspect history before any retry; if it is inaccessible, fail closed instead of posting twice.
 let before;const since=new Date(drop.attempted_at).getTime()-10000;
 while(true){const messages=await channel.messages.fetch({limit:100,...(before?{before}:{})});if(!messages.size)return null;
 const found=messages.find(m=>m.author.id===client.user.id&&m.embeds.some(e=>e.footer?.text===`LDH2:${drop.id}`));if(found)return found;
 const oldest=messages.last();if(messages.size<100||oldest.createdTimestamp<since)return null;before=oldest.id;
 }
}
async function closePrevious(db,drop){
 const old=await db.query('UPDATE ldh2_drops SET expired=TRUE WHERE guild_id=$1 AND day<$2 AND NOT expired AND winner_id IS NULL AND message_id IS NOT NULL RETURNING *',[guildId,drop.day]);
 for(const row of old.rows){try{const c=await getChannel(row.channel_id);const m=await c.messages.fetch(row.message_id);await m.edit({components:render(byId.get(row.card_id),row.id,{expired:true}).components,...noMentions});}catch(e){console.warn('LDH : ancien bouton non modifiable',e.message);}}
}
async function runDrop(force=false){return withLock(async db=>{
 const cfg=await config(db);if(!cfg||cfg.paused)return {paused:true};let drop=await getToday(db);
 if(drop.message_id){await closePrevious(db,drop);return {already:true};}if(!force&&!drop.attempted_at&&new Date(drop.planned_at).getTime()>Date.now())return {waiting:true};
 if(drop.day!==parisDay())return {waiting:true};
 const channel=await getChannel(drop.channel_id||cfg.channel_id);
 const permissions=channel.permissionsFor?.(channel.guild?.members?.me||client.user);
 if(!permissions?.has(['ViewChannel','SendMessages','EmbedLinks','AttachFiles','ReadMessageHistory']))throw Error('Permissions manquantes : voir salon, envoyer messages, intégrer liens, joindre fichiers et lire historique.');
 let message;
 if(drop.attempted_at)message=await recover(channel,drop);
 if(!message){
  if(!drop.attempted_at){drop=(await db.query('UPDATE ldh2_drops SET attempted_at=now(),channel_id=$2 WHERE id=$1 RETURNING *',[drop.id,channel.id])).rows[0];}
  if(drop.day!==parisDay())return {waiting:true};
  message=await channel.send({...render(byId.get(drop.card_id),drop.id),nonce:drop.id.replace(/-/g,'').slice(0,25),enforceNonce:true});
 }
 await db.query('UPDATE ldh2_drops SET message_id=$2,channel_id=$3 WHERE id=$1',[drop.id,message.id,channel.id]);
 await closePrevious(db,drop);console.log(`🃏 LDH : apparition ${code(drop.card_id)} (${drop.day})`);return {published:true};
 });}
async function tick(){if(running)return;running=true;try{await runDrop();}catch(e){console.error('❌ LDH apparition :',e.message);}finally{running=false;}}
function start(){if(timer)return;timer=setInterval(tick,15000);timer.unref();void tick();}
async function claim(i,id){await i.deferReply({flags:E});if(i.user.bot)return i.editReply('Les bots ne peuvent pas collectionner.');const db=await pool.connect();let row;
 try{await db.query('BEGIN');await db.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',[`ldh2:${guildId}`]);const r=await db.query('SELECT * FROM ldh2_drops WHERE guild_id=$1 AND id=$2 FOR UPDATE',[guildId,id]);row=r.rows[0];
  if(!row||row.expired||row.winner_id||row.message_id!==i.message.id||row.channel_id!==i.channelId){await db.query('ROLLBACK');return i.editReply('Cette carte n’est plus disponible (ou vient d’être publiée : réessaie).');}
  const inserted=await db.query('INSERT INTO ldh2_collection(guild_id,user_id,card_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING card_id',[guildId,i.user.id,row.card_id]);
  if(!inserted.rowCount){await db.query('ROLLBACK');return i.editReply('Tu possèdes déjà cette carte ! Elle reste disponible pour un autre membre.');}
  await db.query('UPDATE ldh2_drops SET winner_id=$2,won_at=now() WHERE id=$1',[id,i.user.id]);await db.query('COMMIT');
 }catch(e){await db.query('ROLLBACK').catch(()=>{});throw e;}finally{db.release();}
 try{const p=render(byId.get(row.card_id),id,{winner:i.user.id});await i.message.edit({embeds:p.embeds,components:p.components,...noMentions});}catch(e){console.warn('LDH : carte attribuée, édition du message impossible',e.message);}
 return i.editReply(`🎉 Tu as remporté **${code(row.card_id)} — ${byId.get(row.card_id).title}** ! Retrouve-la dans /cartes.`);
}
async function owned(user){return new Set((await pool.query('SELECT card_id FROM ldh2_collection WHERE guild_id=$1 AND user_id=$2',[guildId,user])).rows.map(r=>r.card_id));}
function collectionText(cards,have){return cards.map(c=>`${have.has(c.id)?'✅':'🔒'} **${code(c.id)}** · ${c.title}`).join('\n');}
async function handle(i){
 if(i.isButton()&&i.customId.startsWith('ldh2:claim:'))return claim(i,i.customId.slice('ldh2:claim:'.length));
 if(!i.isChatInputCommand())return i.reply({content:'Ce bouton appartient à l’ancienne collection. Le jeu a changé !',flags:E,...noMentions});
 if(i.commandName==='cartes-admin'){
  if(i.user.id!==process.env.OWNER_ID)return i.reply({content:'Commande réservée au propriétaire du bot.',flags:E,...noMentions});
  await i.deferReply({flags:E});const sub=i.options.getSubcommand();
  if(sub==='test')return i.editReply(render(chooseCard(catalogue),'preview',{preview:true}));
  if(sub==='configurer-salon'){const c=i.options.getChannel('salon',true);await getChannel(c.id);await pool.query('UPDATE ldh2_config SET channel_id=$2 WHERE guild_id=$1',[guildId,c.id]);return i.editReply(`✅ Les prochaines apparitions auront lieu dans <#${c.id}>. Une publication déjà tentée conserve son salon pour éviter les doublons.`);}
  if(sub==='pause'||sub==='reprise'){await pool.query('UPDATE ldh2_config SET paused=$2 WHERE guild_id=$1',[guildId,sub==='pause']);if(sub==='reprise')void tick();return i.editReply(sub==='pause'?'⏸️ Apparitions suspendues. La carte déjà publiée reste récupérable.':'▶️ Apparitions réactivées.');}
  if(sub==='drop'){const r=await runDrop(true);return i.editReply(r.published?'✅ Carte du jour publiée. Aucune deuxième apparition aujourd’hui.':r.already?'La carte du jour a déjà été publiée.':r.paused?'Le jeu est en pause.': 'Une opération est déjà en cours. Réessaie.');}
  const c=await config();const d=(await pool.query('SELECT message_id,winner_id FROM ldh2_drops WHERE guild_id=$1 AND day=$2',[guildId,parisDay()])).rows[0];let access='OK';try{const channel=await getChannel(c.channel_id);if(!channel.permissionsFor?.(channel.guild?.members?.me||client.user)?.has(['ViewChannel','SendMessages','EmbedLinks','AttachFiles','ReadMessageHistory']))access='Permissions de publication ou historique manquantes';}catch(e){access=e.message;}
  return i.editReply(`Salon : <#${c.channel_id}>\nAccès : ${access}\nÉtat : ${c.paused?'en pause':'actif'}\nCatalogue : ${catalogue.length} cartes\nAujourd’hui : ${d?.winner_id?'remportée':d?.message_id?'publiée':'pas encore publiée'}\nL’heure reste secrète.`);
 }
 await i.deferReply({flags:E});
 if(i.commandName==='regles')return i.editReply('👑 **Les Drôles de Légendes**\nUne carte par jour dans le salon de partage, à une heure aléatoire sur 24 h (Paris). Le premier membre qui ne la possède pas et clique la remporte. Les cartes peuvent revenir ; pas de doublon dans un même album. Une carte non gagnée reste disponible jusqu’à la prochaine apparition. Pas de boosters. /cartes · /collection · /classement-cartes · /carte.');
 if(i.commandName==='carte'){const c=byId.get(i.options.getInteger('numero',true));if(!c)return i.editReply('Numéro de carte inconnu.');const p=render(c,'preview',{preview:true});p.embeds[0].setTitle(`🃏 ${code(c.id)} — ${c.title}`).setDescription('Visuel du catalogue : aucune carte attribuée.');return i.editReply(p);}
 if(i.commandName==='classement-cartes'){const r=await pool.query('SELECT user_id,count(*)::int AS total FROM ldh2_collection WHERE guild_id=$1 GROUP BY user_id ORDER BY total DESC,user_id LIMIT 20',[guildId]);return i.editReply({content:'🏆 **Classement des collectionneurs**\n'+(r.rows.map((v,j)=>`${j+1}. <@${v.user_id}> — **${v.total}/${catalogue.length}**`).join('\n')||'Personne n’a encore remporté de carte !'),...noMentions});}
 const have=await owned(i.user.id);const heading=`👑 **${have.size}/${catalogue.length} cartes — ${Math.round(100*have.size/catalogue.length)} %**`;
 if(i.commandName==='profil')return i.editReply(`${heading}\nIl te reste ${catalogue.length-have.size} carte(s) à découvrir.`);
 const cards=i.commandName==='cartes'?catalogue.filter(c=>have.has(c.id)):catalogue;
 return i.editReply(`${heading}\n${collectionText(cards,have)||'Ta collection est vide. Guette la prochaine apparition !'}\n\nUtilise /carte numero pour voir un visuel.`);
}
module.exports={commands,handles,init,start,handle};
