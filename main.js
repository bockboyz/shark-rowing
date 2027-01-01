import * as THREE from 'three';
import './style.css';

// SHARK ESCAPE 3D — Merach Q1S / Bluefy build
// Camera is in front of the rower so the athlete faces the player.
const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9acbd6);
scene.fog = new THREE.Fog(0x9acbd6, 75, 250);
const camera = new THREE.PerspectiveCamera(43, innerWidth / innerHeight, 0.1, 500);
camera.position.set(0, 4.7, 16.8);
camera.lookAt(0, 1.2, 0);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
scene.add(new THREE.HemisphereLight(0xe7f8ff, 0x365747, 1.65));
const sun = new THREE.DirectionalLight(0xfff0d2, 2.35);
sun.position.set(-25, 35, 18); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); scene.add(sun);

const mat = (color, roughness=.75, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const waterMat = new THREE.MeshStandardMaterial({ color: 0x168aa0, roughness: .28, metalness: .12 });
const river = new THREE.Mesh(new THREE.PlaneGeometry(30, 420, 48, 180), waterMat);
river.rotation.x = -Math.PI/2; river.position.set(0, -.48, -180); river.receiveShadow = true; scene.add(river);
// Dense water mesh: animate actual wave height each frame for visible rolling river waves.
const riverPosition = river.geometry.attributes.position;
const riverBasePositions = riverPosition.array.slice();
// Riverbank shelves and grassy edges.
const bankMat = mat(0x8d9c68), sandMat = mat(0xb8a77d), grassMat = mat(0x537b50);
for (const side of [-1,1]) {
  const bank = new THREE.Mesh(new THREE.BoxGeometry(15, 1.5, 430), bankMat);
  bank.position.set(side*21, -.55, -180); bank.receiveShadow = true; scene.add(bank);
  const shore = new THREE.Mesh(new THREE.BoxGeometry(2.8, .25, 430), sandMat);
  shore.position.set(side*14.7, -.12, -180); scene.add(shore);
  const grass = new THREE.Mesh(new THREE.BoxGeometry(12, .3, 430), grassMat);
  grass.position.set(side*22, .12, -180); scene.add(grass);
}

// Distant mountain range: fixed in the far background for depth and scale.
const mountainMat = mat(0x607d7d, 1), snowMat = mat(0xe1e6df, 1);
for (let i=0;i<13;i++) {
  const h = 18 + (i%5)*7 + Math.random()*8;
  const m = new THREE.Mesh(new THREE.ConeGeometry(13 + Math.random()*7, h, 7), mountainMat);
  m.position.set(-95 + i*16, h/2-1, -235 - Math.random()*25); m.scale.z = .45; scene.add(m);
  if (h>32) { const cap = new THREE.Mesh(new THREE.ConeGeometry(4.8, 7, 7), snowMat); cap.position.set(m.position.x, h-3, m.position.z); cap.scale.z=.45; scene.add(cap); }
}

// Repeating tree, rock and reed props make the river banks visibly sweep past.
const scenery = [];
function addTree(x,z,scale=1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.16*scale,.27*scale,2.8*scale,7), mat(0x684a32));
  trunk.position.y=1.25*scale; trunk.castShadow=true; g.add(trunk);
  const leafColors=[0x2d674a,0x3c7952,0x477f55];
  for(let j=0;j<4;j++){
    const crown=new THREE.Mesh(new THREE.IcosahedronGeometry((1.05+Math.random()*.25)*scale,1),mat(leafColors[j%3]));
    crown.position.set((Math.random()-.5)*1.1*scale,2.7*scale+j*.18*scale,(Math.random()-.5)*.8*scale); crown.scale.y=.8; crown.castShadow=true; g.add(crown);
  }
  g.position.set(x,0,z); scene.add(g); scenery.push(g);
}
function addRock(x,z,s=1){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),mat(0x777d70));r.position.set(x,s*.45,z);r.scale.set(1,.65,1.3);r.castShadow=true;scene.add(r);scenery.push(r);}
for(let z=-205;z<24;z+=13){
  for(const side of [-1,1]){
    const x=side*(15.8+Math.random()*5.5);
    if(Math.random()>.24)addTree(x,z+(Math.random()-.5)*5,.7+Math.random()*.9);
    if(Math.random()>.48)addRock(side*(15+Math.random()*2),z+Math.random()*7,.5+Math.random()*.8);
  }
}

