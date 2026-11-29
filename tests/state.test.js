import test from 'node:test';import assert from 'node:assert/strict';import {Game} from '../src/state.js';import {AREAS,CONFIG as C} from '../src/config.js';
const advance=(g,s)=>{for(let i=0;i<Math.ceil(s*120);i++)g.tick(1/120);};
test('initial positions, one-hot selection',()=>{const g=new Game(),p=g.parameters();assert.equal(p.sidesetA3,1);assert.equal(p.sidesetC2,1);assert.equal(p.sidesetB,1);assert.equal(p.top,1);});
test('swap preserves actor state, only changed slots reset',()=>{const g=new Game();g.actors.top.shy=.6;g.actors.top.damage=1;g.set('bottom','var4',.7);g.swap('top','side');assert.equal(g.actors.side.char,'A');assert.equal(g.actors.side.shy,.6);assert.equal(g.actors.side.damage,1);assert.equal(g.value('bottom','var4'),.7);assert.equal(g.value('top','topwave'),-30);assert.equal(g.value('side','sidewave'),-30);advance(g,3);assert.ok(Math.abs(g.value('top','topwave'))<.001);});
test('bottom swap transitions fixed variables',()=>{const g=new Game();g.swap('top','bottom');assert.equal(g.value('bottom','var4'),-1);assert.equal(g.value('bottom','var5'),1);advance(g,.6);assert.equal(g.value('bottom','var4'),0);});
test('drag springs and fixed drag',()=>{const g=new Game();g.begin('HitArea2',0,0,100,100);g.move(22,-22);assert.equal(g.value('side','sidebolX'),30);g.end();advance(g,3);assert.ok(Math.abs(g.value('side','sidebolX'))<.001);g.begin('HitArea5',0,0,100,100);g.move(11,0);g.end();advance(g,3);assert.equal(g.value('bottom','var4'),.5);});
test('var11 stage and counters',()=>{const g=new Game();g.begin('HitArea12',0,0,100,100);g.move(0,-22);g.end();advance(g,.6);assert.equal(g.value('top','var11'),2);g.begin('HitArea13',0,0,100,100);assert.equal(g.actors.top.leftxno,1);g.begin('HitArea14',0,0,100,100);assert.equal(g.actors.top.rightxno,1);});
test('hybrid hitarea3 click pulse, drag petting, hide and all combinations',()=>{const g=new Game();g.begin('HitArea3',0,0,100,100);g.end();advance(g,.11);assert.ok(g.value('side','var2')>.9);advance(g,1);assert.equal(g.value('side','var2'),0);const shy0=g.actors.side.shy;g.begin('HitArea3',0,0,100,100);g.move(15,-10);advance(g,.2);assert.ok(g.actors.side.shy>shy0);g.end();g.visible('side',false);assert.equal(g.allowed('HitArea3'),false);g.setChar('top','B');assert.equal(g.actors.top.char,'B');assert.notEqual(g.actors.top,g.actors.side);assert.equal(Object.keys(AREAS).length,17);});
test('idle motion and breathing independent',()=>{const g=new Game();advance(g,2);const p=g.parameters();assert.ok(Math.abs(p.ParamAngleX3)+Math.abs(p.ParamAngleY3)+Math.abs(p.ParamAngleZ3)>0);assert.notEqual(p.ParamBreath3,p.ParamBreath2);assert.ok(p.ParamBreath3>=0&&p.ParamBreath3<=1);});

test('swapped hitareas map to new pairs',()=>{assert.deepEqual(AREAS.HitArea16.pair,['top','bottom']);assert.deepEqual(AREAS.HitArea17.pair,['top','side']);});

// Surprise recovery must be invisible even at low frame rates, on all positions.
test('surprise disappears only with eyes completely closed',()=>{
 for(const dt of [1/120,1/60,1/30,.05])for(const [id,suffix] of [['HitArea3',''],['HitArea10','2'],['HitArea13','3']]){
  const g=new Game();g.begin(id,0,0,100,100);g.end();let previous=0,sawFull=false,sawHiddenFall=false;
  for(let t=0;t<1.4;t+=dt){g.tick(dt);const p=g.parameters(),v=p['surprise'+suffix],eye=p['ParamEyeROpen'+suffix];if(v===1)sawFull=true;if(v<previous){assert.equal(eye,0);if(suffix!=='3')assert.equal(p['ParamEyeLOpen'+suffix],0);sawHiddenFall=true;}previous=v;}
  assert.ok(sawFull&&sawHiddenFall);assert.equal(g.parameters()['surprise'+suffix],0);assert.ok(g.parameters()['ParamEyeROpen'+suffix]>.9);
 }
});
test('new surprise retriggers during recovery',()=>{const g=new Game();g.begin('HitArea13',0,0,100,100);advance(g,.69);assert.ok(g.actors.top.surpriseRecovery);g.begin('HitArea13',0,0,100,100);advance(g,.03);assert.equal(g.actors.top.surprise,1);assert.equal(g.actors.top.surpriseRecovery,null);advance(g,1);assert.equal(g.actors.top.surprise,0);});
test('surprise recovery follows actor on swap',()=>{const g=new Game();g.begin('HitArea13',0,0,100,100);advance(g,.69);g.swap('top','side');assert.ok(g.actors.side.surpriseRecovery);advance(g,1);assert.equal(g.actors.side.surprise,0);});

