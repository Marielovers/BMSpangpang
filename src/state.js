import {CONFIG as C,POSITIONS,SUFFIX,AREAS} from './config.js';
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const rand=(a,b)=>a+Math.random()*(b-a), mix=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t);
const vars={top:['var11','var12','var13','var14X','var14Y','topwave'],bottom:['var4','var5','var6X','var6Y','var7X','var7Y','var8X','var8Y','var9','var10','bottomwave'],side:['var1','sidebolX','sidebolY','var2','var3X','var3Y','sidewave']};
const newActor=char=>({char,shy:0,tear:0,damage:0,rain:0,smile:0,brow:{y:0,angle:0,form:0},mouthOpen:0,voiceLevel:null,voiceMix:0,voiceMouth:0,eyeSmileClose:0,eyeSmileHold:0,eyeSmileCheck:0,eyeSmileCooldown:0,otherAnger:0,voiceReady:0,leftxno:0,rightxno:0,energy:0,period:C.breath.normalPeriod,phase:Math.random()*Math.PI*2,surprise:0,surpriseFrom:0,surpriseTime:Infinity,surpriseRecovery:null,blinkTime:rand(C.face.blinkMin,C.face.blinkMax),blinkAge:-1});
const newSlot=()=>({visible:true,values:{},springs:{},tweens:{},head:{x:0,y:0,z:0},idle:{x:0,y:0,z:0,target:{x:0,y:0,z:0},remaining:0},blend:0,topHold:0});
export class Game {
 constructor(){this.reset();}
 reset(){this.actors=Object.fromEntries(POSITIONS.map(p=>[p,newActor(C.initial[p])]));this.slots=Object.fromEntries(POSITIONS.map(p=>[p,newSlot()]));this.active=null;this.voiceEvents=[];this.effectEvents=[];this.time=0;}
 setChar(p,char){if(this.actors[p].char===char)return;this.cancel();this.actors[p]=newActor(char);this.transition(p);}
 visible(p,on){if(this.active?.area.position===p)this.cancel();this.slots[p].visible=on;}
 restore(){this.cancel();const old=Object.values(this.actors);const used=new Set();this.actors=Object.fromEntries(POSITIONS.map(p=>{const ch=C.initial[p];const actor=old.find(a=>a.char===ch&&!used.has(a))||newActor(ch);used.add(actor);return [p,actor];}));for(const p of POSITIONS){this.slots[p].visible=true;this.transition(p);}}
 value(p,k){return this.slots[p].values[k]??0;}
 set(p,k,v){const s=this.slots[p];delete s.springs[k];delete s.tweens[k];s.values[k]=v;}
 spring(p,k,target=0){const s=this.slots[p];delete s.tweens[k];s.springs[k]={target,v:0};}
 tween(p,k,to,duration){const s=this.slots[p];delete s.springs[k];s.tweens[k]={from:this.value(p,k),to,duration,age:0};}
 pulse(p,k){const s=this.slots[p];delete s.springs[k];s.tweens[k]={from:this.value(p,k),to:1,duration:C.clickRise,age:0,then:{to:0,duration:C.clickFall}};}
 transition(p){const s=this.slots[p];s.values={};s.springs={};s.tweens={};s.head={x:0,y:0,z:0};s.topHold=0;s.values[p+'wave']=C.swapWave;this.spring(p,p+'wave');if(p==='bottom'){this.set(p,'var4',-1);this.set(p,'var5',1);this.tween(p,'var4',0,C.swapTransition);this.tween(p,'var5',0,C.swapTransition);}}
 swap(a,b){this.cancel();[this.actors[a],this.actors[b]]=[this.actors[b],this.actors[a]];this.transition(a);this.transition(b);if((a==='top'||b==='top')&&this.slots.top.visible)this.emitVoice(this.actors.top,'DeckSetting',true);}
 affect(p,area,amount){const a=this.actors[p];a.shy=clamp(a.shy+area.shy*amount);}
 setVoiceLevel(actor,level){actor.voiceLevel=level===null?null:clamp(level);}
 drainEffects(){return this.effectEvents.splice(0);}
 emitEffect(area){if(area.effect)this.effectEvents.push(area.effect);}
 drainVoices(){return this.voiceEvents.splice(0);}
 emitVoice(actor,type,priority=false){if(!type||(!priority&&this.time<actor.voiceReady))return false;actor.voiceReady=this.time+C.social.voiceCooldown;this.voiceEvents.push({actor,type,priority});return true;}
 interactionVoice(p,type){if(!type||!this.slots[p].visible)return;const a=this.actors[p];if(type==='Anger'){a.smile=clamp(a.smile-C.social.laughLoss,C.social.moodMin,C.social.moodMax);a.otherAnger=0;if(!this.emitVoice(a,type))return;for(const q of POSITIONS){if(q===p||!this.slots[q].visible)continue;const b=this.actors[q];b.smile=clamp(b.smile+C.social.laughGain,C.social.moodMin,C.social.moodMax);b.otherAnger++;if(b.otherAnger>=C.social.pleasureStreak&&this.time>=b.voiceReady&&Math.random()<C.social.pleasureChance)this.emitVoice(b,'Pleasure');}}else this.emitVoice(a,type);}
 react(p,area){const a=this.actors[p];if(area.surprise){a.surpriseFrom=a.surprise;a.surpriseTime=0;a.surpriseRecovery=null;if(a.eyeSmileHold>0||a.eyeSmileClose>0)a.eyeSmileCooldown=C.social.laughEyes.cooldown;a.eyeSmileHold=0;a.eyeSmileClose=0;}if(area.tear&&Math.random()<C.tearChance)a.tear=1;if(area.damage&&Math.random()<C.damageChance)a.damage=1;if(area.counter)a[area.counter]=clamp(a[area.counter]+C.counterStep,0,C.counterMax);a.energy=clamp(a.energy+C.breath.clickBoost);if(p==='top')this.slots[p].topHold=C.idle.topTurnHold;}
 allowed(id){const a=AREAS[id];return !!a&&(a.kind==='swap'?a.pair.some(p=>this.slots[p].visible):this.slots[a.position].visible);}
 begin(id,x,y,w,h){const area=AREAS[id];if(!this.allowed(id))return false;this.cancel();if(area.kind==='swap'){this.swap(...area.pair);return true;}const p=area.position;if(area.kind==='click'){this.react(p,area);this.affect(p,area,C.shyClick);this.pulse(p,area.param);this.emitEffect(area);this.interactionVoice(p,area.voice);return true;}if(area.kind==='stage'&&this.value(p,'var11')>=1.999)return true;const base=Object.fromEntries(Object.keys(area.axes||{}).map(k=>[k,area.fixed?this.value(p,k):0]));for(const k of Object.keys(base))this.set(p,k,base[k]);this.active={area,id,x,y,w:Math.max(1,w),h:Math.max(1,h),base,moved:false,moving:0,lastX:x,lastY:y,reacted:false,nextVoice:0};return true;}
 move(x,y){const d=this.active;if(!d)return;const {area,p:unused}=d,p=area.position;const dx=x-d.x,dy=y-d.y;if(Math.hypot(dx,dy)<(area.pet?C.pet.deadzone:C.drag.deadzone)&&!d.moved)return;if(!d.moved){if(area.pet){this.set(p,area.param,0);d.reacted=true;}this.interactionVoice(p,area.dragVoice||area.voice);d.nextVoice=this.time+rand(C.social.dragVoiceMin,C.social.dragVoiceMax);}d.moved=true;if(Math.hypot(x-d.lastX,y-d.lastY)>0.5)d.moving=0.15;d.lastX=x;d.lastY=y;const nx=clamp(dx/(d.w*C.drag.x),-1,1),ny=clamp(-dy/(d.h*C.drag.y),-1,1);for(const [k,axis] of Object.entries(area.axes||{})){const unit=axis==='x'?nx:axis==='y'?ny:Math.max(0,ny);const range=area.fixed||axis==='up'?1:30;this.set(p,k,clamp(d.base[k]+unit*range,axis==='up'?0:-range,range));}const s=this.slots[p];if(area.pet){this.set(p,'petX',nx*C.pet.headX);this.set(p,'petY',ny*C.pet.headY);this.set(p,'petZ',nx*C.pet.headZ);}if(area.head==='xy'){s.head.x=nx*C.drag.headRange;s.head.y=ny*C.drag.headRange;}if(area.head==='left'){s.head.x=Math.min(0,nx)*C.drag.headRange;s.head.z=s.head.x;}if(p==='top')s.topHold=C.idle.topTurnHold;}
 end(commitClick=true){const d=this.active;if(!d)return;this.active=null;const {area}=d,p=area.position;if(area.kind==='hybrid'&&!d.moved){if(!commitClick)return;this.react(p,area);this.affect(p,{...area,shy:-1},C.shyClick);this.pulse(p,area.param);this.emitEffect(area);this.interactionVoice(p,area.voice);return;}if(area.pet&&d.moved){for(const k of ['petX','petY','petZ'])this.spring(p,k);return;}if(area.kind==='stage'){this.tween(p,'var11',this.value(p,'var11')>=0.999?2:0,C.stageTransition);}else if(!area.fixed){for(const k of Object.keys(area.axes||{}))this.spring(p,k);} }
 cancel(){this.end(false);}
 tick(dt){dt=clamp(dt,0,0.05);this.time+=dt;for(const p of POSITIONS){const s=this.slots[p],a=this.actors[p],d=this.active?.area.position===p?this.active:null;for(const [k,t] of Object.entries(s.tweens)){t.age+=dt;let f=clamp(t.age/t.duration);s.values[k]=mix(t.from,t.to,smooth(f));if(f===1){if(t.then)s.tweens[k]={from:t.to,...t.then,age:0};else delete s.tweens[k];}}for(const [k,b] of Object.entries(s.springs)){let x=this.value(p,k);const steps=Math.max(1,Math.ceil(dt/0.008));for(let i=0;i<steps;i++){const h=dt/steps;b.v+=(-C.spring.stiffness*(x-b.target)-C.spring.damping*b.v)*h;x+=b.v*h;}s.values[k]=x;if(Math.abs(x-b.target)<C.spring.epsilon&&Math.abs(b.v)<0.01){s.values[k]=b.target;delete s.springs[k];}}
 if(d?.moved&&d.moving>0){if(this.time>=d.nextVoice){this.interactionVoice(p,d.area.dragVoice||d.area.voice);d.nextVoice=this.time+rand(C.social.dragVoiceMin,C.social.dragVoiceMax);}this.affect(p,d.area,C.shyDragPerSecond*dt);if(d.area.rain)a.rain=clamp(a.rain+C.rainPerSecond*dt);a.energy=clamp(a.energy+C.breath.dragBoostPerSecond*dt);d.moving-=dt;}else a.energy=clamp(a.energy-dt/C.breath.recoverySeconds);
 // Smooth the actor's mood brows independently of its slot. Surprise is layered
 // at parameter output, so it follows the existing closed-eye recovery exactly.
 const bc=C.brow, mood=clamp(a.smile,-1,1), browTarget=mood<0?bc.unhappy:bc.happy;
 for(const k of ['y','angle','form']){
   const target=clamp(browTarget[k]*Math.abs(mood),-1,1);
   a.brow[k]=mix(a.brow[k],target,1-Math.exp(-dt/Math.max(.001,bc.smoothingSeconds)));
   if(Math.abs(a.brow[k]-target)<.001)a.brow[k]=target;
 }
 // Mouth opening follows the actor's laughter, independently of voice playback.
 const lm=C.social.laughMouth;
 const mouthTarget=lm.maxOpen*smooth(clamp((a.smile-lm.closedBelow)/Math.max(0.001,lm.fullAbove-lm.closedBelow)));
 const mouthSeconds=mouthTarget>a.mouthOpen?lm.openSeconds:lm.closeSeconds;
 a.mouthOpen=mix(a.mouthOpen,mouthTarget,1-Math.exp(-dt/Math.max(0.001,mouthSeconds)));
 if(Math.abs(a.mouthOpen-mouthTarget)<0.001)a.mouthOpen=mouthTarget;
 // Speech overrides the steady laugh mouth only while an actual voice is playing.
 const lip=C.audio.lipSync, speaking=a.voiceLevel!==null;
 const unhappiness=clamp(-a.smile);
 const speechScale=mix(1,lip.unhappyOpenScale,unhappiness);
 const speechTarget=speaking?clamp(lip.silenceOpen+a.voiceLevel*lip.gain)*speechScale:0;
 a.voiceMouth=mix(a.voiceMouth,speechTarget,1-Math.exp(-dt/(speechTarget>a.voiceMouth?lip.attack:lip.release)));
 a.voiceMix=mix(a.voiceMix,speaking?1:0,1-Math.exp(-dt/(speaking?lip.attack:lip.release)));
 if(!speaking&&a.voiceMix<.001){a.voiceMix=0;a.voiceMouth=0;}
 // Long closed-eye smiles: chance and duration scale with laughter.
 const le=C.social.laughEyes, intensity=clamp((a.smile-le.threshold)/(1-le.threshold));
 // Cooldown begins when the hold ends, but only counts down after reopening.
 if(a.eyeSmileHold<=0&&a.eyeSmileClose===0)a.eyeSmileCooldown=Math.max(0,a.eyeSmileCooldown-dt);
 if(a.surprise>0||Number.isFinite(a.surpriseTime)||a.surpriseRecovery||intensity<=0){if(a.eyeSmileHold>0)a.eyeSmileCooldown=le.cooldown;a.eyeSmileHold=0;a.eyeSmileCheck=le.checkInterval;}
 else if(a.eyeSmileHold>0){a.eyeSmileHold=Math.max(0,a.eyeSmileHold-dt);a.eyeSmileHold=Math.min(a.eyeSmileHold,mix(le.minHold,le.maxHold,intensity));if(a.eyeSmileHold===0){a.eyeSmileCooldown=le.cooldown;a.eyeSmileCheck=0;}}
 else if(a.eyeSmileClose===0&&a.eyeSmileCooldown<=0&&(a.eyeSmileCheck-=dt)<=0){a.eyeSmileCheck=le.checkInterval;if(Math.random()<le.maxChance*intensity)a.eyeSmileHold=mix(le.minHold,le.maxHold,intensity)*rand(.85,1);}
 const eyeTarget=a.eyeSmileHold>0?1:0;
 a.eyeSmileClose=mix(a.eyeSmileClose,eyeTarget,1-Math.exp(-dt/le.transition));
 if(Math.abs(a.eyeSmileClose-eyeTarget)<.015)a.eyeSmileClose=eyeTarget;

 a.period=mix(a.period,mix(C.breath.normalPeriod,C.breath.fastPeriod,a.energy),1-Math.exp(-C.breath.smoothing*dt));a.phase=(a.phase+dt*2*Math.PI/a.period)%(2*Math.PI);
 // Keep the expression until the eyes are fully shut. Each phase has its own
 // frame, so even a slow render cannot skip the closed-eye expression change.
 if(a.surpriseRecovery){
   const r=a.surpriseRecovery,b=C.surpriseBlink;r.age+=dt;
   if(r.phase==='close'){
     r.eye=mix(r.fromEye,0,smooth(clamp(r.age/b.close)));
     if(r.age>=b.close){r.phase='closed';r.age=0;r.eye=0;}
   }else if(r.phase==='closed'){
     r.eye=0;a.surprise=1-clamp(r.age/C.surpriseFall);
     if(r.age>=Math.max(b.closed,C.surpriseFall)){a.surprise=0;r.phase='open';r.age=0;}
   }else{
     r.eye=smooth(clamp(r.age/b.open));
     if(r.age>=b.open){a.surpriseRecovery=null;a.blinkAge=-1;a.blinkTime=rand(C.face.blinkMin,C.face.blinkMax);}
   }
 }else if(Number.isFinite(a.surpriseTime)){
   a.surpriseTime+=dt;
   if(a.surpriseTime<C.surpriseRise)a.surprise=mix(a.surpriseFrom,1,clamp(a.surpriseTime/C.surpriseRise));
   else a.surprise=1;
   if(a.surpriseTime>=C.surpriseRise+C.surpriseHold){
     const eye=a.blinkAge<0?1:1-Math.sin(Math.PI*clamp(a.blinkAge/C.face.blinkDuration))**2;
     a.surpriseRecovery={phase:'close',age:0,eye,fromEye:eye};a.surpriseTime=Infinity;
   }
 }
 if(a.blinkAge>=0){a.blinkAge+=dt;if(a.blinkAge>=C.face.blinkDuration){a.blinkAge=-1; a.blinkTime=rand(C.face.blinkMin,C.face.blinkMax)*mix(1,C.face.smileBlinkFactor,clamp(a.smile))*mix(1,C.face.cryBlinkFactor,1-clamp(-a.smile));}}else if((a.blinkTime-=dt)<=0)a.blinkAge=0;
 s.idle.remaining-=dt;if(s.idle.remaining<=0){s.idle.remaining=rand(C.idle.minInterval,C.idle.maxInterval);for(const axis of ['x','y','z'])s.idle.target[axis]=rand(-C.idle.amplitude[axis],C.idle.amplitude[axis]);}for(const axis of ['x','y','z']){s.idle[axis]=mix(s.idle[axis],s.idle.target[axis],1-Math.exp(-C.idle.smoothing*dt));if(!d)s.head[axis]=mix(s.head[axis],0,1-Math.exp(-C.idle.interactionBlend*dt));}s.blend=mix(s.blend,d?1:0,1-Math.exp(-C.idle.interactionBlend*dt));s.topHold=Math.max(0,s.topHold-dt);
 }}
 parameters(){const out={};for(const p of POSITIONS){const s=this.slots[p],a=this.actors[p],suffix=SUFFIX[p];out[p]=+s.visible;for(const ch of ['A','B','C'])out['sideset'+ch+suffix]=+(a.char===ch);for(const k of vars[p])out[k]=this.value(p,k);for(const k of ['shy','damage','tear','rain','surprise'])out[k+suffix]=a[k];for(const axis of ['x','y','z'])out['ParamAngle'+axis.toUpperCase()+suffix]=clamp(s.idle[axis]*(1-s.blend)+s.head[axis]+(p==='side'?this.value(p,'pet'+axis.toUpperCase()):0)+(p==='top'&&axis==='x'?C.drag.topTurn*Math.min(1,s.topHold/0.25):0),-30,30);out['ParamBreath'+suffix]=(1-Math.cos(a.phase))/2;let eye=a.blinkAge<0?1:1-Math.sin(Math.PI*clamp(a.blinkAge/C.face.blinkDuration))**2;if(a.surpriseRecovery)eye=a.surpriseRecovery.eye;else if(!Number.isFinite(a.surpriseTime)&&a.surprise===0)eye*=1-a.eyeSmileClose;eye=clamp(eye*(1-0.15*clamp(a.smile)));for(const side of p==='top'?['R']:['L','R']){out['ParamEye'+side+'Open'+suffix]=eye;out['ParamEye'+side+'Smile'+suffix]=a.surprise>0?clamp(a.smile):Math.max(clamp(a.smile),a.eyeSmileClose);for(const [key,id] of [['y','Y'],['angle','Angle'],['form','Form']])out['ParamBrow'+side+id+suffix]=clamp(mix(a.brow[key],C.brow.surprise[key],clamp(a.surprise)),-1,1);}out['ParamMouthForm'+suffix]=clamp(a.smile,-1,1);out['ParamMouthOpenY'+suffix]=clamp(mix(a.mouthOpen,a.voiceMouth,a.voiceMix));if(p==='top'){out.leftxno=a.leftxno;out.rightxno=a.rightxno;}}return out;}
}
