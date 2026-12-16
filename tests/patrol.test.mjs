// SPDX-License-Identifier: Apache-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,stepGame,aimLead,fire} from '../site/src/game.js';
import {pylons,terrain,HALF} from '../site/src/world.js';
import {packLevel} from '../site/src/gear.js';
import {loadout} from '../site/src/loadout.js';

for(const training of [true,false])test(`six mobile pilots stay clear of the terrain and pylons, training=${training}`,()=>{
  const g=createGame(training),starts=g.enemies.map(e=>e.position);
  const travel=starts.map(()=>0),modes=new Set();
  for(let i=0;i<2400;i++){
    stepGame(g,{});
    for(const e of g.enemies){
      const [x,y,z]=e.position,[sx,,sz]=starts[e.index];
      travel[e.index]=Math.max(travel[e.index],Math.hypot(x-sx,z-sz));
      modes.add(e.mode);
      assert.ok(Math.max(Math.abs(x),Math.abs(z))<=HALF-5&&y>=terrain(x,z).height+4);
      for(const {box:{min,max}} of pylons){
        assert.ok(x+1.35<=min[0]||x-1.35>=max[0]||z+1.35<=min[2]||z-1.35>=max[2]||y>=max[1]||y+3.4<=min[1]);
      }
    }
  }
  assert.ok(travel.every(d=>d>20),travel.join(', '));
  if(training)assert.deepEqual([...modes],['Patrol']);
  else assert.ok(modes.has('Pursue')&&modes.has('Orbit'));
});
test('contact expires after losing sight, a defeated bot stays put and replay is stable',()=>{
  function run(){
    const g=createGame(false),[scout,flanker]=g.enemies;
    stepGame(g,{});assert.ok(scout.contact);
    const last=scout.contact,stop=flanker.position;
    g.player.position=[180,90,-180];flanker.health=0;
    for(let i=0;i<120;i++)stepGame(g,{});
    assert.deepEqual(scout.contact,last);
    for(let i=0;i<240;i++)stepGame(g,{});
    assert.equal(scout.contact,null);assert.equal(scout.mode,'Patrol');
    assert.deepEqual(flanker.position,stop);
    return g;
  }
  assert.deepEqual(run(),run());
});
test('slot selection retains shot identity and cannot cancel recovery',()=>{
  const g=createGame(true);g.player.pitch=.75;
  stepGame(g,{fire:true,slot:3});
  stepGame(g,{fire:true,slot:1});
  assert.equal(g.player.slot,1);assert.equal(g.shotsFired,1);assert.equal(g.shots[0].slot,3);
  for(const slot of [-1,1.2,4,NaN])stepGame(g,{slot});
  assert.equal(g.player.slot,1);
  for(let i=0;i<150;i++)stepGame(g,{fire:true});
  assert.ok(g.shotsFired>2);
});
test('fan reserves five slots atomically with one audio cue',()=>{
  const g=createGame(true);g.player.pitch=.8;
  for(let i=0;i<92;i++)fire(g,[0,120,0],[0,1,0]);
  stepGame(g,{slot:2,fire:true});
  assert.equal(g.shots.length,92);assert.equal(g.player.cooldown,0);
  g.shots.pop();stepGame(g,{fire:true});
  assert.equal(g.shots.length,96);
  assert.equal(new Set(g.shots.slice(-5).map(s=>s.velocity.join())).size,5);
  assert.deepEqual(g.events,[{type:'fire',sound:'prism'}]);
});
test('only discs can launch the player, and the guide respects projectile lifetime',()=>{
  for(const slot of [1,2,3]){
    const g=createGame(false);g.player.pitch=-1.45;
    stepGame(g,{fire:true,slot});for(let i=0;i<8;i++)stepGame(g,{});
    assert.ok(g.effects.length);assert.equal(g.player.health,100);assert.equal(g.player.grounded,true);
  }
  const guide=w=>aimLead([0,0,0],[0,0,-90],[5,0,0],[0,0,0],w.speed,w.life);
  assert.equal(guide(loadout[2]),null);
  assert.ok(guide(loadout[1])[0]>guide(loadout[3])[0]);
});
test('pack detail uses hysteresis and simulation ticks',()=>{
  const state={level:0,changed:-16};
  const results=[[90,0],[96,0],[60,15],[83,16],[74,17],[100,18]].map(([d,t])=>packLevel(state,d,t));
  assert.deepEqual(results,[0,1,1,1,0,0]);
});
