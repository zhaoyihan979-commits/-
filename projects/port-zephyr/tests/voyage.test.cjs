'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../web/voyage.js');
const quiet = () => {};
const pass = (s,i) => V.pass(s,i,quiet);
const at = (s,i,speed=0,dt=.1) => V.fly(s,V.ports[i][1],speed,dt,quiet);
const reload = s => V.parse(JSON.stringify(s));

test('First gate and discoveries pay once. Swapping owned ships is free', () => {
  const s = V.initial();
  assert.equal(V.buy(s,1),false);
  pass(s,0); pass(s,0);
  assert.equal(V.funds(s),100);
  assert.ok(V.buy(s,1) && V.buy(s,0) && V.buy(s,1));
  assert.equal(V.funds(s),20);
  at(s,2); at(s,2); at(s,1);
  assert.equal(V.funds(s),70);
  assert.equal(V.buy(s,2),false);
  at(s,0);
  assert.ok(V.buy(s,2));
  assert.equal(V.funds(s),15);
  assert.deepEqual(reload(s),s);
});

test('Map pins clear on arrival. Discovery requires horizontal and vertical proximity', () => {
  const s = V.initial();
  const [x,y,z] = V.ports[2][1];
  s.pin=2;
  assert.equal(V.target(s,[0,0,0],[]).port,2);
  V.fly(s,[x+13,y,z],0,.1,quiet);
  V.fly(s,[x,y+11,z],0,.1,quiet);
  assert.deepEqual(s.seen,[]);
  at(s,2,25);
  assert.equal(s.pin,-1);
  assert.deepEqual(s.seen,[2]);
});

test('Delivery requires low speed, ordered stops and keeps cargo across reloads', () => {
  let s = V.initial();
  V.track(s,2);
  at(s,1); at(s,0,6);
  assert.equal(s.cargo,0);
  at(s,0,4);
  s.position=[...V.ports[0][1],1.2,2];
  s=reload(s);
  assert.equal(V.target(s,s.position,[]).port,1);
  at(s,1,5);
  assert.equal(s.cargo,1);
  at(s,1);
  assert.deepEqual(reload(s).done,[2]);
});

test('Hover resets on speed, leaving the area or switching objectives', () => {
  const s=V.initial();
  V.track(s,3);
  at(s,2,0,3); at(s,2,3);
  assert.equal(s.hold,0);
  at(s,2,0,3); at(s,1);
  assert.equal(s.hold,0);
  at(s,2,0,3); V.track(s,4); V.track(s,3);
  assert.equal(s.hold,0);
  at(s,2,2,4);
  assert.ok(reload(s).done.includes(3));
});

test('Night photo checks mission, location and light and pays only once', () => {
  const s=V.initial();
  const photo=(i,night)=>V.photo(s,V.ports[i][1],night,quiet);
  assert.equal(photo(7,true),false);
  V.track(s,4);
  assert.equal(photo(7,false),false);
  assert.equal(photo(6,true),false);
  assert.ok(photo(7,true));
  assert.equal(photo(7,true),false);
  assert.equal(V.funds(reload(s)),120);
});

test('Timed run allows previously collected gates, enforces order and resets on timeout', () => {
  let s=V.initial();
  V.track(s,6);
  pass(s,0);pass(s,2);
  assert.equal(s.race,1);
  at(s,0,0,35);
  assert.equal(s.race,0);
  pass(s,0); at(s,0,0,8); pass(s,1);
  s=reload(s);
  assert.equal(s.left,27);
  at(s,0,0,12); pass(s,2);
  assert.equal(s.best,20);
  assert.equal(V.track(s,6),false);
  assert.ok(reload(s).done.includes(6));
});

test('All eight missions unlock the full fleet and repeatable rotating freight', () => {
  let s=V.initial();
  assert.equal(V.track(s,8),false);
  pass(s,0);
  for(let i=0;i<8;i++) at(s,i,15);
  at(s,0); at(s,1); at(s,2,0,4);
  V.photo(s,V.ports[7][1],true,quiet);
  for(let i=1;i<6;i++) pass(s,i);
  assert.equal(V.buy(s,4),false);
  pass(s,0); at(s,0,0,5); pass(s,1); at(s,0,0,8); pass(s,2);
  assert.equal(s.active,8);
  assert.equal(s.done.length,8);
  for(let i=1;i<5;i++) assert.ok(V.buy(s,i));
  const start=V.funds(s);
  for(let n=0;n<9;n++){
    const [a,b]=V.route(s);
    at(s,a); s=reload(s);
    assert.ok(s.loaded);
    at(s,b,7); assert.equal(s.orders,n);
    at(s,b); assert.equal(s.orders,n+1);
  }
  assert.equal(V.funds(reload(s)),start+540);
});

test('Invalid saves are rejected before replacing current progress', () => {
  for(const patch of [{version:1},{ship:4},{owned:[0,0]},{done:[7]},
    {seen:[1,1]},{rings:[9]},{active:8},{loaded:true},{orders:100},
    {position:[2,500,2,1,1]},{left:35},{cargo:2},{race:1}]){
    assert.throws(()=>reload({...V.initial(),...patch}));
  }
  assert.throws(()=>V.parse('{'));
});
