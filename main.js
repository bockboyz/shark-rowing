import * as THREE from 'three';
import './style.css';

// SHARK ESCAPE 3D — Merach Q1S / Bluefy build
// Immersive chase camera behind the athlete, looking downriver toward the approaching shark.
const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9acbd6);
scene.fog = new THREE.Fog(0x9acbd6, 75, 250);
const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 650);
camera.position.set(0, 5.05, 13.8);
camera.lookAt(0, 1.25, -34);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.28;
renderer.info.autoReset = true;
scene.add(new THREE.HemisphereLight(0xeaf8ff, 0x314d43, 1.95));
const fillLight = new THREE.DirectionalLight(0xb6e4ff, .75); fillLight.position.set(24, 12, 8); scene.add(fillLight);
const sun = new THREE.DirectionalLight(0xfff0d2, 2.35);
sun.position.set(-25, 42, 18); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.camera.left=-45; sun.shadow.camera.right=45; sun.shadow.camera.top=45; sun.shadow.camera.bottom=-45; scene.add(sun);

const mat = (color, roughness=.75, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const waterMat = new THREE.MeshPhysicalMaterial({ color: 0x248fa0, roughness: .2, metalness: .08, clearcoat: .9, clearcoatRoughness: .16, transparent: false });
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

// EPIC ALPINE RIVER ATMOSPHERE: layered sky, warm sun glow, distant haze and race-course details.
const sky = new THREE.Mesh(new THREE.SphereGeometry(520, 40, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: { topColor:{value:new THREE.Color(0x397b9a)}, horizonColor:{value:new THREE.Color(0xd8d9c5)}, sunColor:{value:new THREE.Color(0xffd69a)}, sunDir:{value:new THREE.Vector3(-.48,.55,-.68).normalize()} },
  vertexShader: `varying vec3 vDir; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vDir=normalize(w.xyz-cameraPosition); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform vec3 topColor; uniform vec3 horizonColor; uniform vec3 sunColor; uniform vec3 sunDir; varying vec3 vDir; void main(){ float h=clamp(vDir.y*.5+.5,0.0,1.0); vec3 c=mix(horizonColor,topColor,smoothstep(.38,.92,h)); float sun=pow(max(dot(normalize(vDir),normalize(sunDir)),0.0),180.0); float glow=pow(max(dot(normalize(vDir),normalize(sunDir)),0.0),8.0); c+=sunColor*(sun*.8+glow*.18); gl_FragColor=vec4(c,1.0); }`
})); scene.add(sky);
const sunGlow = new THREE.Mesh(new THREE.SphereGeometry(3.8,24,16), new THREE.MeshBasicMaterial({color:0xffe3b2,transparent:true,opacity:.28})); sunGlow.position.set(-105,72,-245); scene.add(sunGlow);
// Long, softly sloped riverbanks add a more natural alpine channel silhouette.
const bankSlopeMat=mat(0x66885d,1), distantForestMat=mat(0x355f4a,1);
for(const side of [-1,1]){
  const slopeGeo=new THREE.BufferGeometry();
  const verts=new Float32Array([side*14.2,-.3,-390, side*18.5,1.4,-390, side*14.2,-.3,35, side*18.5,1.4,35]);
  slopeGeo.setAttribute('position',new THREE.BufferAttribute(verts,3));slopeGeo.setIndex([0,2,1,1,2,3]);slopeGeo.computeVertexNormals();
  const slope=new THREE.Mesh(slopeGeo,new THREE.MeshStandardMaterial({color:0x78956a,roughness:1,side:THREE.DoubleSide}));scene.add(slope);
}
// Race buoys and faint lane ropes provide scale and a professional regatta feel.
const buoyMats=[mat(0xf6f0df,.38),mat(0xf0a54d,.38),mat(0xd94f43,.38)];
const buoys=[];
for(let z=-205;z<8;z+=17){for(const side of [-1,1]){const buoy=new THREE.Group();const ball=new THREE.Mesh(new THREE.SphereGeometry(.23,14,10),buoyMats[(Math.floor(Math.abs(z)/17)+(side===1?1:0))%3]);ball.scale.y=.82;ball.position.y=-.12;buoy.add(ball);const stem=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.45,6),mat(0xf3eee0));stem.position.y=.18;buoy.add(stem);buoy.position.set(side*(5.2+Math.random()*1.5),-.08,z);scene.add(buoy);buoys.push(buoy);}}
// Small alpine boathouse and lakeside chalets on the distant banks.
function addChalet(x,z,scale=1){const g=new THREE.Group();const wall=new THREE.Mesh(new THREE.BoxGeometry(3.1*scale,2.1*scale,2.6*scale),mat(0xe1d2b4));wall.position.y=1.05*scale;g.add(wall);const roofGeo=new THREE.ConeGeometry(2.35*scale,1.5*scale,4);const roof=new THREE.Mesh(roofGeo,mat(0x75463a));roof.rotation.y=Math.PI/4;roof.position.y=2.8*scale;roof.scale.z=.8;g.add(roof);const door=new THREE.Mesh(new THREE.BoxGeometry(.55*scale,1.15*scale,.08),mat(0x594235));door.position.set(0,.58*scale,1.34*scale);g.add(door);g.position.set(x,0,z);scene.add(g);scenery.push(g);}
addChalet(-17,-178,.9);addChalet(18,-205,1.1);addChalet(17,-145,.72);
// Atmospheric bird silhouettes, animated gently above the valley.
const birds=[];for(let i=0;i<7;i++){const b=new THREE.Group();const bm=new THREE.LineBasicMaterial({color:0x304b50,transparent:true,opacity:.62});const l1=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.42,0,0),new THREE.Vector3(0,.16,0)]),bm);const l2=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,.16,0),new THREE.Vector3(.42,0,0)]),bm);b.add(l1,l2);b.position.set(-24+i*8,12+Math.sin(i)*3,-80-i*12);scene.add(b);birds.push(b);}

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
const rower = new THREE.Group(); boat.add(rower); rower.position.set(0,.72,-.15); rower.scale.set(1.13,1.12,1.0); rower.rotation.y=Math.PI; // athlete faces downriver; player sees the rower's back
const skin=mat(0xc98e68), singlet=mat(0x173f69), shorts=mat(0x152b42), white=mat(0xf2f4ef), shoeMat=mat(0x202a31), hair=mat(0x3b3028);
function capsuleBetween(parent,a,b,r,material){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(r,Math.max(.01,d.length()-r*2),4,8),material);mesh.position.copy(A.add(B).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());mesh.castShadow=true;parent.add(mesh);return mesh;}
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.78,6,16),singlet);torso.position.set(0,1.05,.05);torso.rotation.x=-.16;torso.castShadow=true;rower.add(torso);
// Athletic shoulder/chest silhouette for a competitive single-scull athlete.
for(const side of [-1,1]){const shoulderCap=new THREE.Mesh(new THREE.SphereGeometry(.23,16,12),singlet);shoulderCap.scale.set(1,.78,.92);shoulderCap.position.set(side*.39,1.36,.08);rower.add(shoulderCap);}
const chestStripe=new THREE.Mesh(new THREE.BoxGeometry(.19,.72,.018),mat(0xe7f3f4,.55));chestStripe.position.set(0,1.08,.43);rower.add(chestStripe);
const shortsMesh=new THREE.Mesh(new THREE.BoxGeometry(.7,.34,.58),shorts);shortsMesh.position.set(0,.48,-.05);rower.add(shortsMesh);
const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),skin);head.position.set(0,1.78,.18);head.castShadow=true;rower.add(head);
const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.275,16,8,0,Math.PI*2,0,Math.PI*.55),hair);hairCap.position.set(0,1.84,.16);rower.add(hairCap);
// Rear-facing athlete: remove front-facing facial features and add a detailed race-back singlet.
const backPanel=new THREE.Mesh(new THREE.BoxGeometry(.42,.78,.035),mat(0x245b83,.65));backPanel.position.set(0,1.08,-.405);rower.add(backPanel);
for(let k=0;k<3;k++){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.055,.62,.025),mat(k===1?0xf2eee0:0x58d8c8,.55));stripe.position.set((k-1)*.12,1.08,-.43);rower.add(stripe);}
const capPeak=new THREE.Mesh(new THREE.BoxGeometry(.34,.045,.23),hair);capPeak.position.set(0,1.78,.34);rower.add(capPeak);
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

