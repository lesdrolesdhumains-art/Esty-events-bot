'use strict';
const t=require('node:test'),A=require('node:assert/strict'),Module=require('node:module');
class Builder{
 constructor(){this.data={options:[]};}
 setName(x){this.data.name=x;return this;}setDescription(x){this.data.description=x;return this;}setRequired(x){this.data.required=x;return this;}
 setDMPermission(){return this;}setMinValue(){return this;}setMaxValue(){return this;}setMaxLength(){return this;}addChoices(){return this;}addChannelTypes(){return this;}
 toJSON(){return {...this.data,options:this.data.options.map(x=>x.toJSON())};}
}
for(const k of ['Subcommand','SubcommandGroup','StringOption','RoleOption','UserOption','BooleanOption','IntegerOption','ChannelOption','AttachmentOption'])Builder.prototype['add'+k]=function(fn){const b=new Builder();b.data.type=k;fn(b);this.data.options.push(b);return this;};
const old=Module._load;Module._load=function(x,...args){if(x==='discord.js')return {SlashCommandBuilder:Builder,ChannelType:{GuildText:0,GuildAnnouncement:5},MessageFlags:{Ephemeral:64},ButtonStyle:{Primary:1,Secondary:2},TextInputStyle:{Paragraph:2}};return old.call(this,x,...args);};
const patch=require('../manoir-loader'),P=require('../pacte'),C=require('../pacte-core');
Module._load=old;
t('compatibilité module V6 : /manoir et /parler, aucun slash /tentation',()=>{A.deepEqual(patch.commands.map(x=>x.toJSON().name),['manoir','parler']);const cmd=patch.commands[0].toJSON();const verify=n=>{A.ok(n.options.length<=25,'Discord limite 25 options: '+n.name);const names=n.options.map(x=>x.name);A.equal(new Set(names).size,names.length);let seenOptional=false;for(const child of n.options){if(child.type?.endsWith('Option')){if(!child.required)seenOptional=true;else A.equal(seenOptional,false,'Required après optionnel '+n.name);}verify(child);}};verify(cmd);A.equal(typeof patch.init,'function');A.equal(typeof patch.handle,'function');A.equal(patch.handles({isChatInputCommand:()=>true,commandName:'manoir'}),true);A.equal(!!patch.handles({isChatInputCommand:()=>true,commandName:'tentation'}),false);});
t('rappel 10 min avant, aucun rappel en pause, pas de spam',()=>{const s=C.fresh();s.status='jeu';s.date='2026-12-29';s.day=1;s.rounds=[{day:1,date:s.date,missions:{},answers:{}}];A.equal(P.reminderPlan(s,new Date('2026-12-29T06:49:00Z')),null);let p=P.reminderPlan(s,new Date('2026-12-29T06:50:00Z'));A.equal(p.command,'/manoir jour reveil');s.reminders[p.key]=Date.parse('2026-12-29T06:50:00Z');A.equal(P.reminderPlan(s,new Date('2026-12-29T06:55:00Z')),null);p=P.reminderPlan(s,new Date('2026-12-29T07:05:00Z'));A.equal(p.relance,true);s.paused=true;A.equal(P.reminderPlan(s,new Date('2026-12-29T07:20:00Z')),null);});
t('rappel du prochain réveil après nuit clôturée',()=>{const s=C.fresh();s.status='jeu';s.date='2026-12-30';s.step=6;s.rounds=[{night:{mode:'repos'}}];A.equal(P.reminderPlan(s,new Date('2026-12-30T22:30:00Z')),null);A.equal(P.reminderPlan(s,new Date('2026-12-31T06:50:00Z')).command,'/manoir jour reveil');});