// Small riverbank reeds in repeating clumps.
const reeds=[];
for(let i=0;i<70;i++){
  const side=i%2?1:-1, g=new THREE.Group();
  for(let k=0;k<4;k++){const blade=new THREE.Mesh(new THREE.ConeGeometry(.055,1.3+Math.random()*.7,5),mat(0x47734d));blade.position.set((Math.random()-.5)*.7,.65,Math.random()*.5);blade.rotation.z=(Math.random()-.5)*.35;g.add(blade);}
  g.position.set(side*(14.6+Math.random()*1.4),-.05,-200+Math.random()*220);scene.add(g);reeds.push(g);
}

// Boat, viewed from the bow-facing rower side.
const boat = new THREE.Group(); scene.add(boat);
const hull = new THREE.Mesh(new THREE.CapsuleGeometry(.72,4.5,6,16),mat(0xf1eee2,.38,.12));
hull.rotation.x=Math.PI/2; hull.scale.set(.7,.48,1.2); hull.position.y=.1; hull.castShadow=true; boat.add(hull);
const cockpit = new THREE.Mesh(new THREE.BoxGeometry(.9,.12,3.3),mat(0x263e46)); cockpit.position.set(0,.43,0); boat.add(cockpit);
const seat = new THREE.Mesh(new THREE.BoxGeometry(.75,.15,.75),mat(0x9a7651)); seat.position.set(0,.72,-.1); boat.add(seat);
// Olympic-style single scull outriggers and oars.
const riggers=[]; const oarPivots=[]; const oarBlades=[];
for(const side of [-1,1]){
  const rigger=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.55,8),mat(0x283c43,.45,.4));
  rigger.rotation.z=Math.PI/2; rigger.position.set(side*.95,.63,.1); boat.add(rigger); riggers.push(rigger);
  const pivot=new THREE.Group(); pivot.position.set(side*.7,.68,.15); boat.add(pivot);
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,3.4,10),mat(0x202e33,.35,.2));
  shaft.rotation.z=Math.PI/2; shaft.position.x=side*1.25; pivot.add(shaft);
  const blade=new THREE.Mesh(new THREE.BoxGeometry(.65,.09,.32),mat(0xf3eee1,.5));
  blade.position.set(side*2.85,0,0); pivot.add(blade); oarPivots.push(pivot); oarBlades.push(blade);
}

// Procedural athletic rower: singlet, shoulders, arms, forearms, legs, shoes and face.
const rower = new THREE.Group(); boat.add(rower); rower.position.set(0,.72,-.15); rower.scale.set(1.13,1.12,1.0);
const skin=mat(0xc98e68), singlet=mat(0x173f69), shorts=mat(0x152b42), white=mat(0xf2f4ef), shoeMat=mat(0x202a31), hair=mat(0x3b3028);
function capsuleBetween(parent,a,b,r,material){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(r,Math.max(.01,d.length()-r*2),4,8),material);mesh.position.copy(A.add(B).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());mesh.castShadow=true;parent.add(mesh);return mesh;}
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.78,6,16),singlet);torso.position.set(0,1.05,.05);torso.rotation.x=-.16;torso.castShadow=true;rower.add(torso);
// Athletic shoulder/chest silhouette for a competitive single-scull athlete.
for(const side of [-1,1]){const shoulderCap=new THREE.Mesh(new THREE.SphereGeometry(.23,16,12),singlet);shoulderCap.scale.set(1,.78,.92);shoulderCap.position.set(side*.39,1.36,.08);rower.add(shoulderCap);}
const chestStripe=new THREE.Mesh(new THREE.BoxGeometry(.19,.72,.018),mat(0xe7f3f4,.55));chestStripe.position.set(0,1.08,.43);rower.add(chestStripe);
const shortsMesh=new THREE.Mesh(new THREE.BoxGeometry(.7,.34,.58),shorts);shortsMesh.position.set(0,.48,-.05);rower.add(shortsMesh);
const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),skin);head.position.set(0,1.78,.18);head.castShadow=true;rower.add(head);
const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.275,16,8,0,Math.PI*2,0,Math.PI*.55),hair);hairCap.position.set(0,1.84,.16);rower.add(hairCap);
// Eyes, nose and mouth orient toward the camera (+Z).
for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.025,8,6),mat(0x18232a));eye.position.set(side*.09,1.8,.425);rower.add(eye);}
const nose=new THREE.Mesh(new THREE.ConeGeometry(.045,.1,6),skin);nose.rotation.x=Math.PI/2;nose.position.set(0,1.72,.44);rower.add(nose);
const armGroups=[];
for(const side of [-1,1]){
  const shoulder=new THREE.Group(); shoulder.position.set(side*.34,1.36,.16); rower.add(shoulder);
  capsuleBetween(shoulder,[0,0,0],[side*.34,-.12,.28],.105,skin);
  const elbow=new THREE.Group();elbow.position.set(side*.34,-.12,.28);shoulder.add(elbow);
  capsuleBetween(elbow,[0,0,0],[side*.28,-.03,.32],.085,skin);
  const hand=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),skin);hand.position.set(side*.28,-.03,.32);elbow.add(hand);
  armGroups.push({shoulder,elbow,side});
  capsuleBetween(rower,[side*.17,.43,-.05],[side*.28,.1,-.72],.13,shorts);
  capsuleBetween(rower,[side*.28,.1,-.72],[side*.28,.13,-1.18],.105,white);
  const shoe=new THREE.Mesh(new THREE.BoxGeometry(.22,.12,.38),shoeMat);shoe.position.set(side*.28,.13,-1.24);rower.add(shoe);
}

