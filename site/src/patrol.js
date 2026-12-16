// SPDX-License-Identifier: Apache-2.0
// Flight decisions are deterministic. All steering and collision use simulation time.
import {add,subtract,scale,clamp} from '../vendor/vanillajs/modules/math/index.js';
import {moveAndSlideAABB} from '../vendor/vanillajs/modules/collision/index.js';
import {pylons,terrain,HALF} from './world.js';
import {sweptBoxCandidates} from './broadphase.js';

export const nests=[[-15,100],[28,74],[-45,8],[46,-32],[-32,-92],[18,-132]];
const boxes=pylons.map(p=>p.box), extents=[1.35,1.7,1.35];
const roles=['Scout','Flanker','Guard'];
export function enemyPose(index,time){
  const [x,z]=nests[index],phase=time*.53+index*1.7;
  const px=x+Math.sin(phase)*32,pz=z+Math.cos(phase*.8)*18;
  return [px,terrain(px,pz).height+13+Math.sin(time*.85+index)*5,pz];
}
export function sentry(_,index){
  const position=enemyPose(index,0);
  return {id:'enemy-'+index,index,role:roles[index%3],mode:'Patrol',position,previous:[...position],
    velocity:[0,0,0],health:100,cooldown:3+index*.4,contact:null,until:0};
}

export function fly(game,e,dt,lineClear){
  if(e.health<=0)return;
  const t=game.time,i=e.index,role=i%3,[x,y,z]=e.position;
  const home=nests[i],p=game.player.previous;
  const homeDistance=Math.hypot(p[0]-home[0],p[2]-home[1]);
  // Stagger sight updates. A pilot behind a ridge leaves only a fading last contact.
  if(!game.training && (game.ticks+i*2)%12===1){
    if(homeDistance<[148,132,100][role] && lineClear([x,y+1.7,z],add(p,[0,1,0]))){
      e.contact=[...p];
      e.until=t+2.5;
    } else if(t>=e.until)e.contact=null;
  }
  const patrol=enemyPose(i,t+1);
  let dx=patrol[0]-x,dz=patrol[2]-z;
  e.mode='Patrol';
  if(e.contact){
    const a=e.contact[0]-x,b=e.contact[2]-z,d=Math.hypot(a,b)||1;
    const range=[26,42,54][role];
    const radial=clamp((d-range)*.9,-16,20);
    const side=(i%2?1:-1)*[11,17,10][role];
    dx=(a*radial-b*side)/d;dz=(b*radial+a*side)/d;
    e.mode=d>range+14?'Pursue':d<range-10?'Break':'Orbit';
  }
  // Separate neighbours using the same start-of-tick snapshot for every pilot.
  for(const other of game.enemies){
    if(other===e||other.health<=0)continue;
    const a=x-other.previous[0],b=z-other.previous[2],d=Math.hypot(a,b);
    if(d>0&&d<12){dx+=a*(12-d)/d;dz+=b*(12-d)/d;}
  }
  const factor=Math.min(1,(game.training?13:[21,23,16][role])/Math.max(.01,Math.hypot(dx,dz)));
  dx*=factor;dz*=factor;
  const floor=terrain(x,z).height;
  const ahead=terrain(x+dx*.5,z+dz*.5).height;
  let altitude=Math.max(floor,ahead)+13+5*Math.sin(t*.95+i);
  if(e.contact)altitude+=clamp((e.contact[1]-floor)*.4,0,22);
  // Rise early over towers. Sweeping the full body still handles side contact.
  for(const box of boxes){
    const cx=box.min[0]+3,cz=box.min[2]+3;
    if(Math.hypot(x-cx,z-cz)<21)altitude=Math.max(altitude,box.max[1]+5);
  }
  const target=[dx,clamp((altitude-y)*2,-16,19),dz],blend=1-Math.exp(-4*dt);
  const velocity=e.velocity.map((v,k)=>v+(target[k]-v)*blend);
  const center=[x,y+1.7,z],candidates=sweptBoxCandidates(center,scale(velocity,dt),extents,boxes);
  const result=moveAndSlideAABB(center,velocity,dt,extents,candidates);
  const next=add(result.position,[0,-1.7,0]);
  for(const k of [0,2])next[k]=clamp(next[k],-HALF+5,HALF-5);
  next[1]=Math.max(next[1],terrain(next[0],next[2]).height+4);
  e.position=next;
  e.velocity=scale(subtract(next,e.previous),1/dt);
  e.cooldown=Math.max(0,e.cooldown-dt);
}