test('anger reduces victim laughter and increases visible witnesses only',()=>{
 const g=new Game();g.actors.top.smile=.5;g.visible('side',false);g.begin('HitArea13',0,0,100,100);assert.equal(g.actors.top.smile,.20);assert.equal(g.actors.bottom.smile,.20);assert.equal(g.actors.side.smile,0);assert.deepEqual(g.drainVoices().map(e=>e.type),['Anger']);g.begin('HitArea13',0,0,100,100);assert.equal(g.actors.bottom.smile,.20);assert.ok(Math.abs(g.actors.top.smile+.1)<1e-9);assert.equal(g.drainVoices().length,0);
});
test('pleasure requires consecutive other anger and resets on own anger',()=>{
 const g=new Game(),saved=Math.random;try{Math.random=()=>0;for(let i=0;i<2;i++){g.begin('HitArea13',0,0,100,100);assert.ok(!g.drainVoices().some(e=>e.type==='Pleasure'));advance(g,3);}g.begin('HitArea13',0,0,100,100);const ev=g.drainVoices();assert.equal(ev.filter(e=>e.type==='Pleasure').length,2);assert.ok(ev.filter(e=>e.type==='Pleasure').every(e=>e.actor!==g.actors.top));g.begin('HitArea10',0,0,100,100);assert.equal(g.actors.bottom.otherAnger,0);}finally{Math.random=saved;}
});
test('swap speaks only for incoming top and carries laughter state',()=>{
 const g=new Game();g.actors.bottom.smile=.4;g.actors.bottom.otherAnger=2;g.begin('HitArea16',0,0,100,100);const [e,...rest]=g.drainVoices();assert.equal(rest.length,0);assert.equal(e.type,'DeckSetting');assert.equal(e.actor,g.actors.top);assert.equal(e.actor.char,'C');assert.equal(e.actor.smile,.4);assert.equal(e.actor.otherAnger,2);g.begin('HitArea17',0,0,100,100);assert.equal(g.drainVoices()[0].actor.char,'B');
});
test('hybrid distinguishes click and drag voices, stationary drag does not repeat',()=>{
 const g=new Game();g.begin('HitArea3',0,0,100,100);assert.equal(g.drainVoices().length,0);g.end();assert.equal(g.drainVoices()[0].type,'Anger');advance(g,3);g.begin('HitArea3',0,0,100,100);g.move(10,0);assert.equal(g.drainVoices()[0].type,'Hmm');advance(g,5);assert.equal(g.drainVoices().length,0);g.end();assert.equal(g.drainVoices().length,0);
});

test('hit sounds occur on every click independently of voice cooldown',()=>{const g=new Game();for(const id of ['HitArea10','HitArea11','HitArea13','HitArea14']){g.begin(id,0,0,100,100);assert.deepEqual(g.drainEffects(),['slap']);g.begin(id,0,0,100,100);assert.deepEqual(g.drainEffects(),['slap']);}g.begin('HitArea3',0,0,100,100);assert.deepEqual(g.drainEffects(),[]);g.end();assert.deepEqual(g.drainEffects(),['thud']);g.begin('HitArea3',0,0,100,100);g.move(12,0);g.end();assert.deepEqual(g.drainEffects(),[]);g.begin('HitArea3',0,0,100,100);g.end(false);assert.deepEqual(g.drainEffects(),[]);});


test('HitArea3 model hit name matches game ID',async()=>{const {readFile}=await import('node:fs/promises');const m=JSON.parse(await readFile(new URL('../public/model/avatar.model3.json',import.meta.url),'utf8'));assert.equal(m.HitAreas.find(a=>a.Id==='HitArea3').Name,'HitArea3');});
test('petting uses head axes, never the knock parameter, returns elastically',()=>{const g=new Game();g.begin('HitArea3',0,0,100,100);g.move(-20,10);assert.equal(g.parameters().var2,0);assert.ok(g.parameters().ParamAngleX< -15);assert.equal(g.actors.side.surprise,0);assert.deepEqual(g.drainVoices().map(e=>e.type),['Hmm']);g.end();assert.deepEqual(g.drainEffects(),[]);assert.ok(g.slots.side.springs.petX);advance(g,3);assert.ok(Math.abs(g.value('side','petX'))<.001);});


