'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const {SlashCommandBuilder,ChannelType,MessageFlags,AttachmentBuilder,EmbedBuilder,ActionRowBuilder,ButtonBuilder,ButtonStyle}=require('discord.js');
const {parisDay,slotBounds,chooseSlotTime,chooseCard,chooseBalancedCard,MIN_GAP}=require('./legendes-core');
// Compatible avec les fichiers à la racine ou dans cards/.
const cardDirs=[__dirname,path.join(__dirname,'cards')];
const cataloguePath=cardDirs.map(dir=>path.join(dir,'catalogue.json')).find(file=>fs.existsSync(file));
if(!cataloguePath)throw Error('catalogue.json introuvable : ajoute-le à côté de cartes.js ou dans cards/.');
// Le catalogue historique conserve les identifiants et titres des cartes déjà gagnées.
// Les nouveaux PNG LDH_023_Titre.png, etc. sont détectés au démarrage.
function loadCatalogue(dirs, catalogueFile){
 const base=JSON.parse(fs.readFileSync(catalogueFile,'utf8'));
 if(!Array.isArray(base))throw Error('catalogue.json : tableau attendu.');
 const entries=new Map();
 for(const c of base){
  if(!Number.isInteger(c.id)||c.id<1||c.id>2147483647||typeof c.title!=='string'||typeof c.file!=='string'||path.basename(c.file)!==c.file)throw Error('Entrée invalide dans catalogue.json');
  if(entries.has(c.id))throw Error('ID dupliqué dans catalogue.json : '+c.id);
  entries.set(c.id,c);
 }
 for(const dir of dirs){
  if(!fs.existsSync(dir))continue;
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
   if(!entry.isFile())continue;
   const file=entry.name;
   const match=/^LDH_(\d{3,10})_([\p{L}\p{M}\p{N}_ -]{1,120})\.png$/iu.exec(file);
   if(!match)continue;
   const id=Number(match[1]);
   if(!Number.isInteger(id)||id<1||id>2147483647)continue;
   const previous=entries.get(id);
   if(previous){
    if(previous.file!==file)throw Error(`Deux fichiers utilisent le numéro LDH-${String(id).padStart(3,'0')} : ${previous.file} et ${file}. Renomme uniquement la nouvelle carte.`);
    continue;
   }
   const title=match[2].replace(/_/g,' ').replace(/\s+/g,' ').trim();
   if(!title)continue;
   const fd=fs.openSync(path.join(dir,file),'r');
   try{
    const signature=Buffer.alloc(8);
    const read=fs.readSync(fd,signature,0,8,0);
    if(read!==8||signature.toString('hex')!=='89504e470d0a1a0a')throw Error('Ce fichier doit être une vraie image PNG : '+file);
   }finally{fs.closeSync(fd);}
   entries.set(id,{id,title,file});
  }
 }
 return [...entries.values()].sort((a,b)=>a.id-b.id);
}
const catalogue=loadCatalogue(cardDirs,cataloguePath);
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
 .addSubcommand(s=>s.setName('drop').setDescription('Avancer la prochaine carte dans son créneau (écart 8 h minimum)'))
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
 // Migration additive : les lignes existantes deviennent le créneau 1.
 // Ne touche ni aux albums ni aux gagnants, et reste idempotente.
 const migration=await pool.connect();
 try{
  await migration.query('BEGIN');
  await migration.query("SELECT pg_advisory_xact_lock(hashtextextended('ldh2:migration:slots',0))");
  await migration.query(`ALTER TABLE ldh2_drops ADD COLUMN IF NOT EXISTS slot SMALLINT NOT NULL DEFAULT 1;
   ALTER TABLE ldh2_drops ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;
   DO $$ DECLARE pk text; n integer; BEGIN
    SELECT conname, cardinality(conkey) INTO pk,n FROM pg_constraint WHERE conrelid='ldh2_drops'::regclass AND contype='p';
    IF n=2 THEN EXECUTE format('ALTER TABLE ldh2_drops DROP CONSTRAINT %I',pk); pk:=NULL; END IF;
    IF pk IS NULL THEN ALTER TABLE ldh2_drops ADD PRIMARY KEY(guild_id,day,slot); END IF;
   END $$;
   UPDATE ldh2_drops SET published_at=COALESCE(attempted_at,planned_at)
    WHERE published_at IS NULL AND message_id IS NOT NULL;`);
  await migration.query('COMMIT');
 }catch(e){await migration.query('ROLLBACK').catch(()=>{});throw e;}finally{migration.release();}
 await pool.query('INSERT INTO ldh2_config(guild_id,channel_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[guildId,process.env.LDH_SHARE_CHANNEL_ID||DEFAULT_CHANNEL]);
 console.log(`✅ Les Drôles de Légendes : tables prêtes, ${catalogue.length} cartes.`);
}
async function withLock(fn){const db=await pool.connect();let locked=false;try{const r=await db.query('SELECT pg_try_advisory_lock(hashtextextended($1, 0)) AS locked',[`ldh2:${guildId}`]);locked=r.rows[0]?.locked===true;if(!locked)return {busy:true};return await fn(db);}finally{try{if(locked)await db.query('SELECT pg_advisory_unlock(hashtextextended($1, 0))',[`ldh2:${guildId}`]);}finally{db.release();}}}
async function config(db=pool){return (await db.query('SELECT * FROM ldh2_config WHERE guild_id=$1',[guildId])).rows[0];}
async function getChannel(id){const c=await client.channels.fetch(id);if(!c||c.guildId!==guildId||!c.isTextBased()||typeof c.send!=='function')throw Error('Salon de partage inaccessible ou hors serveur.');return c;}
async function lastPublished(db){
 const r=await db.query('SELECT MAX(COALESCE(published_at,attempted_at,planned_at)) AS last FROM ldh2_drops WHERE guild_id=$1 AND message_id IS NOT NULL',[guildId]);
 return r.rows[0]?.last?new Date(r.rows[0].last).getTime():null;
}
async function nextBalancedCard(db){
 const r=await db.query(`SELECT card_id,count(*)::int AS total,
  MAX(COALESCE(published_at,attempted_at,planned_at)) AS last_at
  FROM ldh2_drops WHERE guild_id=$1 AND message_id IS NOT NULL
  GROUP BY card_id ORDER BY last_at DESC,card_id`,[guildId]);
 return chooseBalancedCard(catalogue,r.rows);
}
async function getToday(db,now=Date.now()){
 const day=parisDay(now);
 const rows=(await db.query('SELECT * FROM ldh2_drops WHERE guild_id=$1 AND day=$2 ORDER BY slot',[guildId,day])).rows;
 const last=await lastPublished(db);
 for(const slot of [1,2]){
  const old=rows.find(d=>Number(d.slot)===slot);
  const [start,end]=slotBounds(day,slot);
  if(old){
   // Legacy planned time may be anywhere in the day. Do not alter a
   // published or already attempted drop; only reschedule untouched plans.
   if(!old.message_id&&!old.attempted_at&&!old.expired&&(new Date(old.planned_at).getTime()<start||new Date(old.planned_at).getTime()>=end)){
    const plan=chooseSlotTime(day,slot,now,last);
    await db.query('UPDATE ldh2_drops SET planned_at=$2,expired=$3 WHERE id=$1',[old.id,new Date(plan??start),plan===null]);
   }
   continue;
  }
  const plan=chooseSlotTime(day,slot,now,last);
  const used=rows.map(d=>d.card_id);
  const available=catalogue.filter(c=>!used.includes(c.id));
  const card=chooseCard(available.length?available:catalogue);
  const r=await db.query('INSERT INTO ldh2_drops(guild_id,day,slot,id,card_id,planned_at,expired) VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT(guild_id,day,slot) DO NOTHING RETURNING *',[guildId,day,slot,randomUUID(),card.id,new Date(plan??start),plan===null]);
  if(r.rows[0])rows.push(r.rows[0]);
 }
 return (await db.query('SELECT * FROM ldh2_drops WHERE guild_id=$1 AND day=$2 ORDER BY slot',[guildId,day])).rows;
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
 const old=await db.query('UPDATE ldh2_drops SET expired=TRUE WHERE guild_id=$1 AND (day<$2 OR (day=$2 AND slot<$3)) AND NOT expired AND winner_id IS NULL AND message_id IS NOT NULL RETURNING *',[guildId,drop.day,drop.slot]);
 for(const row of old.rows){try{const c=await getChannel(row.channel_id);const m=await c.messages.fetch(row.message_id);await m.edit({components:render(byId.get(row.card_id),row.id,{expired:true}).components,...noMentions});}catch(e){console.warn('LDH : ancien bouton non modifiable',e.message);}}
}
async function runDrop(force=false){return withLock(async db=>{
 const cfg=await config(db);if(!cfg||cfg.paused)return {paused:true};
 const rows=await getToday(db);
 const latest=rows.filter(d=>d.message_id).at(-1);
 if(latest)await closePrevious(db,latest);
 let last=await lastPublished(db);
 for(let drop of rows){
  if(drop.message_id||drop.expired)continue;
  const [start,end]=slotBounds(drop.day,Number(drop.slot));
  let now=Date.now();
  // First recover uncertain posts, even if the original time window ended.
  let message,channel;
  if(drop.attempted_at){channel=await getChannel(drop.channel_id||cfg.channel_id);message=await recover(channel,drop);}
  if(!message){
   now=Date.now();
   if(now>=end||(last!==null&&last+MIN_GAP>=end)){
    await db.query('UPDATE ldh2_drops SET expired=TRUE WHERE id=$1 AND message_id IS NULL',[drop.id]);
    continue;
   }
   if(now<start||(last!==null&&now-last<MIN_GAP)||(!force&&!drop.attempted_at&&new Date(drop.planned_at).getTime()>now))return {waiting:true};
   if(drop.day!==parisDay(now))return {waiting:true};
   channel??=await getChannel(drop.channel_id||cfg.channel_id);
   const permissions=channel.permissionsFor?.(channel.guild?.members?.me||client.user);
   if(!permissions?.has(['ViewChannel','SendMessages','EmbedLinks','AttachFiles','ReadMessageHistory']))throw Error('Permissions manquantes : voir salon, envoyer messages, intégrer liens, joindre fichiers et lire historique.');
   // Decide the actual card only at the first publication attempt. A planned
   // card is provisional; an attempted card is immutable for safe recovery.
   if(!drop.attempted_at){
    const card=await nextBalancedCard(db);
    // The history query may have crossed a slot boundary: do not mark a late attempt.
    now=Date.now();
    if(now>=end||drop.day!==parisDay(now))return {waiting:true};
    drop=(await db.query('UPDATE ldh2_drops SET attempted_at=now(),channel_id=$2,card_id=$3 WHERE id=$1 RETURNING *',[drop.id,channel.id,card.id])).rows[0];
   }
   now=Date.now();
   if(now>=end||drop.day!==parisDay(now))return {waiting:true};
   message=await channel.send({...render(byId.get(drop.card_id),drop.id),nonce:drop.id.replace(/-/g,'').slice(0,25),enforceNonce:true});
  }
  await db.query('UPDATE ldh2_drops SET message_id=$2,channel_id=$3,published_at=$4 WHERE id=$1',[drop.id,message.id,channel.id,new Date(message.createdTimestamp||Date.now())]);
  await closePrevious(db,drop);console.log(`🃏 LDH : apparition ${code(drop.card_id)} (${drop.day}, créneau ${drop.slot})`);return {published:true};
 }
 return {already:true};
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
  if(sub==='drop'){const r=await runDrop(true);return i.editReply(r.published?'✅ Carte publiée. La prochaine respectera les créneaux et l’écart minimum de 8 h.':r.already?'Plus de créneau disponible aujourd’hui.':r.paused?'Le jeu est en pause.': r.waiting?'La prochaine carte doit attendre son créneau et l’écart minimum de 8 h.':'Une opération est déjà en cours. Réessaie.');}
  const c=await config();const d=(await pool.query('SELECT message_id,winner_id,expired FROM ldh2_drops WHERE guild_id=$1 AND day=$2 ORDER BY slot',[guildId,parisDay()])).rows;let access='OK';try{const channel=await getChannel(c.channel_id);if(!channel.permissionsFor?.(channel.guild?.members?.me||client.user)?.has(['ViewChannel','SendMessages','EmbedLinks','AttachFiles','ReadMessageHistory']))access='Permissions de publication ou historique manquantes';}catch(e){access=e.message;}
  return i.editReply(`Salon : <#${c.channel_id}>\nAccès : ${access}\nÉtat : ${c.paused?'en pause':'actif'}\nCatalogue : ${catalogue.length} cartes\nAujourd’hui : ${d.filter(x=>x.message_id).length}/2 publiées, ${d.filter(x=>x.winner_id).length} remportée(s)\nL’heure reste secrète.`);
 }
 await i.deferReply({flags:E});
 if(i.commandName==='regles')return i.editReply('👑 **Les Drôles de Légendes**\nDeux apparitions par jour dans le salon de partage, à des heures aléatoires (Paris), séparées d’au moins 8 heures. Si une panne ou une pause empêche un créneau, il n’est pas rattrapé. Le premier membre qui ne la possède pas et clique la remporte. Les cartes les moins apparues sont prioritaires, avec un tirage au hasard entre elles lorsqu’elles sont à égalité. Une même carte ne sort pas deux fois de suite si une autre est disponible. Les cartes peuvent revenir ; pas de doublon dans un même album. Une carte non gagnée reste disponible jusqu’à la prochaine apparition. Pas de boosters. /cartes · /collection · /classement-cartes · /carte.');
 if(i.commandName==='carte'){const c=byId.get(i.options.getInteger('numero',true));if(!c)return i.editReply('Numéro de carte inconnu.');const p=render(c,'preview',{preview:true});p.embeds[0].setTitle(`🃏 ${code(c.id)} — ${c.title}`).setDescription('Visuel du catalogue : aucune carte attribuée.');return i.editReply(p);}
 if(i.commandName==='classement-cartes'){const r=await pool.query('SELECT user_id,count(*)::int AS total FROM ldh2_collection WHERE guild_id=$1 GROUP BY user_id ORDER BY total DESC,user_id LIMIT 20',[guildId]);return i.editReply({content:'🏆 **Classement des collectionneurs**\n'+(r.rows.map((v,j)=>`${j+1}. <@${v.user_id}> — **${v.total}/${catalogue.length}**`).join('\n')||'Personne n’a encore remporté de carte !'),...noMentions});}
 const have=await owned(i.user.id);const heading=`👑 **${have.size}/${catalogue.length} cartes — ${Math.round(100*have.size/catalogue.length)} %**`;
 if(i.commandName==='profil')return i.editReply(`${heading}\nIl te reste ${catalogue.length-have.size} carte(s) à découvrir.`);
 const cards=i.commandName==='cartes'?catalogue.filter(c=>have.has(c.id)):catalogue;
 // Discord limite le texte d'un message à 2000 caractères. Découpe les albums longs.
 const lines=collectionText(cards,have).split('\n').filter(Boolean);
 if(!lines.length)lines.push('Ta collection est vide. Guette la prochaine apparition !');
 const pages=[];let page=heading;
 for(const line of lines){if(page.length+line.length+1>1800){pages.push(page);page=heading;}page+='\n'+line;}
 pages.push(page);
 for(let j=0;j<pages.length;j++){
  const content=pages[j]+(pages.length>1?`\n\nPage ${j+1}/${pages.length}`:'')+'\nUtilise /carte numero pour voir un visuel.';
  if(j===0)await i.editReply({content,...noMentions});else await i.followUp({content,flags:E,...noMentions});
 }
}
module.exports={commands,handles,init,start,handle};