// Great white shark. Head faces toward the rower (-Z), so it visibly advances from the far end of the view.
const shark = new THREE.Group(); scene.add(shark);
const sharkTop=mat(0x667984,.48), sharkBelly=mat(0xdce4e2,.65), sharkDark=mat(0x17252d,.5);
const sharkBody=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),sharkTop);sharkBody.scale.set(.88,.72,3.15);sharkBody.castShadow=true;shark.add(sharkBody);
const belly=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),sharkBelly);belly.scale.set(.75,.3,2.85);belly.position.y=-.35;shark.add(belly);
function fin(points,material){const shape=new THREE.Shape();shape.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)shape.lineTo(points[i][0],points[i][1]);shape.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(shape),material);m.castShadow=true;return m;}
const dorsal=fin([[0,0],[.12,1.8],[.82,.05]],sharkTop);dorsal.rotation.y=Math.PI/2;dorsal.position.set(0,.56,-.1);shark.add(dorsal);
const tailGroup=new THREE.Group();tailGroup.position.z=3.05;shark.add(tailGroup);const tailFin=fin([[0,0],[-.15,1.25],[-.58,1.75],[-.22,.1],[0,-1.25],[.52,-1.6],[.22,0]],sharkTop);tailFin.rotation.y=Math.PI/2;tailGroup.add(tailFin);
for(const side of [-1,1]){const p=fin([[0,0],[.2,-.1],[1.55,-.85],[.75,-.7]],sharkTop);p.rotation.y=side===1?Math.PI/2:-Math.PI/2;p.position.set(side*.58,-.2,.5);shark.add(p);const eye=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),sharkDark);eye.position.set(side*.72,.15,-2.45);shark.add(eye);}
const mouth=new THREE.Mesh(new THREE.SphereGeometry(.32,14,10),sharkDark);mouth.scale.set(1,.34,.42);mouth.position.set(0,-.06,-2.92);shark.add(mouth);
// Teeth visible along the front lip.
for(let i=0;i<7;i++){const tooth=new THREE.Mesh(new THREE.ConeGeometry(.055,.16,5),mat(0xf4f0df));tooth.rotation.x=Math.PI;tooth.position.set(-.24+i*.08,-.18,-3.02);shark.add(tooth);}

