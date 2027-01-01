import * as THREE from 'three';
import './style.css';

const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x78c7d1);
scene.fog = new THREE.Fog(0x78c7d1, 35, 180);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 400);
camera.position.set(0, 7.5, 16);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
scene.add(new THREE.HemisphereLight(0xc8f4ff, 0x16415a, 1.7));
const sun = new THREE.DirectionalLight(0xfff2d6, 2.1); sun.position.set(-20, 35, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

// A lightweight animated ocean shader keeps the scene performant on mobile.
const oceanGeo = new THREE.PlaneGeometry(500, 500, 100, 100); oceanGeo.rotateX(-Math.PI/2);
const oceanMat = new THREE.MeshStandardMaterial({ color: 0x087d9b, roughness: .27, metalness: .18, transparent: false });
const ocean = new THREE.Mesh(oceanGeo, oceanMat); ocean.position.y = -0.55; ocean.receiveShadow = true; scene.add(ocean);
const wavePositions = oceanGeo.attributes.position;
const baseY = new Float32Array(wavePositions.count); for(let i=0;i<baseY.length;i++) baseY[i]=wavePositions.getY(i);

function makeIsland(x,z,s=1){const g=new THREE.Group();const rock=new THREE.Mesh(new THREE.ConeGeometry(8*s,12*s,7),new THREE.MeshStandardMaterial({color:0x496b59,roughness:1}));rock.position.y=4*s;rock.scale.z=.7;rock.castShadow=true;g.add(rock);const sand=new THREE.Mesh(new THREE.CylinderGeometry(8*s,9*s,1.5*s,12),new THREE.MeshStandardMaterial({color:0xc7b58b,roughness:1}));sand.position.y=.2*s;g.add(sand);for(let i=0;i<5;i++){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12*s,.22*s,2*s,5),new THREE.MeshStandardMaterial({color:0x72583a}));trunk.position.set((Math.random()-.5)*8*s,1.5*s,(Math.random()-.5)*7*s);trunk.rotation.z=(Math.random()-.5)*.3;g.add(trunk);const crown=new THREE.Mesh(new THREE.SphereGeometry(1.4*s,7,5),new THREE.MeshStandardMaterial({color:0x2e795c,roughness:1}));crown.scale.set(1.4, .45, 1);crown.position.copy(trunk.position).add(new THREE.Vector3(0,1.3*s,0));g.add(crown);}g.position.set(x,-.3,z);scene.add(g);return g;}
makeIsland(-42, -55, 1.7);makeIsland(48,-105,2.1);makeIsland(-55,-165,1.6);makeIsland(52,-220,2.2);makeIsland(-38,-290,2.4);

// Boat: detailed enough to read clearly from the chase camera.
const boat = new THREE.Group(); scene.add(boat);
const hullMat=new THREE.MeshStandardMaterial({color:0xeee5cf,roughness:.48,metalness:.05});
const darkMat=new THREE.MeshStandardMaterial({color:0x24414a,roughness:.7});
const hull=new THREE.Mesh(new THREE.CapsuleGeometry(.72,4.4,5,12),hullMat); hull.rotation.x=Math.PI/2; hull.scale.set(.72,.58,1); hull.position.y=.15; hull.castShadow=true; boat.add(hull);
const inside=new THREE.Mesh(new THREE.BoxGeometry(.85,.13,3.5),darkMat);inside.position.set(0,.43,0);boat.add(inside);
const seat=new THREE.Mesh(new THREE.BoxGeometry(.72,.16,.8),new THREE.MeshStandardMaterial({color:0x9c7952}));seat.position.set(0,.63,.2);boat.add(seat);
const oars=[];const oarMat=new THREE.MeshStandardMaterial({color:0x704b30,roughness:.6});
for(const side of [-1,1]){const pivot=new THREE.Group();pivot.position.set(side*.62,.65,-.15);boat.add(pivot);const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,2.7,8),oarMat);shaft.rotation.z=Math.PI/2;shaft.position.x=side*.8;pivot.add(shaft);const blade=new THREE.Mesh(new THREE.BoxGeometry(.55,.09,.34),new THREE.MeshStandardMaterial({color:0xeee4d1}));blade.position.x=side*2.05;pivot.add(blade);oars.push(pivot);}

