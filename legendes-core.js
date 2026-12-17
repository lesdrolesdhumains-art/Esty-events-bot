'use strict';
const {randomInt}=require('node:crypto');
const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'});
const hourFmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const MIN_GAP=8*3600000;
const WINDOWS={1:[7,11],2:[19,23]};
const cachedBounds=new Map();
function parisDay(t=Date.now()){const p=Object.fromEntries(fmt.formatToParts(new Date(t)).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`;}
function dayBounds(day){
 const utc=Date.parse(day+'T00:00:00Z');
 if(!Number.isFinite(utc))throw Error('Jour invalide');
 let start=utc-4*3600000;while(parisDay(start)!==day&&start<utc+4*3600000)start+=60000;
 if(parisDay(start)!==day)throw Error('Jour invalide');
 let end=start+22*3600000;while(parisDay(end)===day)end+=60000;
 return [start,end];
}
function slotBounds(day,slot){
 if(!Object.hasOwn(WINDOWS,slot))throw Error('Créneau invalide');
 const key=day+':'+slot;if(cachedBounds.has(key))return [...cachedBounds.get(key)];
 const [start,end]=dayBounds(day),[a,b]=WINDOWS[slot];
 function at(h){for(let t=start;t<end;t+=60000){if(hourFmt.format(new Date(t))===String(h).padStart(2,'0')+':00')return t;}throw Error('Heure locale introuvable');}
 const result=[at(a),at(b)];if(cachedBounds.size>=16)cachedBounds.clear();cachedBounds.set(key,result);return [...result];
}
// Never schedule two drops as catch-up after downtime, or less than eight actual hours apart.
function chooseSlotTime(day,slot,now=Date.now(),last=undefined,rng=randomInt){
 const [start,end]=slotBounds(day,slot),first=Math.max(start,now,last==null?start:last+MIN_GAP);
 if(first>=end)return null;
 return first+rng(end-first);
}
// Keep the previous helper available for compatibility with the earlier test suite.
function chooseTime(now=Date.now(),rng=randomInt){const [start,end]=dayBounds(parisDay(now));const first=Math.min(end-1,Math.max(start,now));return first+rng(end-first);}
function chooseCard(cards,rng=randomInt){if(!cards.length)throw Error('Catalogue vide');return cards[rng(cards.length)];}
module.exports={parisDay,dayBounds,slotBounds,chooseTime,chooseSlotTime,chooseCard,MIN_GAP};