test('laughter opens mouths progressively, stays open at high laughter, and closes at low laughter on all slots',()=>{
 const g=new Game();const slots=[['top','3'],['bottom','2'],['side','']];
 for(const [p] of slots)g.actors[p].smile=.50;
 advance(g,1);for(const [,suffix] of slots){const mouth=g.parameters()['ParamMouthOpenY'+suffix];assert.ok(mouth>.4&&mouth<.7);}
 for(const [p] of slots)g.actors[p].smile=.90;
 advance(g,1);for(const [,suffix] of slots)assert.equal(g.parameters()['ParamMouthOpenY'+suffix],1);
 advance(g,4);for(const [,suffix] of slots)assert.equal(g.parameters()['ParamMouthOpenY'+suffix],1);
 for(const [p] of slots)g.actors[p].smile=.10;
 advance(g,1);for(const [,suffix] of slots)assert.equal(g.parameters()['ParamMouthOpenY'+suffix],0);
});
test('laughter and mouth opening follow actor across swaps; repeated attacks quickly remove smile',()=>{
 const g=new Game();g.actors.top.smile=1;advance(g,1);g.swap('top','bottom');assert.equal(g.parameters().ParamMouthOpenY2,1);assert.equal(g.parameters().ParamMouthOpenY3,0);
 for(let i=0;i<3;i++)g.begin('HitArea10',0,0,100,100);
 assert.ok(g.actors.bottom.smile<=C.social.laughMouth.closedBelow);advance(g,1);assert.equal(g.parameters().ParamMouthOpenY2,0);
});

test('voice mouth follows actual audio level, restores laughter and follows the actor during swaps',()=>{
 const g=new Game(),a=g.actors.top;a.smile=1;advance(g,1);
 g.setVoiceLevel(a,0);advance(g,.35);assert.ok(g.parameters().ParamMouthOpenY3<.08);
 g.setVoiceLevel(a,.9);advance(g,.25);assert.ok(g.parameters().ParamMouthOpenY3>.9);
 g.swap('top','bottom');g.setVoiceLevel(a,.25);advance(g,.3);assert.ok(g.parameters().ParamMouthOpenY2>.25&&g.parameters().ParamMouthOpenY2<.45);
 g.setVoiceLevel(a,null);advance(g,.6);assert.equal(g.parameters().ParamMouthOpenY2,1);
});
test('high laughter gives longer closed-eye smiles, low laughter does not and surprise overrides them',()=>{
 const prev=Math.random;Math.random=()=>.01;
 try{const g=new Game();g.actors.top.smile=1;g.actors.bottom.smile=.5;g.actors.side.smile=.1;advance(g,.02);
 assert.ok(g.actors.top.eyeSmileHold>g.actors.bottom.eyeSmileHold);assert.equal(g.actors.side.eyeSmileHold,0);
 advance(g,.45);assert.equal(g.parameters().ParamEyeROpen3,0);assert.equal(g.parameters().ParamEyeRSmile3,1);
 g.begin('HitArea13',0,0,100,100);advance(g,.05);assert.equal(g.actors.top.eyeSmileHold,0);assert.equal(g.parameters().surprise3,1);assert.ok(g.parameters().ParamEyeROpen3>.8);
 }finally{Math.random=prev;}
});
test('all configured voice files have real lip-sync envelope samples',async()=>{
 const {VOICE_ENVELOPES}=await import('../src/voice-envelopes.js');const {sampleVoice}=await import('../src/audio.js');const paths=Object.values(C.audio.voices).flatMap(v=>Object.values(v).flat());assert.equal(paths.length,39);
 for(const path of paths){const values=VOICE_ENVELOPES[path];assert.ok(values.length>10);assert.ok(values.some(x=>x>.6));assert.ok(values.every(x=>x>=0&&x<=1));assert.ok(sampleVoice(path,.1)>=0);assert.equal(sampleVoice(path,100),0);}
});


