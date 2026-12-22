// 〈湖畔的下课铃〉，D 大调，96 BPM。每格一个八分音符，0 休止，-1 延音。
const score = [
  ['D',  [ 0,69,74,-1,78,-1,-1,76]],
  ['A/C#',[73,-1,71,69,76,-1,-1, 0]],
  ['Bm', [ 0,69,71,-1,74,-1,78,81]],
  ['F#m',[76,-1,-1,73,-1,69, 0, 0]],
  ['G',  [71,74,79,-1,-1,78,76,-1]],
  ['D/F#',[74,-1,69,-1,66,-1,69,73]],
  ['Em', [71,-1,69,67,64,-1,67,71]],
  ['A',  [74,-1,-1,73,-1,-1, 0, 0]],

  ['D',  [ 0,69,74,-1,78,-1,81,-1]],
  ['A/C#',[80,-1,76,73,71,-1,69,-1]],
  ['Bm', [71,-1,74,78,81,-1,-1,78]],
  ['Am', [79,-1,-1,76,72,-1, 0,69]],
  ['G',  [71,74,79,-1,83,-1,-1,81]],
  ['F#m',[78,-1,76,73,69,-1,73,74]],
  ['Em', [76,-1,-1,74,71,-1,69,67]],
  ['A',  [69,-1,-1,-1, 0, 0, 0,69]],

  ['G',  [71,-1,-1,74,78,-1,-1,76]],
  ['A/G',[76,-1,73,69, 0,69,73,76]],
  ['F#m',[78,-1,81,-1,85,-1,81,78]],
  ['Bm', [74,-1,-1,-1, 0,69,71,73]],
  ['Em', [74,-1,76,-1,79,-1,78,76]],
  ['D/F#',[78,-1,74,69,73,-1,-1,69]],
  ['G',  [71,-1,-1,74,79,-1,76,-1]],
  ['A',  [73,-1,-1,-1, 0, 0, 0, 0]],

  ['D',  [ 0,69,74,-1,78,-1,-1,76]],
  ['A/C#',[73,-1,71,69,76,-1,-1, 0]],
  ['Bm', [ 0,69,71,-1,74,-1,78,81]],
  ['F#m',[76,-1,-1,73,-1,-1,69, 0]],
  ['G',  [71,74,79,-1,-1,78,76,-1]],
  ['D/F#',[74,-1,69,-1,66,69,73,74]],
  ['A',  [76,-1,74,71,69,-1,73,-1]],
  ['D',  [74,-1,-1,-1, 0, 0, 0, 0]]
];

const harmony = {
  D:    [38,45,54,57,61,64],
  'A/C#':[37,45,52,57,61,64],
  Bm:   [35,42,50,57,62,66],
  'F#m':[42,49,52,57,61,64],
  G:    [43,50,54,59,62,69],
  'D/F#':[42,45,50,57,62,66],
  Em:   [40,47,55,59,62,66],
  A:    [33,40,52,55,61,64],
  Am:   [33,40,55,60,64,67],
  'A/G':[43,45,52,57,61,64]
};
const eighth = 60/96/2;
const hz = midi => 440*2**((midi-69)/12);
let audio, mix, room, piano, bell, bass, pad, noise;
let enabled = false, timer, next = 0, tick = 0;

function setup() {
  audio = new AudioContext();
  mix = audio.createGain();
  mix.gain.value = 0.22;
  mix.connect(audio.destination);
  const wave = harmonics => audio.createPeriodicWave(new Float32Array(harmonics.length), new Float32Array(harmonics));
  piano = wave([0,1,.22,.18,.04,.055,.018,.016]);
  bell = wave([0,1,.13,.035,.1,.022,.01,.015]);
  bass = wave([0,1,.33,.13,.065]);
  pad = wave([0,1,.025,.1,.01,.022]);
  room = audio.createGain();
  room.connect(mix);
  const echo = audio.createDelay();
  echo.delayTime.value = eighth*1.5;
  const returnGain = audio.createGain();
  returnGain.gain.value = .17;
  room.connect(echo).connect(returnGain).connect(mix);
  noise = audio.createBuffer(1,Math.round(audio.sampleRate*.12),audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i=0; i<data.length; ++i) data[i] = Math.random()*2-1;
  next = audio.currentTime+.04;
}