// Great white shark is downriver, facing back toward the rower and camera.
const shark = new THREE.Group(); scene.add(shark); shark.rotation.y=Math.PI; shark.renderOrder=2;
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

// Animated foam wakes and surface glints around the scull and the approaching shark.
const wakeFoam=[];const foamMat=new THREE.MeshBasicMaterial({color:0xe6fbf7,transparent:true,opacity:.48,depthWrite:false});
for(let i=0;i<34;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.055+Math.random()*.08,7,5),foamMat);f.position.set((Math.random()-.5)*2.2,-.34,-2-Math.random()*7);scene.add(f);wakeFoam.push(f);}
const sharkWake=[];for(let i=0;i<12;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.45+i*.16,.025,5,36),new THREE.MeshBasicMaterial({color:0xd9f7f1,transparent:true,opacity:.22,depthWrite:false}));ring.rotation.x=Math.PI/2;ring.position.y=-.34;scene.add(ring);sharkWake.push(ring);}
// Thin sunlit current streaks: subtle highlights move over the river surface.
const currentStreaks=[];const streakMat=new THREE.MeshBasicMaterial({color:0xd5f7ef,transparent:true,opacity:.13,depthWrite:false});
for(let i=0;i<18;i++){const line=new THREE.Mesh(new THREE.PlaneGeometry(.025,5+Math.random()*8),streakMat);line.rotation.x=-Math.PI/2;line.position.set((Math.random()-.5)*12,-.365,-210+Math.random()*220);scene.add(line);currentStreaks.push(line);}