test('eye smile waits for reopening and full cooldown before repeating, even at maximum laughter',()=>{
 const prev=Math.random;Math.random=()=>.01;
 try{const g=new Game(),a=g.actors.top;a.smile=1;advance(g,.02);assert.ok(a.eyeSmileHold>0);
 for(let i=0;i<600&&a.eyeSmileHold>0;i++)g.tick(1/120);
 assert.equal(a.eyeSmileHold,0);assert.equal(a.eyeSmileCooldown,C.social.laughEyes.cooldown);
 for(let i=0;i<600&&a.eyeSmileClose>0;i++)g.tick(1/120);
 assert.equal(a.eyeSmileClose,0);assert.equal(a.eyeSmileCooldown,C.social.laughEyes.cooldown);
 advance(g,1.95);assert.equal(a.eyeSmileHold,0);assert.ok(a.eyeSmileCooldown>0);
 advance(g,.1);assert.ok(a.eyeSmileHold>0);
 }finally{Math.random=prev;}
});
test('eye smile cooldown follows actor through swaps and does not block other actors',()=>{
 const prev=Math.random;Math.random=()=>.01;
 try{const g=new Game(),a=g.actors.top;a.smile=1;advance(g,.02);g.react('top',{surprise:true});assert.equal(a.eyeSmileCooldown,C.social.laughEyes.cooldown);g.swap('top','bottom');assert.equal(g.actors.bottom,a);g.actors.side.smile=1;advance(g,.8);assert.ok(g.actors.side.eyeSmileHold>0);assert.equal(a.eyeSmileHold,0);assert.ok(a.eyeSmileCooldown>0);
 }finally{Math.random=prev;}
});

test('var6 Anger and var7/var8 Hmm',()=>{for(const [id,type] of [['HitArea7','Anger'],['HitArea8','Hmm'],['HitArea9','Hmm']]){const g=new Game();g.begin(id,0,0,100,100);g.move(20,10);assert.equal(g.drainVoices()[0].type,type);assert.equal(g.actors.top.smile,type==='Anger'?.2:0);}});


test('signed mood crosses zero, clamps at both ends, and maps to mouth form on all positions',()=>{
 const g=new Game();for(const [p,suffix] of [['top','3'],['bottom','2'],['side','']]){
  for(let i=0;i<5;i++)g.interactionVoice(p,'Anger');
  assert.equal(g.actors[p].smile,-1);assert.equal(g.parameters()['ParamMouthForm'+suffix],-1);
  assert.equal(g.parameters()['ParamEyeRSmile'+suffix],0);
 }
 const a=g.actors.top;a.smile=-.4;g.actors.bottom.voiceReady=0;g.interactionVoice('bottom','Anger');assert.ok(Math.abs(a.smile+.2)<1e-9);
 g.swap('top','side');assert.equal(g.actors.side,a);assert.ok(Math.abs(g.parameters().ParamMouthForm+.2)<1e-9);
 g.actors.side.smile=.95;g.actors.bottom.voiceReady=0;g.interactionVoice('bottom','Anger');assert.equal(g.actors.side.smile,1);
});
test('unhappy voice articulation scales gradually with signed mood on all positions',()=>{
 const g=new Game();for(const [p,suffix] of [['top','3'],['bottom','2'],['side','']]){
  const a=g.actors[p];g.setVoiceLevel(a,1);for(const [m,target] of [[1,1],[0,1],[-.5,.625],[-1,.25]]){a.smile=m;advance(g,1);assert.ok(Math.abs(g.parameters()['ParamMouthOpenY'+suffix]-target)<.002);assert.equal(g.parameters()['ParamMouthForm'+suffix],m);}
  g.setVoiceLevel(a,null);advance(g,1);assert.equal(g.parameters()['ParamMouthOpenY'+suffix],0);
 }
});


test('mood brows settle at signed targets for every modeled eye and follow swaps',()=>{
 const g=new Game();for(const [p,suffix] of [['top','3'],['bottom','2'],['side','']]){
  for(const mood of [-1,-.5,0,.5,1]){
   g.actors[p].smile=mood;advance(g,1);const out=g.parameters();
   for(const side of p==='top'?['R']:['L','R']){
    const a=out['ParamBrow'+side+'Angle'+suffix], f=out['ParamBrow'+side+'Form'+suffix];
    assert.ok(Math.abs(a-(mood<0?.85*mood:.15*mood))<.002);
    assert.ok(Math.abs(f-(mood<0?.85*mood:.35*mood))<.002);
   }
  }
 }
 const a=g.actors.top;a.smile=-1;advance(g,1);g.swap('top','side');assert.equal(g.actors.side,a);assert.ok(g.parameters().ParamBrowRAngle<-.8);assert.ok(g.parameters().ParamBrowLAngle<-.8);
 assert.ok(!('ParamBrowLAngle3' in g.parameters()));
});
test('surprise lifts brows then returns to the current mood during recovery',()=>{
 const g=new Game();g.actors.side.smile=-.6;advance(g,1);g.begin('HitArea3',0,0,100,100);g.end();advance(g,.1);assert.ok(g.parameters().ParamBrowRY>.8);assert.ok(Math.abs(g.parameters().ParamBrowRAngle)<.01);advance(g,1.5);assert.ok(g.parameters().ParamBrowRY<.21);assert.ok(g.parameters().ParamBrowRAngle<-.7);
});