// Shark model assembled from meshes; intentionally local and dependency-free.
const shark=new THREE.Group();scene.add(shark);shark.position.set(0,.15,12);
const sharkTop=new THREE.MeshStandardMaterial({color:0x687c83,roughness:.75});const sharkBottom=new THREE.MeshStandardMaterial({color:0xd9e2df,roughness:.85});
const body=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),sharkTop);body.scale.set(.82,.72,3.15);body.castShadow=true;shark.add(body);
const belly=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),sharkBottom);belly.scale.set(.72,.32,2.8);belly.position.y=-.35;shark.add(belly);
function fin(points,material){const shape=new THREE.Shape();shape.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)shape.lineTo(points[i][0],points[i][1]);shape.closePath();const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape),material);mesh.castShadow=true;return mesh;}
const dorsal=fin([[0,0],[.1,1.8],[.72,.05]],sharkTop);dorsal.rotation.y=Math.PI/2;dorsal.position.set(0,.58,-.15);shark.add(dorsal);
const tail=new THREE.Group();tail.position.z=3.05;shark.add(tail);const tailFin=fin([[0,0],[-.12,1.35],[-.55,1.8],[-.2,.1],[0,-1.3],[.5,-1.65],[.22,0]],sharkTop);tailFin.rotation.y=Math.PI/2;tail.add(tailFin);
for(const side of [-1,1]){const pectoral=fin([[0,0],[.25,-.12],[1.5,-.85],[.8,-.72]],sharkTop);pectoral.rotation.y=side===1?Math.PI/2:-Math.PI/2;pectoral.position.set(side*.55,-.2,.45);shark.add(pectoral);const eye=new THREE.Mesh(new THREE.SphereGeometry(.09,8,8),new THREE.MeshBasicMaterial({color:0x090d10}));eye.position.set(side*.68,.16,-2.25);shark.add(eye);}
const mouth=new THREE.Mesh(new THREE.SphereGeometry(.28,12,8),new THREE.MeshStandardMaterial({color:0x17252b}));mouth.scale.set(1,.35,.45);mouth.position.set(0,-.03,-2.85);shark.add(mouth);

const bubbles=[];const bubbleGeo=new THREE.SphereGeometry(.055,6,5);const bubbleMat=new THREE.MeshBasicMaterial({color:0xb5f4f2,transparent:true,opacity:.55});
for(let i=0;i<24;i++){const b=new THREE.Mesh(bubbleGeo,bubbleMat);b.position.set((Math.random()-.5)*14,Math.random()*4-1,-Math.random()*90);scene.add(b);bubbles.push(b);}