const FTMS_SERVICE='00001826-0000-1000-8000-00805f9b34fb';
const ROWER_DATA_CHAR='00002ad1-0000-1000-8000-00805f9b34fb';
let mode='menu',difficulty='easy',connected=false,device=null,rowerCharacteristic=null;
let elapsed=0,gap=48,course=0,playerPower=0,targetWatts=0,currentSPM=0,targetSpm=0,strokeImpulse=0,lastStrokeCount=null,lastRawWatts=0,lastHudUpdate=0,lastNotify=0;
let boatSpeed=0,targetBoatSpeed=0,sharkSpeed=2.2,manualHold=false,manualPulse=0,countdownStart=0,countdown=3,lastFrame=performance.now(),rowPhase=0;
let powerIsEstimated=false,lastPacketHex='—',lastFlags='—',lastDataLabel='Waiting for first rowing data';
let latestDeviceDistance=null,lastDeviceDistance=null,lastDistanceAt=0,deviceDistanceAvailable=false,validPackets=0,invalidPackets=0,packetCount=0,paceSeconds=null,dataSource='WAITING FOR Q1S DATA';
let distanceUpdatedThisFrame=false;
const cfgs={easy:{sharkStart:2.05,sharkEnd:3.05,courseLength:3000},medium:{sharkStart:2.2,sharkEnd:3.35,courseLength:3000},hard:{sharkStart:2.4,sharkEnd:3.65,courseLength:3000}};
const stageNames=['THE ESCAPE','THE PURSUIT','THE CHASE','THE DANGER ZONE','THE FINAL ESCAPE'];
function toast(message){const e=$('toast');e.textContent=message;e.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.classList.remove('show'),3400);}
function setConnection(text,state=''){const e=$('connection');e.className='connection '+state;e.querySelector('span').textContent=text;}
function showScreen(id){document.querySelectorAll('.overlay').forEach(e=>e.classList.add('hidden'));if(id)$(id).classList.remove('hidden');}
function formatTime(s){s=Math.max(0,Math.floor(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function updateHud(force=false){const now=performance.now();if(!force&&now-lastHudUpdate<1000/15)return;lastHudUpdate=now;const cfg=cfgs[difficulty],progress=Math.min(1,course/cfg.courseLength);$('progressText').textContent=Math.round(progress*100)+'%';$('progressFill').style.width=(progress*100)+'%';$('elapsed').textContent=Math.round(course).toLocaleString()+' m';$('raceTotal').textContent=cfg.courseLength.toLocaleString()+' m';$('gap').innerHTML=Math.max(0,gap).toFixed(1)+' <em>m</em>';$('watts').innerHTML=Math.round(playerPower)+' <em>W</em>';$('spm').textContent=Math.round(currentSPM)+' SPM';$('speed').innerHTML=boatSpeed.toFixed(2)+' <em>m/s</em>';$('stage').textContent='STAGE '+(Math.min(5,Math.floor(progress*5)+1))+' · '+stageNames[Math.min(4,Math.floor(progress*5))]+' · '+formatTime(elapsed);$('threatFill').style.width=Math.max(0,Math.min(100,(1-gap/48)*100))+'%';$('threatFill').style.background=gap<10?'#ff5555':gap<20?'#ffbd57':'#57e0d0';$('alert').classList.toggle('show',gap<23);$('alert').textContent=gap<9?'DANGER — ROW HARDER!':gap<23?'THE SHARK IS CLOSING IN':'KEEP YOUR LEAD';if($('dataStatus'))$('dataStatus').textContent=(connected?'CONNECTED · ':'')+dataSource+' · '+lastDataLabel+' · packets '+validPackets+'/'+packetCount+' · '+lastFlags;}
function resetGame(){elapsed=0;gap=48;course=0;playerPower=0;targetWatts=0;currentSPM=0;targetSpm=0;strokeImpulse=0;lastStrokeCount=null;lastRawWatts=0;boatSpeed=0;targetBoatSpeed=0;manualPulse=0;rowPhase=0;lastHudUpdate=0;deviceDistanceAvailable=Number.isFinite(latestDeviceDistance);lastDeviceDistance=latestDeviceDistance;lastDistanceAt=performance.now();distanceUpdatedThisFrame=false;updateHud(true);}
function startCountdown(){resetGame();mode='countdown';countdown=3;countdownStart=performance.now();$('hud').hidden=false;$('rowButton').hidden=true;showScreen('countdownScreen');$('countdownNumber').textContent='3';}
function beginGame(){mode='playing';elapsed=0;lastFrame=performance.now();lastDeviceDistance=latestDeviceDistance;lastDistanceAt=performance.now();showScreen(null);$('rowButton').hidden=connected;$('hud').hidden=false;$('bottomBar').style.display='flex';}
function endGame(won){if(mode!=='playing')return;mode='ended';$('rowButton').hidden=true;showScreen('endScreen');$('endEyebrow').textContent=won?'MISSION COMPLETE':'RACE OVER';$('endTitle').textContent=won?'YOU ESCAPED!':'THE SHARK CAUGHT YOU!';$('endMessage').textContent=won?'You reached the finish line. Incredible rowing!':'The shark reached the boat before the finish.';$('resultTime').textContent=formatTime(elapsed);$('resultPower').textContent=Math.round(playerPower)+' W'+(powerIsEstimated?'*':'');$('resultDistance').textContent=Math.round(course)+' m';}

// Correct FTMS Rower Data parser: unlike Indoor Bike Data, Rower Data has NO speed field.
// If More Data (bit 0) is clear, Stroke Rate and Stroke Count immediately follow Flags.
function parseRowerData(value){
  const d=new DataView(value.buffer,value.byteOffset,value.byteLength);if(d.byteLength<2)return null;
  const flags=d.getUint16(0,true),has=(bit)=>!!(flags&(1<<bit));let i=2;const out={flags,hex:Array.from(new Uint8Array(d.buffer,d.byteOffset,d.byteLength)).map(v=>v.toString(16).padStart(2,'0')).join(' ')};
  const need=n=>{if(i+n>d.byteLength)throw new Error('Truncated Rower Data packet');};
  try{
    // FTMS Rower Data: bit 0 clear means instantaneous stroke rate/count are present.
    if(!has(0)){need(3);out.spm=d.getUint8(i)*.5;i++;out.strokeCount=d.getUint16(i,true);i+=2;}
    if(has(1)){need(1);out.avgSpm=d.getUint8(i)*.5;i++;}
    if(has(2)){need(3);out.distance=d.getUint8(i)|(d.getUint8(i+1)<<8)|(d.getUint8(i+2)<<16);i+=3;}
    if(has(3)){need(2);out.pace=d.getUint16(i,true);i+=2;}
    if(has(4)){need(2);out.avgPace=d.getUint16(i,true);i+=2;}
    if(has(5)){need(2);out.power=d.getInt16(i,true);i+=2;}
    if(has(6)){need(2);out.avgPower=d.getInt16(i,true);i+=2;}
    if(has(7)){need(2);out.resistance=d.getInt16(i,true);i+=2;}
    if(has(8)){need(5);out.energy=d.getUint16(i,true);i+=2;out.energyPerHour=d.getUint16(i,true);i+=2;out.energyPerMinute=d.getUint8(i);i++;}
    if(has(9)){need(1);out.heartRate=d.getUint8(i);i++;}
    if(has(10)){need(1);out.met=d.getUint8(i)*.1;i++;}
    if(has(11)){need(2);out.elapsed=d.getUint16(i,true);i+=2;}
    if(has(12)){need(2);out.remaining=d.getUint16(i,true);i+=2;}
    out.bytesUsed=i;out.moreData=has(0);return out;
  }catch(err){console.warn('Could not parse FTMS Rower Data',err,out.hex);return null;}
}
function requestMerachDevice(){return navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:[FTMS_SERVICE]}).catch(err=>{const m=String(err?.message||'').toLowerCase();if(err?.name!=='TypeError'&&!m.includes('payload')&&!m.includes('parse'))throw err;return navigator.bluetooth.requestDevice({filters:[{services:[FTMS_SERVICE]}]});});}
async function connectMerach(){
  if(connected){if(validPackets===0){toast('Bluetooth is connected, but no valid rowing data has arrived yet. Pull the handle and check the monitor.');return;}startCountdown();return;}
  if(!navigator.bluetooth){toast('Web Bluetooth is unavailable here. Open this page in Bluefy.');return;}
  try{toast('Searching for your Merach Q1S…');latestDeviceDistance=null;lastDeviceDistance=null;deviceDistanceAvailable=false;device=await requestMerachDevice();device.addEventListener('gattserverdisconnected',onDisconnect);const server=await device.gatt.connect();const service=await server.getPrimaryService(FTMS_SERVICE);rowerCharacteristic=await service.getCharacteristic(ROWER_DATA_CHAR);rowerCharacteristic.addEventListener('characteristicvaluechanged',onRowingData);await rowerCharacteristic.startNotifications();connected=true;validPackets=0;invalidPackets=0;packetCount=0;lastNotify=performance.now();setConnection('CONNECTED · WAITING FOR DATA','connected');$('connectBtn').textContent='START RACE · MERACH CONNECTED ✓';$('deviceNote').textContent='Bluetooth link established. Pull the handle and confirm the live data changes before starting.';$('inputMode').textContent='WAITING FOR LIVE Q1S DATA';dataSource='WAITING FOR Q1S DATA';updateHud(true);toast('Connected to '+(device.name||'Merach Q1S')+'. Now pull the handle to verify data.');
  }catch(err){console.error('Q1S connection error',err);connected=false;setConnection('NOT CONNECTED','error');$('deviceNote').textContent=err.message||'Connection failed.';toast(err.message||'Could not connect. Wake the rower and retry.');}
}
function onRowingData(event){
  lastNotify=performance.now();packetCount++;const data=parseRowerData(event.target.value);if(!data){invalidPackets++;return;}validPackets++;lastPacketHex=data.hex;lastFlags='0x'+data.flags.toString(16).padStart(4,'0');
  const spmValue=Number.isFinite(data.spm)?data.spm:(Number.isFinite(data.avgSpm)?data.avgSpm:null);
  if(spmValue!==null)targetSpm=Math.max(0,Math.min(60,spmValue));
  if(Number.isFinite(data.distance)){
    latestDeviceDistance=data.distance;deviceDistanceAvailable=true;
    if(lastDeviceDistance!==null&&mode==='playing'){
      let delta=data.distance-lastDeviceDistance;
      // Ignore reset/wrap jumps; normal Q1S FTMS distance increments are small.
      if(delta>0&&delta<=20){course+=delta;const now=performance.now(),dt=Math.max(.05,(now-lastDistanceAt)/1000);const measured=delta/dt;if(measured>.25&&measured<8)targetBoatSpeed=measured;}
    }
    lastDeviceDistance=data.distance;lastDistanceAt=performance.now();
  }
  paceSeconds=Number.isFinite(data.pace)&&data.pace>0&&data.pace<2000?data.pace:(Number.isFinite(data.avgPace)&&data.avgPace>0&&data.avgPace<2000?data.avgPace:null);
  let watts=null;powerIsEstimated=false;
  if(Number.isFinite(data.power)&&data.power>=0){watts=Math.min(500,data.power);}
  else if(Number.isFinite(data.avgPower)&&data.avgPower>=0){watts=Math.min(500,data.avgPower);}
  if(watts!==null){if(watts-lastRawWatts>=12)strokeImpulse=Math.max(strokeImpulse,.8);lastRawWatts=watts;targetWatts=watts;}
  else if(paceSeconds!==null){watts=2.8/Math.pow(paceSeconds/500,3);powerIsEstimated=true;targetWatts=Math.max(0,Math.min(500,watts));}
  else if(spmValue!==null){watts=Math.max(0,Math.min(260,Math.pow(spmValue/30,2)*105));powerIsEstimated=true;targetWatts=watts;}
  if(Number.isFinite(data.strokeCount)){if(lastStrokeCount!==null&&data.strokeCount>lastStrokeCount)strokeImpulse=Math.max(strokeImpulse,1);lastStrokeCount=data.strokeCount;}
  if(Number.isFinite(data.distance)){dataSource='FTMS DISTANCE';}
  else if(paceSeconds!==null){const paceSpeed=500/paceSeconds;targetBoatSpeed=targetBoatSpeed>0?targetBoatSpeed*.68+paceSpeed*.32:paceSpeed;dataSource='FTMS PACE';}
  else if(watts!==null){const powerSpeed=Math.pow(Math.max(0,watts)/2.8,1/3);targetBoatSpeed=targetBoatSpeed>0?targetBoatSpeed*.72+powerSpeed*.28:powerSpeed;dataSource=powerIsEstimated?'ESTIMATED POWER':'FTMS POWER';}
  else if(spmValue!==null){const cadenceSpeed=Math.max(1.5,Math.min(4.3,spmValue/10));targetBoatSpeed=targetBoatSpeed>0?targetBoatSpeed*.72+cadenceSpeed*.28:cadenceSpeed;dataSource='CADENCE ESTIMATE';}
  lastDataLabel=`${spmValue===null?'—':spmValue.toFixed(1)} SPM · ${watts===null?'—':Math.round(watts)} W · ${paceSeconds===null?'—':formatTime(paceSeconds)+'/500m'} · ${data.distance??'—'} m`;
  if($('deviceNote'))$('deviceNote').textContent='LIVE DATA: '+lastDataLabel+' · '+dataSource+' · '+validPackets+' packets · flags '+lastFlags+' · raw '+lastPacketHex;
  if($('diagRaw'))$('diagRaw').textContent=`Flags ${lastFlags} | ${lastPacketHex}`;
  if($('diagValues'))$('diagValues').textContent=`SPM ${data.spm??'—'} · avgSPM ${data.avgSpm??'—'} · pace ${data.pace??'—'} · power ${data.power??data.avgPower??'—'} · distance ${data.distance??'—'} · stroke ${data.strokeCount??'—'}`;
  if($('dataStatus'))$('dataStatus').textContent='LIVE Q1S · '+dataSource+' · '+lastDataLabel+' · packets '+validPackets+'/'+packetCount+' · '+lastFlags;
}
function onDisconnect(){connected=false;rowerCharacteristic=null;targetWatts=0;targetSpm=0;targetBoatSpeed=0;deviceDistanceAvailable=false;lastDeviceDistance=null;setConnection('DISCONNECTED','error');$('inputMode').textContent='BLUETOOTH DISCONNECTED';dataSource='DISCONNECTED';if(mode==='playing'){mode='paused';$('rowButton').hidden=true;showScreen('pauseScreen');toast('Rower disconnected. Reconnect before continuing.');}else toast('Merach disconnected.');}

$('connectBtn').addEventListener('click',connectMerach);
$('startManual').addEventListener('click',()=>{connected=false;setConnection('MANUAL MODE');$('inputMode').textContent='TAP OR HOLD TO ROW';startCountdown();});
document.querySelectorAll('.choice').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.choice').forEach(x=>x.classList.remove('active'));b.classList.add('active');difficulty=b.dataset.level;}));
$('howBtn').addEventListener('click',()=>$('howModal').classList.remove('hidden'));$('closeHow').addEventListener('click',()=>$('howModal').classList.add('hidden'));
$('pauseBtn').addEventListener('click',()=>{if(mode==='playing'){mode='paused';$('rowButton').hidden=true;showScreen('pauseScreen');}});
$('resumeBtn').addEventListener('click',()=>{if(mode==='paused'){mode='playing';lastFrame=performance.now();showScreen(null);$('rowButton').hidden=connected;}});
$('quitBtn').addEventListener('click',()=>{mode='menu';$('hud').hidden=true;showScreen('startScreen');});$('againBtn').addEventListener('click',startCountdown);$('homeBtn').addEventListener('click',()=>{mode='menu';$('hud').hidden=true;showScreen('startScreen');});
const rowButton=$('rowButton');let rowPressAt=0;function pressRow(e){e.preventDefault();rowPressAt=performance.now();manualHold=true;rowButton.classList.add('pressing');}function releaseRow(e){if(e)e.preventDefault();manualHold=false;if(mode==='playing'&&performance.now()-rowPressAt<260)manualPulse=Math.max(manualPulse,.7);rowButton.classList.remove('pressing');}rowButton.addEventListener('pointerdown',pressRow);window.addEventListener('pointerup',releaseRow);window.addEventListener('pointercancel',releaseRow);window.addEventListener('keydown',e=>{if(e.code==='Space'&&mode==='playing'&&!connected){e.preventDefault();manualHold=true;}});window.addEventListener('keyup',e=>{if(e.code==='Space')manualHold=false;});

function updateGame(dt){if(mode!=='playing')return;elapsed+=dt;const cfg=cfgs[difficulty];const progress=Math.min(1,course/cfg.courseLength);const stage=Math.min(4,Math.floor(progress*5));
  if(!connected){if(manualHold){manualPulse=Math.min(1,manualPulse+dt*3.5);targetSpm=22+manualPulse*14;targetWatts=35+manualPulse*125;targetBoatSpeed=1.8+manualPulse*1.9;}else{manualPulse=Math.max(0,manualPulse-dt*1.6);targetSpm=manualPulse*20;targetWatts=manualPulse*25;targetBoatSpeed=1.2+manualPulse*1.2;}}
  if(connected&&performance.now()-lastNotify>2500){targetWatts=0;targetSpm=0;targetBoatSpeed=0;lastDataLabel='No fresh rower packets';dataSource='DATA STALE';}
  // Live speed is sourced from FTMS pace/distance first; power is a fallback only.
  if(!deviceDistanceAvailable||!connected){const f=1-Math.exp(-dt*2.0);boatSpeed+=(targetBoatSpeed-boatSpeed)*f;course+=boatSpeed*dt;}
  else {const f=1-Math.exp(-dt*1.8);boatSpeed+=(targetBoatSpeed-boatSpeed)*f;}
  // Shark difficulty advances with course progress, never with a 15-minute countdown.
  const ramp=Math.pow(progress,.9);sharkSpeed=cfg.sharkStart+(cfg.sharkEnd-cfg.sharkStart)*ramp;
  gap=Math.max(0,Math.min(80,gap+(boatSpeed-sharkSpeed)*dt));
  if(gap<=0){endGame(false);return;}
  if(course>=cfg.courseLength){course=cfg.courseLength;endGame(true);return;}
  updateHud();
}
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;
  // Smooth BLE samples for display and physics, but preserve immediate stroke impulses.
  const f=1-Math.exp(-dt*(connected?11:7));playerPower+=(targetWatts-playerPower)*f;currentSPM+=(targetSpm-currentSPM)*f;
  strokeImpulse*=Math.exp(-dt*5.5);
  if(mode==='countdown'){const passed=(now-countdownStart)/1000;const n=3-Math.floor(passed);if(n!==countdown){countdown=n;if(n>0)$('countdownNumber').textContent=String(n);else beginGame();}}
  updateGame(dt);
  const t=now*.001;
  // Row cycle: drive phase follows actual cadence. Athlete leans, arms pull and oars sweep in sync.
  const cadence=Math.max(0,currentSPM);if(mode==='playing'&&cadence>1)rowPhase+=dt*(cadence/60)*Math.PI*2;else rowPhase+=dt*.25;
  const phase=(Math.sin(rowPhase-Math.PI/2)+1)/2;const rowingIntensity=mode==='playing'?Math.max(.08,Math.min(1,playerPower/190+strokeImpulse*.5)):0;
  boat.position.y=Math.sin(t*2.2)*.045;boat.rotation.z=Math.sin(t*1.2)*.012;
  rower.rotation.x=-.16+phase*.32*rowingIntensity;rower.position.z=-.15+phase*.10*rowingIntensity;
  armGroups.forEach(({shoulder,elbow,side})=>{shoulder.rotation.x=-.12+phase*.82*rowingIntensity;shoulder.rotation.y=side*.06;elbow.rotation.x=.12-phase*1.0*rowingIntensity;});
  oarPivots.forEach((o,i)=>{const side=i===0?-1:1;o.rotation.z=side*(.12+phase*.34*rowingIntensity);o.rotation.x=Math.sin(rowPhase)*.08;});
  // Strong river motion: banks, reeds and surface details stream toward the camera as speed rises.
  const flow=(.25+boatSpeed*2.15)*dt;
  scenery.forEach(obj=>{obj.position.z+=flow;if(obj.position.z>24)obj.position.z=-205-Math.random()*28;});
  reeds.forEach(obj=>{obj.position.z+=flow*1.08;if(obj.position.z>24){obj.position.z=-210-Math.random()*25;obj.position.x=Math.sign(obj.position.x)*(14.6+Math.random()*1.4);}});
  // Animate rolling river waves, cross-ripples and sunlight shimmer.
  for(let i=0;i<riverPosition.count;i++){const j=i*3,x=riverBasePositions[j],y=riverBasePositions[j+1];riverPosition.array[j+2]=riverBasePositions[j+2]+.075*Math.sin(x*.62+t*1.7+y*.035)+.045*Math.sin(y*.19-t*2.25)+.025*Math.sin(x*.95+y*.31+t*2.9);}
  riverPosition.needsUpdate=true;if(Math.floor(now/33)%2===0)river.geometry.computeVertexNormals();
  waterMat.color.setHSL(.53,.72,.30+Math.sin(t*1.3)*.018);
  river.position.z=-180+Math.sin(t*.25)*.8;
  // Shark moves along the river toward the camera as the live gap closes.
  const sharkZ=2.2+Math.min(30,gap)*.43;
  shark.position.set(Math.sin(t*.5)*.18,.04+Math.sin(t*2.1)*.11,sharkZ);
  const sharkScale=1.0+Math.max(0,(42-gap)/42)*.28;shark.scale.setScalar(sharkScale);
  shark.rotation.y=Math.sin(t*.7)*.035;tailGroup.rotation.y=Math.sin(t*3.4)*.28;
  camera.position.x+=(boat.position.x*.25-camera.position.x)*.035;camera.lookAt(0,1.0,0);
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));});
window.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing'){mode='paused';$('rowButton').hidden=true;showScreen('pauseScreen');}});
$('hud').hidden=true;$('rowButton').hidden=true;setConnection('MANUAL MODE');updateHud(true);
