// SPDX-License-Identifier: Apache-2.0
// Original procedural equipment, in local display coordinates. No collision authority.
import {boxVertices} from '../vendor/vanillajs/modules/render-webgl/index.js';
import {loadout} from './loadout.js';

const charcoal=[.095,.14,.18],steel=[.35,.46,.52],shell=[.72,.79,.80],ink=[.04,.065,.095];
const gold=[1,.56,.14],white=[.94,1,1];
function parts(){
  const data=[];
  function box(x,y,z,w,h,d,color){data.push(...boxVertices([x,y,z],[w,h,d],color));}
  // Faceted housings, with alternating material tones along the visible bevel.
  function collar(x,y,z,r,d,col,n=12){
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
      const point=(t,depth)=>[x+r*Math.cos(t),y+r*Math.sin(t),depth];
      const vertices=[point(a,z),point(b,z),point(b,z-d),point(a,z-d),[x,y,z]];
      const light=.60+.35*Math.sin(a)-.12*Math.cos(a);
      for(const j of [0,1,2,0,2,3,0,1,4])data.push(...vertices[j],...col.map(v=>v*(j===4?.6:light)));
    }
  }
  return {box,collar,data};
}

export function equipment(slot){
  const {box,collar,data}=parts(),accent=loadout[slot].color;
  collar(0,0,.03,.143,.38,charcoal);
  collar(0,0,.01,.148,.045,steel);
  for(let i=0;i<4;i++)box(-.139,0,-.065-i*.054,.013,.086,.026,i===3?gold:accent);
  if(slot===1){
    for(const x of [-.075,.075]){
      collar(x,.036,-.27,.079,.47,steel,8);
      for(let i=0;i<6;i++)collar(x,.036,-.32-i*.06,.084,.028,ink,8);
      box(x,.12,-.51,.02,.012,.35,accent);
    }
    box(0,.015,-.195,.19,.275,.15,shell);
    box(0,.152,-.2,.11,.013,.105,ink);
    box(0,.16,-.2,.068,.009,.055,accent);
  }else if(slot===2){
    collar(0,0,-.2,.167,.25,steel,8);
    for(const [x,y] of [[-.13,.03],[.13,.03],[0,.13],[0,-.13],[0,0]]){
      collar(x,y,-.36,.066,.29,charcoal,6);
      collar(x,y,-.44,.072,.065,accent,6);
      collar(x,y,-.53,.078,.08,shell,6);
    }
    for(const x of [-.15,.15]){
      box(x,.05,-.28,.06,.22,.14,shell);
      box(x,.165,-.28,.04,.01,.1,accent);
    }
  }else{
    collar(0,.012,-.22,.075,.84,ink);
    for(const x of [-.097,.097]){
      box(x,.032,-.62,.052,.12,.86,steel);
      box(x,.102,-.62,.024,.022,.80,accent);
      box(x,.033,-1,.075,.17,.08,charcoal);
    }
    collar(0,.145,-.056,.078,.36,charcoal);
    collar(0,.145,-.046,.065,.012,steel);
    collar(0,.145,-.041,.052,.008,[.15,.37,.42]);
    box(0,.145,-.038,.063,.004,.01,accent);
    box(0,.145,-.038,.004,.063,.01,accent);
  }
  return data;
}

export function flightPack(detailed){
  const {box,data}=parts();
  for(const side of [-1,1]){
    box(side*1.19,1.84,.12,.52,.82,.41,charcoal);
    box(side*1.25,1.86,.12,.58,.17,.47,gold);
    box(side*1.24,1.19,.12,.27,.5,.29,white);
    if(detailed){
      box(side*1.05,2.37,.12,.35,.54,.36,steel);
      box(side*1.42,2.45,.12,.10,1.25,.29,ink);
      box(side*1.42,3.04,.12,.13,.17,.32,gold);
      for(let i=0;i<3;i++)box(side*1.26,1.36+.11*i,.12,.46,.06,.43,steel);
    }
  }
  return data;
}

// Adapted from FOUNDRY foundry/lod-policy.js selectLOD. Two resident meshes,
// 75/95 metre hysteresis. Dwell uses simulation ticks so paused redraws are stable.
export function packLevel(state,distance,tick){
  if(tick-state.changed>=16 && (state.level?distance<75:distance>95)){
    state.level=1-state.level;
    state.changed=tick;
  }
  return state.level;
}