const FTMS_SERVICE = '00001826-0000-1000-8000-00805f9b34fb';
const ROWING_DATA_CHAR = '00002ad1-0000-1000-8000-00805f9b34fb';
let mode='menu', difficulty='easy', connected=false, device=null, rowingCharacteristic=null;
let elapsed=0, gap=34, course=0, playerPower=0, currentSPM=0, targetWatts=0, targetSpm=0, strokeImpulse=0, lastStrokeCount=null, lastRawWatts=0, lastHudUpdate=0, maxPower=0, powerSum=0, powerSamples=0, boatSpeed=0, sharkSpeed=4.25, lastFrame=performance.now();
let manualHold=false, manualPulse=0, countdown=3, countdownStart=0, lastNotify=0, gamePausedAt=0;
const settings={easy:{sharkStart:3.95,sharkEnd:5.65,courseLength:4200},medium:{sharkStart:4.15,sharkEnd:6.05,courseLength:4500},hard:{sharkStart:4.45,sharkEnd:6.55,courseLength:4800}};
const stageNames=['THE ESCAPE','THE PURSUIT','THE CHASE','THE DANGER ZONE','THE FINAL ESCAPE'];
const stagePower=[65,85,110,140,170];
function toast(msg){const el=$('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),3200);}
function setConnection(text,state=''){const el=$('connection');el.className='connection '+state;el.querySelector('span').textContent=text;}
function showScreen(id){for(const el of document.querySelectorAll('.overlay'))el.classList.add('hidden');if(id)$(id).classList.remove('hidden');}
function resetGame(){elapsed=0;gap=34;course=0;playerPower=0;currentSPM=0;targetWatts=0;targetSpm=0;strokeImpulse=0;lastStrokeCount=null;lastRawWatts=0;maxPower=0;powerSum=0;powerSamples=0;boatSpeed=0;sharkSpeed=settings[difficulty].sharkStart;manualPulse=0;lastHudUpdate=0;updateHud(true);}
function startCountdown(){resetGame();mode='countdown';countdown=3;countdownStart=performance.now();$('hud').hidden=false;$('rowButton').hidden=true;showScreen('countdownScreen');$('countdownNumber').textContent='3';}
function beginGame(){mode='playing';elapsed=0;lastFrame=performance.now();showScreen(null);$('rowButton').hidden=connected;$('hud').hidden=false;$('bottomBar').style.display='flex';}
function endGame(won){if(mode!=='playing')return;mode='ended';$('rowButton').hidden=true;showScreen('endScreen');$('endEyebrow').textContent=won?'MISSION COMPLETE':'RACE OVER';$('endTitle').textContent=won?'YOU ESCAPED!':'THE SHARK CAUGHT YOU!';$('endMessage').textContent=won?'You reached safety. Incredible rowing!':'The shark caught up before you reached the finish.';$('resultTime').textContent=formatTime(elapsed);$('resultPower').textContent=Math.round(maxPower)+' W';$('resultDistance').textContent=Math.round(course/settings[difficulty].courseLength*100)+'%';const key='sharkEscapeBest_'+difficulty;const old=Number(localStorage.getItem(key)||0);if(won&&(!old||elapsed<old)){localStorage.setItem(key,String(elapsed));toast('NEW PERSONAL BEST!');}}
function formatTime(s){const n=Math.max(0,Math.floor(s));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
function updateHud(force=false){const stamp=performance.now();if(!force&&stamp-lastHudUpdate<1000/15)return;lastHudUpdate=stamp;const progress=Math.min(1,course/settings[difficulty].courseLength);$('progressText').textContent=Math.round(progress*100)+'%';$('progressFill').style.width=(progress*100)+'%';$('elapsed').textContent=formatTime(elapsed);$('gap').innerHTML=Math.max(0,gap).toFixed(1)+' <em>m</em>';$('watts').innerHTML=Math.round(playerPower)+' <em>W</em>';$('spm').textContent=Math.round(currentSPM)+' SPM';$('speed').innerHTML=boatSpeed.toFixed(1)+' <em>m/s</em>';$('stage').textContent='STAGE '+(Math.min(5,Math.floor(elapsed/180)+1))+' · '+stageNames[Math.min(4,Math.floor(elapsed/180))];$('threatFill').style.width=Math.max(0,Math.min(100,(1-gap/36)*100))+'%';$('threatFill').style.background=gap<10?'#ff5c58':gap<20?'#ffbd57':'#57e0d0';const alert=$('alert');alert.classList.toggle('show',gap<18);alert.textContent=gap<8?'DANGER — ROW HARDER!':gap<18?'THE SHARK IS CLOSING IN':'THE SHARK IS FOLLOWING YOU';}

// FTMS Indoor Rowing Data parser. The standard characteristic is 0x2AD1.
// Some Q1S firmware/app combinations may expose a different service; diagnostics report what is found.
function parseIndoorRowingData(value){
  const d=new DataView(value.buffer,value.byteOffset,value.byteLength);
  if(d.byteLength<3)return null;
  const flags=d.getUint16(0,true);let i=2;const out={};const has=(bit)=>!!(flags&(1<<bit));
  // FTMS Indoor Rowing Data: speed is omitted when More Data (bit 0) is set.
  if(!has(0)&&i+2<=d.byteLength){out.speed=d.getUint16(i,true)*.01;i+=2;}
  // Instantaneous stroke rate (0.5 SPM units) and stroke count are mandatory fields.
  if(i<d.byteLength){out.spm=d.getUint8(i)*.5;i++;}
  if(i+2<=d.byteLength){out.strokeCount=d.getUint16(i,true);i+=2;}
  if(has(1)&&i<d.byteLength){out.avgSPM=d.getUint8(i)*.5;i++;}
  if(has(2)&&i+3<=d.byteLength){out.distance=d.getUint32(i,true)&0xffffff;i+=3;}
  if(has(3)&&i+2<=d.byteLength){out.pace=d.getUint16(i,true);i+=2;}
  if(has(4)&&i+2<=d.byteLength){out.avgPace=d.getUint16(i,true);i+=2;}
  if(has(5)&&i+2<=d.byteLength){out.power=d.getInt16(i,true);i+=2;}
  if(has(6)&&i+2<=d.byteLength){out.avgPower=d.getInt16(i,true);i+=2;}
  if(has(7)&&i+2<=d.byteLength){out.resistance=d.getInt16(i,true);i+=2;}
  return out;
}
async function requestMerachDevice(){
  // Bluefy can be stricter than desktop browsers when parsing requestDevice options.
  // Try the broad allow-list form first, then retry with a service filter if the payload is rejected.
  try {
    return await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [FTMS_SERVICE]
    });
  } catch (err) {
    const message = String(err?.message || '').toLowerCase();
    const payloadRejected = err?.name === 'TypeError' || message.includes('payload') || message.includes('parse');
    if (!payloadRejected) throw err;
    console.warn('Bluefy rejected acceptAllDevices request; retrying with FTMS service filter.', err);
    return await navigator.bluetooth.requestDevice({
      filters: [{ services: [FTMS_SERVICE] }]
    });
  }
}
async function connectMerach(){
  if(connected){startCountdown();return;}
  if(!navigator.bluetooth){toast('Bluetooth is not available in this browser. Use manual play or try Bluefy.');return;}
  try{
    toast('Searching for your Merach Q1S…');
    device=await requestMerachDevice();
    device.addEventListener('gattserverdisconnected',onDisconnect);
    const server=await device.gatt.connect();
    let service;
    try{service=await server.getPrimaryService(FTMS_SERVICE);}
    catch(e){throw new Error('Fitness Machine Service (FTMS) not found. Check that the Q1S is awake and try again.');}
    const chars=await service.getCharacteristics();
    console.info('Q1S FTMS characteristics:',chars.map(c=>c.uuid).join(', '));
    rowingCharacteristic=await service.getCharacteristic(ROWING_DATA_CHAR);
    rowingCharacteristic.addEventListener('characteristicvaluechanged',onRowingData);
    await rowingCharacteristic.startNotifications();
    connected=true;
    lastNotify=performance.now();
    setConnection('MERACH CONNECTED','connected');
    $('connectBtn').textContent='START RACE · MERACH CONNECTED ✓';
    $('deviceNote').textContent='Live rowing data connected. Pull the handle to test live data.';
    $('inputMode').textContent='LIVE MERACH Q1S DATA';
    $('rowButton').hidden=true;
    toast('Connected to '+(device.name||'Merach Q1S')+'. Pull the handle to test live data.');
  }catch(err){
    console.error('Merach Q1S Bluetooth connection failed:',err);
    connected=false;
    setConnection('NOT CONNECTED','error');
    $('deviceNote').textContent=err.message||'Bluetooth connection was not completed.';
    toast(err.message||'Could not connect. Wake the rower and try again.');
  }
}
function onRowingData(event){
  const now=performance.now();
  lastNotify=now;
  const data=parseIndoorRowingData(event.target.value);
  if(!data)return;
  if(Number.isFinite(data.spm))targetSpm=Math.max(0,data.spm);
  let incomingWatts;
  if(Number.isFinite(data.power))incomingWatts=Math.max(0,data.power);
  else if(Number.isFinite(data.spm)){
    // Q1S fallback: estimate effort from cadence only when power is not transmitted.
    incomingWatts=Math.max(0,Math.min(240,Math.pow(data.spm/30,2)*105));
  }
  if(Number.isFinite(incomingWatts)){
    if(incomingWatts-lastRawWatts>=15)strokeImpulse=1.0;
    lastRawWatts=incomingWatts;
    targetWatts=incomingWatts;
  }
  if(Number.isFinite(data.strokeCount)){
    if(lastStrokeCount!==null&&data.strokeCount>lastStrokeCount)strokeImpulse=1.0;
    lastStrokeCount=data.strokeCount;
  }
  if(Number.isFinite(data.speed)&&data.speed>0)boatSpeed=data.speed;
  maxPower=Math.max(maxPower,targetWatts);
}
function onDisconnect(){connected=false;rowingCharacteristic=null;targetWatts=0;targetSpm=0;setConnection('DISCONNECTED','error');$('inputMode').textContent='BLUETOOTH DISCONNECTED';if(mode==='playing'){mode='paused';gamePausedAt=performance.now();$('rowButton').hidden=true;showScreen('pauseScreen');toast('Rower disconnected. Reconnect before continuing.');}else toast('Merach disconnected.');}

$('connectBtn').addEventListener('click',connectMerach);
$('startManual').addEventListener('click',()=>{connected=false;setConnection('MANUAL MODE');$('inputMode').textContent='TAP OR HOLD TO ROW';startCountdown();});
document.querySelectorAll('.choice').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.choice').forEach(b=>b.classList.remove('active'));btn.classList.add('active');difficulty=btn.dataset.level;}));
$('howBtn').addEventListener('click',()=>$('howModal').classList.remove('hidden'));$('closeHow').addEventListener('click',()=>$('howModal').classList.add('hidden'));
$('pauseBtn').addEventListener('click',()=>{if(mode==='playing'){mode='paused';gamePausedAt=performance.now();$('rowButton').hidden=true;showScreen('pauseScreen');}});
$('resumeBtn').addEventListener('click',()=>{if(mode==='paused'){mode='playing';lastFrame=performance.now();showScreen(null);$('rowButton').hidden=connected;}});
$('quitBtn').addEventListener('click',()=>{mode='menu';$('hud').hidden=true;showScreen('startScreen');});
$('againBtn').addEventListener('click',startCountdown);$('homeBtn').addEventListener('click',()=>{mode='menu';$('hud').hidden=true;showScreen('startScreen');});
const rowButton=$('rowButton');let rowPressAt=0;function pressRow(e){e.preventDefault();rowPressAt=performance.now();manualHold=true;rowButton.classList.add('pressing');}function releaseRow(e){if(e)e.preventDefault();manualHold=false;if(mode==='playing'&&performance.now()-rowPressAt<260)manualPulse=Math.max(manualPulse,.58);rowButton.classList.remove('pressing');}rowButton.addEventListener('pointerdown',pressRow);window.addEventListener('pointerup',releaseRow);window.addEventListener('pointercancel',releaseRow);window.addEventListener('keydown',e=>{if(e.code==='Space'&&mode==='playing'&&!connected){e.preventDefault();manualHold=true;}});window.addEventListener('keyup',e=>{if(e.code==='Space')manualHold=false;});

function updateGame(dt){if(mode!=='playing')return;elapsed+=dt;if(elapsed>=900){elapsed=900;course=settings[difficulty].courseLength;endGame(true);return;}
 const p=Math.min(1,elapsed/900);const stage=Math.min(4,Math.floor(elapsed/180));const cfg=settings[difficulty];const target=stagePower[stage]+(difficulty==='easy'?-15:difficulty==='hard'?25:0);
 if(!connected){if(manualHold){manualPulse=Math.min(1,manualPulse+dt*3.8);currentSPM=24+manualPulse*12;playerPower=target+manualPulse*55;}else{manualPulse=Math.max(0,manualPulse-dt*1.8);currentSPM=manualPulse*24;playerPower=manualPulse*target*.8;}}
 else if(performance.now()-lastNotify>1800){targetWatts=0;targetSpm=0;}
 const targetBoatSpeed=3.15+Math.min(3.35,playerPower*.016)+strokeImpulse*.85;boatSpeed+=(targetBoatSpeed-boatSpeed)*(1-Math.exp(-dt*2.2));
 const ramp=Math.pow(p,.78);sharkSpeed=cfg.sharkStart+(cfg.sharkEnd-cfg.sharkStart)*ramp;
 const gapChange=(boatSpeed-sharkSpeed)*dt;gap=Math.max(0,Math.min(65,gap+gapChange));
 course+=Math.max(0,boatSpeed)*dt;
 // Keep a playable 15-minute course: course progress is time-normalized, while power controls shark separation.
 const timeProgress=elapsed/900;const powerBonus=Math.max(-.025,Math.min(.025,(boatSpeed-4.9)*.004));const effectiveProgress=Math.min(1,timeProgress+powerBonus);
 course=effectiveProgress*cfg.courseLength;
 // visual course progress is deliberately time-led so the finish is achievable at the intended workout duration.
 $('progressFill').style.width=(effectiveProgress*100)+'%';$('progressText').textContent=Math.round(effectiveProgress*100)+'%';
 if(gap<=0){endGame(false);return;}if(effectiveProgress>=1){endGame(true);return;}
 powerSum+=playerPower;powerSamples++;maxPower=Math.max(maxPower,playerPower);updateHud();
}

function animate(now){requestAnimationFrame(animate);const dt=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;
 if(connected){const lerpFactor=Math.min(1,dt*10);playerPower+=(targetWatts-playerPower)*lerpFactor;currentSPM+=(targetSpm-currentSPM)*lerpFactor;}
 strokeImpulse*=Math.exp(-dt*4.5);
 if(mode==='countdown'){const passed=(now-countdownStart)/1000;const n=3-Math.floor(passed);if(n!==countdown){countdown=n;if(n>0)$('countdownNumber').textContent=String(n);else beginGame();}}
 updateGame(dt);
 const t=now*.001;
 for(let i=0;i<wavePositions.count;i++){const x=wavePositions.getX(i),z=wavePositions.getZ(i);wavePositions.setY(i,baseY[i]+Math.sin(x*.09+t*1.2)*.18+Math.cos(z*.075-t*.8)*.13); }wavePositions.needsUpdate=true;oceanGeo.computeVertexNormals();
 boat.position.set(Math.sin(t*.55)*.28,Math.sin(t*2.4)*.08,0);boat.rotation.z=Math.sin(t*1.7)*.018;boat.rotation.x=Math.sin(t*1.1)*.018;
 const rowing=mode==='playing'?(connected?Math.max(Math.min(1,playerPower/190),strokeImpulse):manualPulse):0;oars.forEach((o,i)=>{o.rotation.z=(i===0?1:-1)*(.08+Math.sin(t*8)*.24*rowing);});
 const sharkGapWorld=Math.max(5,Math.min(52,gap*.75+3));shark.position.set(Math.sin(t*.8)*.45,.1+Math.sin(t*2.2)*.16,Math.min(14,sharkGapWorld*.35));shark.rotation.y=Math.sin(t*.7)*.08;tail.rotation.y=Math.sin(t*3.3)*.32;
 bubbles.forEach((b,i)=>{b.position.z+=dt*(1.5+(i%4)*.3);b.position.y+=Math.sin(t+i)*.002;if(b.position.z>18){b.position.z=-100-Math.random()*30;b.position.x=(Math.random()-.5)*20;}});
 camera.position.x+=(boat.position.x*.45-camera.position.x)*.025;camera.position.y+=(7.2+Math.sin(t*1.2)*.12-camera.position.y)*.025;camera.position.z+=(16-camera.position.z)*.025;camera.lookAt(0,1.2,-15);
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
window.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing'){mode='paused';gamePausedAt=performance.now();$('rowButton').hidden=true;showScreen('pauseScreen');}});

// Initial state
$('hud').hidden=true;$('rowButton').hidden=true;setConnection('MANUAL MODE');updateHud(true);
