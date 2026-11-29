// 모든 게임 튜닝 수치. 시간 단위: 초, 거리: 모델 화면 크기에 대한 비율.
export const CONFIG = {
  initial: {top:'A',bottom:'C',side:'B'},
  names:{A:'메죵',B:'사리',C:'베루'},
  shyClick:0.01, shyDragPerSecond:0.025, rainPerSecond:0.045,
  tearChance:0.10, damageChance:0.10, counterStep:1, counterMax:30,
  surpriseHold:0.60,surpriseRise:0.015,surpriseFall:0.015,
  surpriseBlink:{close:0.055,closed:0.045,open:0.09},
  clickRise:0.10,clickFall:0.80,stageTransition:0.50,swapTransition:0.50,
  spring:{stiffness:180,damping:12,epsilon:0.001},swapWave:-30,
  drag:{x:0.22,y:0.22,deadzone:3,headRange:24,topTurn:15},
  pet:{deadzone:6,headX:24,headY:18,headZ:12},
  idle:{amplitude:{x:7,y:5,z:4},minInterval:2.5,maxInterval:6.5,smoothing:1.7,interactionBlend:10,topTurnHold:0.65},
  breath:{normalPeriod:3.5,fastPeriod:1,recoverySeconds:15,clickBoost:0.13,dragBoostPerSecond:0.36,smoothing:2.5},
  face:{positiveStep:0.012,negativeStep:0.012,dragPerSecond:0.025,blinkMin:2.1,blinkMax:5.5,blinkDuration:0.19,smileBlinkFactor:0.60,cryBlinkFactor:1.65},
  // 눈썹: 기분 -1~1에 따라 기본값(0)에서 보간. 모델 방향에 따라 부호 조절 가능.
  brow:{happy:{y:0.15,angle:0.15,form:0.35},unhappy:{y:0.20,angle:-0.85,form:-0.85},surprise:{y:0.85,angle:0,form:0},smoothingSeconds:0.09},
  layout:{desktop:{scale:0.93,centerX:0.5,centerY:0.52},mobile:{scale:0.96,centerX:0.5,centerY:0.48},mobileBreakpoint:700,mobileMaxResolution:1.5,desktopMaxResolution:2},
  core:{local:'vendor/live2dcubismcore.min.js',official:'https://cubism.live2d.com/sdk-web/core/06/live2dcubismcore.min.js',timeout:12000},
  social:{laughGain:0.20,laughLoss:0.30,moodMin:-1,moodMax:1,
    laughMouth:{closedBelow:0.20,fullAbove:0.75,maxOpen:1,openSeconds:0.10,closeSeconds:0.07},
    laughEyes:{threshold:0.25,checkInterval:0.70,maxChance:0.92,minHold:0.35,maxHold:2.80,transition:0.08,cooldown:2.0},
    pleasureStreak:3,pleasureChance:0.30,voiceCooldown:2.6,dragVoiceMin:2.8,dragVoiceMax:4.0},
  audio:{lipSync:{gain:1.25,silenceOpen:0.03,attack:0.035,release:0.055,unhappyOpenScale:0.25},enabled:true,volume:0.55,effectVolume:0.45,effectMaxPolyphony:6,effects:{thud:['sfx_thud.wav'],slap:['sfx_slap1.wav','sfx_slap2.wav','sfx_slap3.wav']},bgmEnabled:true,bgmVolume:0.25,bgm:'BGM_CardRoom.wav',voices:{
  "A": {
    "Anger": [
      "Voice_Maison_Anger1.wav",
      "Voice_Maison_Anger3.wav",
      "Voice_Maison_Anger4.wav",
      "Voice_Maison_Anger5.wav"
    ],
    "DeckSetting": [
      "Voice_Maison_DeckSetting1.wav"
    ],
    "Hmm": [
      "Voice_Maison_Hmm1.wav",
      "Voice_Maison_Hmm2.wav",
      "Voice_Maison_Hmm3.wav"
    ],
    "Pleasure": [
      "Voice_Maison_Pleasure1.wav",
      "Voice_Maison_Pleasure2.wav",
      "Voice_Maison_Pleasure3.wav",
      "Voice_Maison_Pleasure4.wav",
      "Voice_Maison_Pleasure5.wav"
    ]
  },
  "B": {
    "Anger": [
      "Voice_Sari_Anger1.wav",
      "Voice_Sari_Anger2.wav",
      "Voice_Sari_Anger3.wav",
      "Voice_Sari_Anger4.wav",
      "Voice_Sari_Anger5.wav"
    ],
    "DeckSetting": [
      "Voice_Sari_DeckSetting2.wav"
    ],
    "Hmm": [
      "Voice_Sari_Hmm1.wav",
      "Voice_Sari_Hmm2.wav",
      "Voice_Sari_Hmm3.wav"
    ],
    "Pleasure": [
      "Voice_Sari_Pleasure1.wav",
      "Voice_Sari_Pleasure2.wav",
      "Voice_Sari_Pleasure3.wav",
      "Voice_Sari_Pleasure4.wav",
      "Voice_Sari_Pleasure5.wav"
    ]
  },
  "C": {
    "Anger": [
      "Voice_Veroo_Anger1.wav",
      "Voice_Veroo_Anger2.wav",
      "Voice_Veroo_Anger3.wav"
    ],
    "DeckSetting": [
      "Voice_Veroo_DeckSetting2.wav"
    ],
    "Hmm": [
      "Voice_Veroo_Hmm1.wav",
      "Voice_Veroo_Hmm2.wav",
      "Voice_Veroo_Hmm3.wav"
    ],
    "Pleasure": [
      "Voice_Veroo_Pleasure1.wav",
      "Voice_Veroo_Pleasure2.wav",
      "Voice_Veroo_Pleasure3.wav",
      "Voice_Veroo_Pleasure4.wav",
      "Voice_Veroo_Pleasure5.wav"
    ]
  }
}}
};
export const POSITIONS=['top','bottom','side'];
export const SUFFIX={top:'3',bottom:'2',side:''};
// Sheet1 / Sheet2. drag=드래그, click=클릭, stage=var11, swap=교환.
export const AREAS={
  HitArea1:{voice:'Anger',position:'side',kind:'drag',axes:{var1:'up'},shy:1,surprise:true,head:'left'},
  HitArea2:{voice:'Anger',position:'side',kind:'drag',axes:{sidebolX:'x',sidebolY:'y'},shy:-1,surprise:true,tear:true,head:'xy'},
  HitArea3:{effect:'thud',voice:'Anger',dragVoice:'Hmm',position:'side',kind:'hybrid',param:'var2',axes:{},shy:1,surprise:true,tear:true,pet:true},
  HitArea4:{voice:'Anger',position:'side',kind:'drag',axes:{var3X:'x',var3Y:'y'},shy:1},
  HitArea5:{voice:'Anger',position:'bottom',kind:'drag',axes:{var4:'x'},shy:1,fixed:true},
  HitArea6:{voice:'Anger',position:'bottom',kind:'drag',axes:{var5:'x'},shy:1,fixed:true},
  HitArea7:{voice:'Anger',position:'bottom',kind:'drag',axes:{var6X:'x',var6Y:'y'},shy:1,rain:true},
  HitArea8:{voice:'Hmm',position:'bottom',kind:'drag',axes:{var7X:'x',var7Y:'y'},shy:-1},
  HitArea9:{voice:'Hmm',position:'bottom',kind:'drag',axes:{var8X:'x',var8Y:'y'},shy:-1},
  HitArea10:{effect:'slap',voice:'Anger',position:'bottom',kind:'click',param:'var9',shy:-1,surprise:true,damage:true},
  HitArea11:{effect:'slap',voice:'Anger',position:'bottom',kind:'click',param:'var10',shy:-1,surprise:true,damage:true},
  HitArea12:{voice:'Anger',position:'top',kind:'stage',axes:{var11:'up'},shy:1},
  HitArea13:{effect:'slap',voice:'Anger',position:'top',kind:'click',param:'var12',shy:-1,surprise:true,counter:'leftxno'},
  HitArea14:{effect:'slap',voice:'Anger',position:'top',kind:'click',param:'var13',shy:-1,surprise:true,counter:'rightxno'},
  HitArea15:{voice:'Anger',position:'top',kind:'drag',axes:{var14X:'x',var14Y:'y'},shy:1,rain:true},
  HitArea16:{kind:'swap',pair:['top','bottom']},HitArea17:{kind:'swap',pair:['top','side']}
};
