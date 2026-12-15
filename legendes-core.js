'use strict';
const {randomInt}=require('node:crypto');
const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'});
function parisDay(t=Date.now()) {const p=Object.fromEntries(fmt.formatToParts(new Date(t)).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`;}
function dayBounds(day){
 const utc=Date.parse(day+'T00:00:00Z');
 if(!Number.isFinite(utc))throw Error('Jour invalide');
 let start=utc-4*3600000;while(parisDay(start)!==day&&start<utc+4*3600000)start+=60000;
 if(parisDay(start)!==day)throw Error('Jour invalide');
 let end=start+22*3600000;while(parisDay(end)===day)end+=60000;
 return [start,end];
}
function chooseTime(now=Date.now(),rng=randomInt){const [start,end]=dayBounds(parisDay(now));const first=Math.min(end-1,Math.max(start,now));return first+rng(end-first);}
function chooseCard(cards,rng=randomInt){if(!cards.length)throw Error('Catalogue vide');return cards[rng(cards.length)];}
module.exports={parisDay,dayBounds,chooseTime,chooseCard};