function play(node, start, peak, duration, attack, bus) {
  const envelope = audio.createGain();
  const gain = envelope.gain;
  gain.setValueAtTime(0,start);
  gain.linearRampToValueAtTime(peak,start+attack);
  gain.exponentialRampToValueAtTime(peak*.39,start+attack+(duration-attack)*.47);
  gain.exponentialRampToValueAtTime(.0001,start+duration);
  node.connect(envelope).connect(bus);
  node.start(start);
  node.stop(start+duration);
}

function tone(wave, t, frequency, level, length, attack=.009, bus=mix, bends=[]) {
  const osc = audio.createOscillator();
  osc.setPeriodicWave(wave);
  osc.frequency.setValueAtTime(frequency,t);
  for (const [dt,f] of bends) osc.frequency.exponentialRampToValueAtTime(f,t+dt);
  play(osc,t,level,length,attack,bus);
}

function beat(t, index) {
  const bar = index >> 3, pos = index%8;
  const [chord,notes] = score[bar], h = harmony[chord];
  const bridge = bar>=16 && bar<24;
  if (pos%2) t+=.024;
  if (notes[pos]>0) {
    let count = 1;
    while (notes[pos+count]===-1) ++count;
    const level = pos%2 ? .224 : .275;
    tone(bell,t,hz(notes[pos]),level,.3+count*eighth,.012,room);
    if (bridge || bar===31) tone(pad,t,hz(notes[pos]-12),.086,.32+count*eighth,.06);
  }
  if (pos===0) {
    tone(bass,t,hz(h[0]),.201,bridge ? 2 : 1.62,.026);
    if (bar>=8 && bar<30) {
      tone(pad,t,hz(h[2]),.064,2.55,.31);
      tone(pad,t,hz(h[3]),.055,2.35,.25);
    }
  }
  if (bar===31 && pos>3) return;
  if (pos===4 && !bridge) tone(bass,t,hz(h[1]),.125,1.2,.028);
  const pattern = bridge ? [0,2,3,4,0,5,4,3] : bar%2 ? [0,2,3,0,4,3,5,0] : [0,2,3,4,0,5,3,0];
  const degree = pattern[pos];
  if (degree) tone(piano,t,hz(h[degree]),pos%2 ? .119 : .101,.91,.007,room);
}

// 由音频时钟控制节拍，画面帧率不参与计时。
function schedule() {
  const now = audio.currentTime;
  while (next<now+.4) {
    if (next>=now-.02) beat(next,tick);
    next += eighth;
    tick = (tick+1)%(score.length*8);
  }
}

function sync() {
  clearInterval(timer);
  if (!enabled || document.hidden) {
    if (audio) audio.suspend();
    return;
  }
  if (!audio) setup();
  audio.resume();
  schedule();
  timer = setInterval(schedule,115);
}
document.addEventListener('visibilitychange',sync);

function fx(name) {
  if (!enabled || document.hidden) return;
  const t = audio.currentTime+.008;
  switch (name) {
    case 'stamp':
      tone(bass,t,180,.32,.105,.003,mix,[[.075,65]]);
      [74,78,81,86].forEach((n,i)=>tone(bell,t+.05+i*.077,hz(n),.29-i*.026,.6,.006,room));
      break;
    case 'jump':
      tone(piano,t,265,.235,.28,.011,mix,[[.09,643],[.18,772],[.265,690]]);
      break;
    case 'bike':
      for (const dt of [0,.135]) {
        tone(bell,t+dt,1420,.137,.75,.004);
        tone(bell,t+dt,1426,.085,.66,.004);
        tone(bell,t+dt,2260,.052,.32,.003);
      }
      break;
    case 'photo':
      for (const dt of [0,.087]) {
        const shutter = audio.createBufferSource();
        shutter.buffer = noise;
        play(shutter,t+dt,.26,dt ? .079 : .038,.002,mix);
        tone(bass,t+dt,dt ? 330 : 490,.24,.07,.002,mix,[[.06,87]]);
      }
      break;
    case 'cat':
      tone(piano,t,465,.25,.52,.055,mix,[[.065,722],[.135,759],[.22,688],[.32,466],[.46,375]]);
      tone(bell,t,930,.082,.4,.06,mix,[[.065,1444],[.135,1518],[.22,1376],[.32,932]]);
      break;
  }
}

export const music = {
  set(on) { enabled=on; sync(); },
  fx
};