const FTMS_SERVICE='00001826-0000-1000-8000-00805f9b34fb';
const ROWER_DATA_CHAR='00002ad1-0000-1000-8000-00805f9b34fb';
let mode='menu',difficulty='easy',connected=false,device=null,rowerCharacteristic=null;
let elapsed=0,gap=48,course=0,playerPower=0,targetWatts=0,currentSPM=0,targetSpm=0,strokeImpulse=0,lastStrokeCount=null,lastRawWatts=0,lastHudUpdate=0,lastNotify=0;
let boatSpeed=0,targetBoatSpeed=0,sharkSpeed=2.2,manualHold=false,manualPulse=0,countdownStart=0,countdown=3,lastFrame=performance.now(),rowPhase=0;
let lastSpmSample=null,lastDeviceCourse=0,deviceDistanceOrigin=null,deviceCourseAt=0,lastStrokeAt=0;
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
function resetGame(){elapsed=0;gap=48;course=0;playerPower=0;targetWatts=0;currentSPM=0;targetSpm=0;strokeImpulse=0;lastStrokeCount=null;lastSpmSample=null;lastRawWatts=0;boatSpeed=0;targetBoatSpeed=0;manualPulse=0;rowPhase=0;lastHudUpdate=0;deviceDistanceAvailable=Number.isFinite(latestDeviceDistance);lastDeviceDistance=latestDeviceDistance;deviceDistanceOrigin=latestDeviceDistance;lastDeviceCourse=0;deviceCourseAt=performance.now();lastDistanceAt=performance.now();distanceUpdatedThisFrame=false;updateHud(true);}
function startCountdown(){resetGame();mode='countdown';countdown=3;countdownStart=performance.now();$('hud').hidden=false;$('rowButton').hidden=true;showScreen('countdownScreen');$('countdownNumber').textContent='3';}
function beginGame(){mode='playing';elapsed=0;lastFrame=performance.now();lastDeviceDistance=latestDeviceDistance;deviceDistanceOrigin=latestDeviceDistance;lastDeviceCourse=0;deviceCourseAt=performance.now();lastDistanceAt=performance.now();showScreen(null);$('rowButton').hidden=connected;$('hud').hidden=false;$('bottomBar').style.display='flex';}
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
    if(deviceDistanceOrigin===null)deviceDistanceOrigin=data.distance;
    if(lastDeviceDistance!==null){
      const delta=data.distance-lastDeviceDistance;
      // Use device distance as the authoritative checkpoint; reject resets and corrupt jumps.
      if(delta>0&&delta<=30){
        const now=performance.now(),sampleDt=Math.max(.08,(now-lastDistanceAt)/1000);
        const measured=delta/sampleDt;
        if(measured>.25&&measured<8)targetBoatSpeed=targetBoatSpeed>0?targetBoatSpeed*.35+measured*.65:measured;
        lastDeviceCourse=Math.max(0,data.distance-deviceDistanceOrigin);
        deviceCourseAt=now;
        if(mode==='playing')course=Math.max(course,lastDeviceCourse);
      }
    }
    lastDeviceDistance=data.distance;lastDistanceAt=performance.now();
  }
  paceSeconds=Number.isFinite(data.pace)&&data.pace>0&&data.pace<2000?data.pace:(Number.isFinite(data.avgPace)&&data.avgPace>0&&data.avgPace<2000?data.avgPace:null);
  let watts=null;powerIsEstimated=false;
  if(Number.isFinite(data.power)&&data.power>=0){watts=Math.min(500,data.power);}
  else if(Number.isFinite(data.avgPower)&&data.avgPower>=0){watts=Math.min(500,data.avgPower);}
  if(watts!==null){if(watts-lastRawWatts>=12)strokeImpulse=Math.max(strokeImpulse,1);lastRawWatts=watts;targetWatts=watts;}
  // Q1S notifications can arrive in bursts. Treat a new cadence/stroke sample as an immediate drive cue.
  if(spmValue!==null&&lastSpmSample!==null&&spmValue>lastSpmSample+.5){strokeImpulse=Math.max(strokeImpulse,.95);lastStrokeAt=performance.now();}
  if(spmValue!==null)lastSpmSample=spmValue;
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
  if(connected&&performance.now()-lastNotify>6000){targetWatts=0;targetSpm=0;targetBoatSpeed=0;lastDataLabel='No fresh rower packets';dataSource='DATA STALE';}
  // Fast response: interpolate at render rate, and predict between slower BLE distance notifications.
  // The Q1S cumulative distance remains the authoritative checkpoint; prediction only fills notification gaps.
  const speedBlend=1-Math.exp(-dt*(connected?24:10));
  boatSpeed+=(targetBoatSpeed-boatSpeed)*speedBlend;
  if(!connected||!deviceDistanceAvailable){course+=boatSpeed*dt;}
  else {
    const packetAge=Math.max(0,(performance.now()-deviceCourseAt)/1000);
    const predictedCourse=lastDeviceCourse+boatSpeed*Math.min(packetAge,2.0);
    course=Math.max(course,predictedCourse);
  }
  // Shark difficulty advances with course progress, never with a 15-minute countdown.
  const ramp=Math.pow(progress,.9);sharkSpeed=cfg.sharkStart+(cfg.sharkEnd-cfg.sharkStart)*ramp;
  gap=Math.max(0,Math.min(80,gap+(boatSpeed-sharkSpeed)*dt));
  if(gap<=0){endGame(false);return;}
  if(course>=cfg.courseLength){course=cfg.courseLength;endGame(true);return;}
  updateHud();
}
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;
  // Smooth BLE samples for display and physics, but preserve immediate stroke impulses.
  const f=1-Math.exp(-dt*(connected?26:9));playerPower+=(targetWatts-playerPower)*f;currentSPM+=(targetSpm-currentSPM)*f;
  strokeImpulse*=Math.exp(-dt*5.5);
  if(mode==='countdown'){const passed=(now-countdownStart)/1000;const n=3-Math.floor(passed);if(n!==countdown){countdown=n;if(n>0)$('countdownNumber').textContent=String(n);else beginGame();}}
  updateGame(dt);
  const t=now*.001;
  // Row cycle: drive phase follows actual cadence. Athlete leans, arms pull and oars sweep in sync.
  const cadence=Math.max(0,currentSPM);if(mode==='playing'&&cadence>1)rowPhase+=dt*(cadence/60)*Math.PI*2;else rowPhase+=dt*.25;
  const phase=(Math.sin(rowPhase-Math.PI/2)+1)/2;const rowingIntensity=mode==='playing'?Math.max(.08,Math.min(1,playerPower/190+strokeImpulse*.85)):0;
  boat.position.y=Math.sin(t*2.2)*.045;boat.rotation.z=Math.sin(t*1.2)*.012;
  rower.rotation.x=-.12+phase*.40*rowingIntensity;rower.rotation.z=Math.sin(rowPhase*.5)*.018*rowingIntensity;rower.position.z=-.15+phase*.14*rowingIntensity;
  armGroups.forEach(({shoulder,elbow,side})=>{shoulder.rotation.x=-.12+phase*.82*rowingIntensity;shoulder.rotation.y=side*.06;elbow.rotation.x=.12-phase*1.0*rowingIntensity;});
  oarPivots.forEach((o,i)=>{const side=i===0?-1:1;o.rotation.z=side*(.12+phase*(.34+strokeImpulse*.12)*rowingIntensity);o.rotation.x=Math.sin(rowPhase)*(.08+strokeImpulse*.035);});
  // Strong river motion: banks, reeds and surface details stream toward the camera as speed rises.
  const flow=(.35+boatSpeed*2.55)*dt;
  scenery.forEach(obj=>{obj.position.z+=flow;if(obj.position.z>24)obj.position.z=-205-Math.random()*28;});
  reeds.forEach(obj=>{obj.position.z+=flow*1.08;if(obj.position.z>24){obj.position.z=-210-Math.random()*25;obj.position.x=Math.sign(obj.position.x)*(14.6+Math.random()*1.4);}});
  // Animate rolling river waves, cross-ripples and sunlight shimmer.
  for(let i=0;i<riverPosition.count;i++){const j=i*3,x=riverBasePositions[j],y=riverBasePositions[j+1];riverPosition.array[j+2]=riverBasePositions[j+2]+.115*Math.sin(x*.62+t*1.9+y*.035)+.072*Math.sin(y*.19-t*2.55)+.038*Math.sin(x*.95+y*.31+t*3.1);}
  riverPosition.needsUpdate=true;if(Math.floor(now/33)%2===0)river.geometry.computeVertexNormals();
  waterMat.color.setHSL(.535,.64,.31+Math.sin(t*1.3)*.018);
  buoys.forEach(b=>{b.position.z+=flow*.92;if(b.position.z>12)b.position.z=-215-Math.random()*12;b.position.y=-.08+Math.sin(t*2.1+b.position.x)*.055;});
  birds.forEach((b,i)=>{b.position.x+=Math.sin(t*.24+i)*.002;b.position.y+=Math.sin(t*1.4+i)*.035;});
  wakeFoam.forEach((f,i)=>{f.position.z+=flow*1.35;if(f.position.z>2){f.position.z=-5-Math.random()*5;f.position.x=(Math.random()-.5)*2.4;}f.position.x+=Math.sin(t*2+i)*.001;f.scale.setScalar(.65+Math.sin(t*3+i)*.2);});
  sharkWake.forEach((r,i)=>{r.position.z=shark.position.z+Math.cos(t*1.1+i*.5)*.9;r.scale.setScalar(.7+Math.sin(t*2+i*.35)*.12);r.material.opacity=.11+Math.max(0,(36-gap)/36)*.13;});
  currentStreaks.forEach((line,i)=>{line.position.z+=flow*.55;if(line.position.z>10)line.position.z=-220-Math.random()*20;line.position.x+=Math.sin(t*.5+i)*.002;});
  river.position.z=-180+Math.sin(t*.25)*.8;
  // Keep the shark centered at the far/top end of the river view. As the
  // measured gap closes, move it straight downriver toward the rower/camera.
  // A wider Z range makes the approach clearly visible from the top of the screen.
  const sharkZ = -7 - Math.min(52, Math.max(0, gap));
  shark.position.set(0, .02 + Math.sin(t * 2.1) * .10, sharkZ);
  const sharkScale = 1.0 + Math.max(0, (42 - gap) / 42) * .72;
  shark.scale.setScalar(sharkScale);
  shark.rotation.y=Math.PI+Math.sin(t*.7)*.035;tailGroup.rotation.y=Math.sin(t*3.4)*.28;
  camera.position.x+=(boat.position.x*.18-camera.position.x)*.045;camera.position.y=5.05+Math.sin(t*1.8)*.035;camera.lookAt(0,1.2,-35);camera.fov=48-Math.min(3,(36-gap)*.045);camera.updateProjectionMatrix();
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));});
window.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing'){mode='paused';$('rowButton').hidden=true;showScreen('pauseScreen');}});
$('hud').hidden=true;$('rowButton').hidden=true;setConnection('MANUAL MODE');updateHud(true);
