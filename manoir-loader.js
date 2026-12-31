'use strict';
// Point de raccordement V7 : Le Pacte des Ombres et la commande /parler conservée.
const {SlashCommandBuilder,ChannelType,MessageFlags,ActionRowBuilder,ModalBuilder,TextInputBuilder,TextInputStyle}=require('discord.js');
const pacte=require('./pacte');
const predictions=require('./predictions');
const E=MessageFlags.Ephemeral,no={allowedMentions:{parse:[]}},fail=(ok,msg)=>{if(!ok)throw Error(msg);};
let client,guild,owner;
const parler=new SlashCommandBuilder().setName('parler').setDescription('Propriétaire : faire parler La Maîtresse du Jeu').setDMPermission(false)
 .addChannelOption(o=>o.setName('salon').setDescription('Salon de destination (par défaut : ce salon)').addChannelTypes(ChannelType.GuildText,ChannelType.GuildAnnouncement))
 .addStringOption(o=>o.setName('message').setDescription('Message à publier (laisser vide pour ouvrir un formulaire)').setMaxLength(2000))
 .addBooleanOption(o=>o.setName('mentions').setDescription('Autoriser les notifications @membre, @rôle et @everyone (non par défaut)'));
function isParler(i){return (i.isChatInputCommand()&&i.commandName==='parler')||(i.isModalSubmit?.()&&i.customId?.startsWith('ldhparler:'));}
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

const commands=[...pacte.commands,parler,predictions.command];
function handles(i){return pacte.handles(i)||isParler(i)||predictions.handles(i);}
async function init(db,bot){client=bot;guild=process.env.GUILD_ID;owner=process.env.OWNER_ID;await pacte.init(db,bot);}
async function handle(i){
 if(pacte.handles(i))return pacte.handle(i);
 if(i.guildId&&i.guildId!==guild)return;
 try{
  if(predictions.handles(i))return await predictions.handle(i);
  return await handleParler(i);
 }catch(e){const p={content:'❌ '+String(e.message).slice(0,1000),...no};try{if(i.deferred||i.replied)await i.editReply(p);else await i.reply({...p,...(i.guildId?{flags:E}:{})});}catch{}}
}
module.exports={commands,handles,init,handle};
