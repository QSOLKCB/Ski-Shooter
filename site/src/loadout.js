// SPDX-License-Identifier: Apache-2.0
// Game-specific energy projectiles. Travel, guide, feedback and HUD share this table.
export const loadout=Object.freeze([
  {name:'Disc Launcher',sound:'fire',speed:135,delay:.62,damage:100,life:4,color:[.35,1,.93],hint:'Splash · disc jumps'},
  {name:'Pulse Weaver',sound:'pulse',speed:205,delay:.105,damage:18,life:1.2,color:[.25,.78,1],hint:'Continuous stream'},
  {name:'Prism Fan',sound:'prism',speed:152,delay:.54,damage:29,life:.52,color:[1,.45,.91],hint:'Five shards · close range'},
  {name:'Star Lance',sound:'lance',speed:390,delay:1.12,damage:110,life:1.5,color:[1,.83,.29],hint:'Long range · slow recharge'},
].map(w=>Object.freeze({...w,color:Object.freeze(w.color)})));

export function volley(player,look){
  const {yaw,pitch,slot}=player;
  const forward=look(yaw,pitch);
  if(slot!==2)return [forward];
  const right=[Math.cos(yaw),0,-Math.sin(yaw)];
  const up=[Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),Math.cos(yaw)*Math.sin(pitch)];
  const offset=(axis,k)=>forward.map((v,i)=>v+axis[i]*k);
  return [forward,offset(right,.052),offset(right,-.052),offset(up,.052),offset(up,-.052)];
}
