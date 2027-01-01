import * as THREE from 'three';
import './style.css';

// SHARK ESCAPE 3D — Merach Q1S / Bluefy build
// Immersive chase camera behind the athlete, looking downriver toward the approaching shark.
const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const scene = new THREE.Scene();
const mobileLite = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && innerWidth < 1100);
const horizonColor = new THREE.Color(0xd8c5a3);
scene.background = horizonColor;
scene.fog = new THREE.FogExp2(0xd5c3a2, mobileLite ? 0.00135 : 0.00108);
const camera = new THREE.PerspectiveCamera(54, innerWidth / innerHeight, 0.1, 700);
camera.position.set(0, 8.1, 22.5);
camera.lookAt(0, 1.8, -37);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobileLite, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobileLite ? 1.15 : 1.55));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !mobileLite;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.info.autoReset = true;
// Bluefy/iOS fallback: cap shader and shadow cost on touch devices.
if(mobileLite){renderer.shadowMap.enabled=false;renderer.setClearColor(0xd8c5a3,1);}
scene.add(new THREE.HemisphereLight(0xb8d3df, 0x765b3c, 1.35));
const fillLight = new THREE.DirectionalLight(0x9eb9c4, .48); fillLight.position.set(28, 18, 8); scene.add(fillLight);
const sun = new THREE.DirectionalLight(0xffd09a, 2.55);
sun.position.set(-26, 18, -34); sun.castShadow = !mobileLite; sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left=-65; sun.shadow.camera.right=65; sun.shadow.camera.top=65; sun.shadow.camera.bottom=-65; scene.add(sun);

const mat = (color, roughness=.75, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
// Procedural lake surface: scrolling multi-frequency waves, Fresnel sky reflection,
// a narrow golden sun path and restrained sparkle. No external textures or CORS requests.
const waterMat = new THREE.ShaderMaterial({
  uniforms: { uTime:{value:0}, uSpeed:{value:0}, uSunDir:{value:new THREE.Vector3(-.48,.42,-.76).normalize()}, uDeep:{value:new THREE.Color(0x174d4c)}, uShallow:{value:new THREE.Color(0x66816e)}, uSky:{value:new THREE.Color(0xd9c8a7)}, uSun:{value:new THREE.Color(0xffd69b)} },
  vertexShader: `uniform float uTime; uniform float uSpeed; varying vec3 vWorld; varying vec2 vUv; varying vec3 vNormalW; void main(){ vUv=uv; vec3 p=position; float t=uTime; float a=sin(p.x*.19+t*1.1+p.y*.035)*.10; float b=sin(p.y*.31-t*1.45)*.055; float c=sin((p.x+p.y)*.42+t*1.8)*.025; p.z+=a+b+c; vec4 world=modelMatrix*vec4(p,1.0); vWorld=world.xyz; vNormalW=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*world; }`,
  fragmentShader: `uniform float uTime; uniform float uSpeed; uniform vec3 uSunDir; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSky; uniform vec3 uSun; varying vec3 vWorld; varying vec2 vUv; varying vec3 vNormalW;
  float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float noise21(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+vec2(1.,1.)),f.x),f.y);}
  void main(){float t=uTime;vec2 q=vWorld.xz;float a=sin(q.x*.16+t*.72+q.y*.025),b=sin(q.y*.24-t*.92),c=sin((q.x+q.y)*.43+t*1.3),d=sin(q.x*.82-q.y*.57-t*2.1);float fine=noise21(q*.85+vec2(t*.08,-t*.12));vec3 n=normalize(vec3(-(a*.10+c*.035+d*.012),1.0,-(b*.10+c*.04+d*.015)));vec3 viewDir=normalize(cameraPosition-vWorld);float fres=pow(1.0-max(dot(n,viewDir),0.0),3.2);float depth=clamp(.32+abs(vWorld.y+.48)*.12+length(q)*.0008,0.0,1.0);vec3 water=mix(uShallow,uDeep,depth);float horizon=pow(1.0-max(viewDir.y,0.0),1.55);vec3 reflectedSky=mix(vec3(.76,.69,.55),uSky,clamp(viewDir.y*.72+.25,0.0,1.0));float mountainBand=smoothstep(.02,.18,abs(sin(q.x*.035+sin(q.y*.009)*.8)));reflectedSky=mix(reflectedSky,vec3(.105,.17,.16),mountainBand*.26*horizon);float cloud= noise21(q*.012+vec2(t*.008,0.0));reflectedSky=mix(reflectedSky,vec3(.91,.79,.61),smoothstep(.58,.79,cloud)*.13*horizon);vec3 color=mix(water,reflectedSky,fres*.78);float sunSpec=pow(max(dot(reflect(-normalize(uSunDir),n),viewDir),0.0),68.0);float sunPath=exp(-abs(q.x+q.y*.075)*.043)*pow(max(dot(viewDir,normalize(uSunDir)),0.0),1.25);float glitter=pow(max(0.0,sin(q.x*1.9+t*2.4)*sin(q.y*1.3-t*2.0)),12.0)*(.02+.06*fine);color+=uSun*(sunSpec*.36+sunPath*.30+glitter)*(0.65+uSpeed*.09);float foam=pow(max(0.0,sin(q.x*.75+q.y*.21+t*2.8)),18.0)*.025;color+=vec3(.72,.82,.77)*foam;gl_FragColor=vec4(color,1.0);}`,
  side:THREE.FrontSide
});
const lakeWidth = 150;
const river = new THREE.Mesh(new THREE.PlaneGeometry(lakeWidth, 460, mobileLite ? 40 : 88, mobileLite ? 96 : 190), waterMat);
river.rotation.x = -Math.PI/2; river.position.set(0, -.48, -190); river.receiveShadow = !mobileLite; scene.add(river);
// The open lake is intentionally much wider than the old race channel.
const riverPosition = river.geometry.attributes.position;
const riverBasePositions = riverPosition.array.slice();
const bankMat = mat(0x7b8060), sandMat = mat(0xb3a17c), grassMat = mat(0x586d4a);
for (const side of [-1,1]) {
  const bank = new THREE.Mesh(new THREE.BoxGeometry(30, 2.2, 470), bankMat);
  bank.position.set(side*88, -.25, -190); bank.receiveShadow = !mobileLite; scene.add(bank);
  const shore = new THREE.Mesh(new THREE.BoxGeometry(10, .3, 470), sandMat);
  shore.position.set(side*72, -.18, -190); scene.add(shore);
  const grass = new THREE.Mesh(new THREE.BoxGeometry(18, .45, 470), grassMat);
  grass.position.set(side*82, .08, -190); scene.add(grass);
}

// Layered rounded alpine ridges: overlapping smooth silhouettes soften into the mist.
const ridgeMats=[mat(0x87918a,1),mat(0x6f817c,1),mat(0x526d69,1)];
for(let layer=0;layer<3;layer++){
  const z=-285-layer*34, count=17;
  for(let i=0;i<count;i++){
    const x=-145+i*18+(Math.random()-.5)*8, h=16+Math.random()*25-layer*3, w=17+Math.random()*12;
    const ridge=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),ridgeMats[layer]);
    ridge.scale.set(w,h*.72,13+Math.random()*8); ridge.position.set(x,h*.45-1,z+(Math.random()-.5)*12); scene.add(ridge);
  }
}

// Distant alpine forest: InstancedMesh keeps hundreds of varied trees inexpensive on mobile.
const scenery=[];
const forestTrunkMat=mat(0x554331,.96), pineMats=[mat(0x294d3d,.94),mat(0x365d46,.94),mat(0x496b4d,.96),mat(0x6c7950,.98)];
const treeCount=mobileLite?150:270;
const treeDummy=new THREE.Object3D();
const trunkGeo=new THREE.CylinderGeometry(.12,.24,2.8,7);
const trunkInstances=new THREE.InstancedMesh(trunkGeo,forestTrunkMat,treeCount);
const pineGeos=[new THREE.ConeGeometry(1.45,3.0,9),new THREE.ConeGeometry(1.18,2.6,9),new THREE.ConeGeometry(.88,2.25,9)];
const pineInstances=pineGeos.map((geo,i)=>new THREE.InstancedMesh(geo,pineMats[i%pineMats.length],treeCount));
const leafyGeo=new THREE.IcosahedronGeometry(1,2);
const leafyInstances=new THREE.InstancedMesh(leafyGeo,pineMats[3],Math.floor(treeCount*.22));
const forestData=[];
for(let i=0;i<treeCount;i++){
  const side=i%2?1:-1, z=-238+Math.random()*260, x=side*(76+Math.random()*22), h=.72+Math.random()*1.45, rot=(Math.random()-.5)*.45;
  forestData.push({x,z,h,rot,side});
  treeDummy.position.set(x,1.35*h,z);treeDummy.rotation.set(0,rot,0);treeDummy.scale.set(h,h,h);treeDummy.updateMatrix();trunkInstances.setMatrixAt(i,treeDummy.matrix);
  for(let j=0;j<3;j++){treeDummy.position.set(x, (2.1+j*1.18)*h,z);treeDummy.rotation.set(0,rot+j*.7,0);treeDummy.scale.set(h*(1.0-j*.12),h*(1.0-j*.08),h*(1.0-j*.12));treeDummy.updateMatrix();pineInstances[j].setMatrixAt(i,treeDummy.matrix);}
}
trunkInstances.instanceMatrix.needsUpdate=true;scene.add(trunkInstances);pineInstances.forEach(m=>{m.instanceMatrix.needsUpdate=true;scene.add(m);});
for(let i=0;i<leafyInstances.count;i++){const d=forestData[(i*4)%forestData.length];treeDummy.position.set(d.x+(Math.random()-.5)*4,2.6+d.h*1.6,d.z+(Math.random()-.5)*3);treeDummy.rotation.set(Math.random(),Math.random()*6,Math.random());treeDummy.scale.set(1.8+d.h,1.2+d.h,1.7+d.h);treeDummy.updateMatrix();leafyInstances.setMatrixAt(i,treeDummy.matrix);}
leafyInstances.instanceMatrix.needsUpdate=true;scene.add(leafyInstances);
// Rounded shoreline boulders, also instanced to avoid hundreds of draw calls.
const rockGeo=new THREE.DodecahedronGeometry(1,1),rockMat=mat(0x77786a,.98),rockCount=mobileLite?35:65;
const rocks=new THREE.InstancedMesh(rockGeo,rockMat,rockCount);
for(let i=0;i<rockCount;i++){const side=i%2?1:-1;treeDummy.position.set(side*(69+Math.random()*11),.45,-230+Math.random()*250);treeDummy.rotation.set(Math.random()*.3,Math.random()*6,Math.random()*.3);const r=.5+Math.random()*1.5;treeDummy.scale.set(r,r*.58,r*1.35);treeDummy.updateMatrix();rocks.setMatrixAt(i,treeDummy.matrix);}
rocks.instanceMatrix.needsUpdate=true;scene.add(rocks);
// Small riverbank reeds in repeating clumps.
const reeds=[];
for(let i=0;i<70;i++){
  const side=i%2?1:-1, g=new THREE.Group();
  for(let k=0;k<4;k++){const blade=new THREE.Mesh(new THREE.ConeGeometry(.055,1.3+Math.random()*.7,5),mat(0x47734d));blade.position.set((Math.random()-.5)*.7,.65,Math.random()*.5);blade.rotation.z=(Math.random()-.5)*.35;g.add(blade);}
  g.position.set(side*(68+Math.random()*5),-.05,-220+Math.random()*240);scene.add(g);reeds.push(g);
}

// Golden-hour procedural sky dome with layered FBM-like cloud bands and a warm sun.
const sky = new THREE.Mesh(new THREE.SphereGeometry(520, 48, 28), new THREE.ShaderMaterial({
  side:THREE.BackSide, depthWrite:false,
  uniforms:{topColor:{value:new THREE.Color(0x6f9fb1)},horizonColor:{value:new THREE.Color(0xe5cda7)},sunColor:{value:new THREE.Color(0xffd49a)},sunDir:{value:new THREE.Vector3(-.48,.42,-.76).normalize()},uTime:{value:0}},
  vertexShader:`varying vec3 vDir; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vDir=normalize(w.xyz-cameraPosition); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader:`uniform vec3 topColor; uniform vec3 horizonColor; uniform vec3 sunColor; uniform vec3 sunDir; uniform float uTime; varying vec3 vDir; float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);} float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+7.1;a*=.5;}return v;} void main(){vec3 d=normalize(vDir);float h=clamp(d.y*.5+.5,0.,1.);vec3 c=mix(horizonColor,topColor,smoothstep(.30,.94,h));vec2 cloudUV=vec2(atan(d.z,d.x)*1.35,d.y*5.0+uTime*.006);float clouds=fbm(cloudUV*2.2);float cloudMask=smoothstep(.56,.78,clouds)*smoothstep(.06,.32,d.y);c=mix(c,vec3(1.0,.88,.70),cloudMask*.32);float sunDot=max(dot(d,normalize(sunDir)),0.0);float disc=pow(sunDot,260.);float glow=pow(sunDot,10.);c+=sunColor*(disc*.95+glow*.24);gl_FragColor=vec4(c,1.0);}`
})); scene.add(sky);
const sunGlow = new THREE.Mesh(new THREE.SphereGeometry(4.8,24,16), new THREE.MeshBasicMaterial({color:0xffdfae,transparent:true,opacity:.24})); sunGlow.position.set(-105,55,-180); scene.add(sunGlow);
// Long, softly sloped riverbanks add a more natural alpine channel silhouette.
const bankSlopeMat=mat(0x66885d,1), distantForestMat=mat(0x355f4a,1);
for(const side of [-1,1]){
  const slopeGeo=new THREE.BufferGeometry();
  const verts=new Float32Array([side*69,-.3,-390, side*91,2.0,-390, side*69,-.3,35, side*91,2.0,35]);
  slopeGeo.setAttribute('position',new THREE.BufferAttribute(verts,3));slopeGeo.setIndex([0,2,1,1,2,3]);slopeGeo.computeVertexNormals();
  const slope=new THREE.Mesh(slopeGeo,new THREE.MeshStandardMaterial({color:0x78956a,roughness:1,side:THREE.DoubleSide}));scene.add(slope);
}
// Race buoys and faint lane ropes provide scale and a professional regatta feel.
const buoyMats=[mat(0x9e9b83,.72),mat(0xb18a5d,.72),mat(0x777d73,.72)];
const buoys=[];
for(let z=-205;z<8;z+=17){for(const side of [-1,1]){const buoy=new THREE.Group();const ball=new THREE.Mesh(new THREE.SphereGeometry(.16,12,8),buoyMats[(Math.floor(Math.abs(z)/17)+(side===1?1:0))%3]);ball.scale.y=.82;ball.position.y=-.12;buoy.add(ball);const stem=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.45,6),mat(0xf3eee0));stem.position.y=.18;buoy.add(stem);buoy.position.set(side*(18+Math.random()*5),-.08,z);scene.add(buoy);buoys.push(buoy);}}
// Small alpine boathouse and lakeside chalets on the distant banks.
function addChalet(x,z,scale=1){const g=new THREE.Group();const wall=new THREE.Mesh(new THREE.BoxGeometry(3.1*scale,2.1*scale,2.6*scale),mat(0xe1d2b4));wall.position.y=1.05*scale;g.add(wall);const roofGeo=new THREE.ConeGeometry(2.35*scale,1.5*scale,4);const roof=new THREE.Mesh(roofGeo,mat(0x75463a));roof.rotation.y=Math.PI/4;roof.position.y=2.8*scale;roof.scale.z=.8;g.add(roof);const door=new THREE.Mesh(new THREE.BoxGeometry(.55*scale,1.15*scale,.08),mat(0x594235));door.position.set(0,.58*scale,1.34*scale);g.add(door);g.position.set(x,0,z);scene.add(g);scenery.push(g);}
addChalet(-74,-178,.9);addChalet(79,-205,1.1);addChalet(72,-145,.72);
// Sparse lily pads and a distant weathered timber dock add quiet lakeside detail.
const lilyMat=mat(0x526b43,.9);for(let i=0;i<34;i++){const side=i%2?1:-1;const pad=new THREE.Mesh(new THREE.CircleGeometry(.38+Math.random()*.34,12),lilyMat);pad.rotation.x=-Math.PI/2;pad.position.set(side*(61+Math.random()*8),-.39,-210+Math.random()*220);pad.rotation.z=Math.random()*Math.PI;scene.add(pad);}
function addDock(x,z){const g=new THREE.Group(),wood=mat(0x766044,.92);const deck=new THREE.Mesh(new THREE.BoxGeometry(5.2,.22,1.5),wood);deck.position.y=.2;g.add(deck);for(const dx of [-2,2])for(const dz of [-.48,.48]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.10,.12,1.2,8),wood);post.position.set(dx,-.25,dz);g.add(post);}g.position.set(x,0,z);scene.add(g);scenery.push(g);}addDock(-68,-160);

// Atmospheric bird silhouettes, animated gently above the valley.
const birds=[];for(let i=0;i<7;i++){const b=new THREE.Group();const bm=new THREE.LineBasicMaterial({color:0x304b50,transparent:true,opacity:.62});const l1=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.42,0,0),new THREE.Vector3(0,.16,0)]),bm);const l2=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,.16,0),new THREE.Vector3(.42,0,0)]),bm);b.add(l1,l2);b.position.set(-55+i*18,18+Math.sin(i)*3,-105-i*16);scene.add(b);birds.push(b);}

// Procedural carbon-fibre weave for the racing shell; generated locally, no image downloads.
function makeWeaveTexture(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#dce5e3';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=8)for(let x=0;x<256;x+=8){const v=((x/8+y/8)%2)?224:196;g.fillStyle=`rgb(${v},${v+5},${v+3})`;g.fillRect(x,y,7,7);g.fillStyle='rgba(255,255,255,.45)';g.fillRect(x,y,7,1);g.fillStyle='rgba(30,48,49,.18)';g.fillRect(x,y+7,7,1);}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,8);t.colorSpace=THREE.SRGBColorSpace;return t;}
const shellWeave=makeWeaveTexture();
const shellMaterial=new THREE.MeshPhysicalMaterial({color:0xe8eeeb,map:shellWeave,roughness:.24,metalness:.18,clearcoat:.9,clearcoatRoughness:.16});
// Boat, viewed from the bow-facing rower side.
const boat = new THREE.Group(); scene.add(boat);
const hull = new THREE.Mesh(new THREE.CapsuleGeometry(.48,5.7,8,24),shellMaterial);
hull.rotation.x=Math.PI/2; hull.scale.set(.64,.42,1.28); hull.position.y=.1; hull.castShadow=true; boat.add(hull);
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
const rower = new THREE.Group(); boat.add(rower); rower.position.set(0,.72,-.15); rower.scale.set(1.13,1.12,1.0); rower.rotation.y=0; // athlete faces +Z toward the viewer; the scull advances toward the player while the shark approaches from the far/top end of the river
const skin=mat(0xc98e68), singlet=mat(0x173f69), shorts=mat(0x152b42), white=mat(0xf2f4ef), shoeMat=mat(0x202a31), hair=mat(0x3b3028);
function capsuleBetween(parent,a,b,r,material){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(r,Math.max(.01,d.length()-r*2),4,8),material);mesh.position.copy(A.add(B).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());mesh.castShadow=true;parent.add(mesh);return mesh;}
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.78,6,16),singlet);torso.position.set(0,1.05,.05);torso.rotation.x=-.16;torso.castShadow=true;rower.add(torso);
// Athletic shoulder/chest silhouette for a competitive single-scull athlete.
for(const side of [-1,1]){const shoulderCap=new THREE.Mesh(new THREE.SphereGeometry(.23,16,12),singlet);shoulderCap.scale.set(1,.78,.92);shoulderCap.position.set(side*.39,1.36,.08);rower.add(shoulderCap);}
const chestStripe=new THREE.Mesh(new THREE.BoxGeometry(.19,.72,.018),mat(0xe7f3f4,.55));chestStripe.position.set(0,1.08,.43);rower.add(chestStripe);
const shortsMesh=new THREE.Mesh(new THREE.BoxGeometry(.7,.34,.58),shorts);shortsMesh.position.set(0,.48,-.05);rower.add(shortsMesh);
const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),skin);head.position.set(0,1.78,.18);head.castShadow=true;rower.add(head);
const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.275,16,8,0,Math.PI*2,0,Math.PI*.55),hair);hairCap.position.set(0,1.84,.16);rower.add(hairCap);
// Front-facing elite single-scull athlete: race singlet, bib, face and athletic proportions.
const frontPanel=new THREE.Mesh(new THREE.BoxGeometry(.43,.78,.035),mat(0x245b83,.65));frontPanel.position.set(0,1.08,.405);rower.add(frontPanel);
for(let k=0;k<3;k++){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.055,.62,.025),mat(k===1?0xf2eee0:0x58d8c8,.55));stripe.position.set((k-1)*.12,1.08,.43);rower.add(stripe);}
// Subtle neck, jaw, ears and facial features so the athlete reads as a real competitor rather than a featureless mannequin.
const neck=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,.25,12),skin);neck.position.set(0,1.58,.12);rower.add(neck);
for(const side of [-1,1]){const ear=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),skin);ear.position.set(side*.255,1.78,.16);rower.add(ear);const eye=new THREE.Mesh(new THREE.SphereGeometry(.028,8,6),mat(0x17232a,.35));eye.position.set(side*.095,1.80,.414);rower.add(eye);}
const nose=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8),skin);nose.scale.set(.7,1.25,.8);nose.position.set(0,1.73,.43);rower.add(nose);
const mouthLine=new THREE.Mesh(new THREE.BoxGeometry(.105,.018,.012),mat(0x704a3d));mouthLine.position.set(0,1.665,.418);rower.add(mouthLine);
// Close-fitting racing cap, with a small front brim.
const capPeak=new THREE.Mesh(new THREE.BoxGeometry(.34,.045,.23),hair);capPeak.position.set(0,1.78,.34);rower.add(capPeak);
const bib=new THREE.Mesh(new THREE.BoxGeometry(.28,.32,.025),mat(0xf2f4ef,.55));bib.position.set(0,1.12,.43);rower.add(bib);
// Elite sculler finishing details: fitted race singlet piping, shoulder seams, wrist bands and rowing gloves.
const suitTrim=mat(0x56d8c9,.48), gloveMat=mat(0xe7eceb,.62), seamMat=mat(0x9edbd5,.55);
for(const side of [-1,1]){const seam=new THREE.Mesh(new THREE.BoxGeometry(.035,.68,.022),seamMat);seam.position.set(side*.29,1.08,.405);rower.add(seam);const wrist=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.11,12),gloveMat);wrist.rotation.z=Math.PI/2;wrist.position.set(side*.62,1.20,.72);rower.add(wrist);const glove=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),gloveMat);glove.position.set(side*.68,1.20,.78);rower.add(glove);}
const collar=new THREE.Mesh(new THREE.TorusGeometry(.17,.035,8,24),suitTrim);collar.position.set(0,1.48,.24);collar.rotation.x=Math.PI/2;rower.add(collar);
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
// Oar-catch puddles: a small reusable pool of transparent expanding rings.
const puddleRings=[]; const puddleMat=new THREE.MeshBasicMaterial({color:0xe9f0d9,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide});
function spawnPuddle(x,z){const ring=new THREE.Mesh(new THREE.RingGeometry(.82,1.0,40),puddleMat.clone());ring.rotation.x=-Math.PI/2;ring.position.set(x,-.405,z);ring.scale.setScalar(.22);ring.userData={age:0,life:1.7};scene.add(ring);puddleRings.push(ring);if(puddleRings.length>26){const old=puddleRings.shift();scene.remove(old);old.geometry.dispose();old.material.dispose();}}
let lastStrokePhase=0;

const FTMS_SERVICE='00001826-0000-1000-8000-00805f9b34fb';
const ROWER_DATA_CHAR='00002ad1-0000-1000-8000-00805f9b34fb';
let mode='menu',difficulty='medium',connected=false,device=null,rowerCharacteristic=null;
let elapsed=0,gap=20,course=0,playerPower=0,targetWatts=0,currentSPM=0,targetSpm=0,strokeImpulse=0,lastStrokeCount=null,lastRawWatts=0,lastHudUpdate=0,lastNotify=0;
let boatSpeed=0,targetBoatSpeed=0,sharkSpeed=2.2,manualHold=false,manualPulse=0,countdownStart=0,countdown=3,lastFrame=performance.now(),rowPhase=0;
let lastSpmSample=null,lastDeviceCourse=0,deviceDistanceOrigin=null,deviceCourseAt=0,lastStrokeAt=0;
let powerIsEstimated=false,lastPacketHex='—',lastFlags='—',lastDataLabel='Waiting for first rowing data';
let latestDeviceDistance=null,lastDeviceDistance=null,lastDistanceAt=0,deviceDistanceAvailable=false,validPackets=0,invalidPackets=0,packetCount=0,paceSeconds=null,dataSource='WAITING FOR Q1S DATA';
let distanceUpdatedThisFrame=false;
const cfgs={easy:{sharkStart:3.15,sharkEnd:4.25,courseLength:3000},medium:{sharkStart:3.65,sharkEnd:4.95,courseLength:3000},hard:{sharkStart:4.15,sharkEnd:5.65,courseLength:3000}};
const stageNames=['THE ESCAPE','THE PURSUIT','THE CHASE','THE DANGER ZONE','THE FINAL ESCAPE'];
function toast(message){const e=$('toast');e.textContent=message;e.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.classList.remove('show'),3400);}
function setConnection(text,state=''){const e=$('connection');e.className='connection '+state;e.querySelector('span').textContent=text;}
function showScreen(id){document.querySelectorAll('.overlay').forEach(e=>e.classList.add('hidden'));if(id)$(id).classList.remove('hidden');}
function formatTime(s){s=Math.max(0,Math.floor(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function updateHud(force=false){const now=performance.now();if(!force&&now-lastHudUpdate<1000/15)return;lastHudUpdate=now;const cfg=cfgs[difficulty],progress=Math.min(1,course/cfg.courseLength);$('progressText').textContent=Math.round(progress*100)+'%';$('progressFill').style.width=(progress*100)+'%';$('elapsed').textContent=Math.round(course).toLocaleString()+' m';$('raceTotal').textContent=cfg.courseLength.toLocaleString()+' m';$('gap').innerHTML=Math.max(0,gap).toFixed(1)+' <em>m</em>';$('watts').innerHTML=Math.round(playerPower)+' <em>W</em>';$('spm').textContent=Math.round(currentSPM)+' SPM';$('speed').innerHTML=boatSpeed.toFixed(2)+' <em>m/s</em>';$('stage').textContent='STAGE '+(Math.min(5,Math.floor(progress*5)+1))+' · '+stageNames[Math.min(4,Math.floor(progress*5))]+' · '+formatTime(elapsed);$('threatFill').style.width=Math.max(0,Math.min(100,(1-gap/20)*100))+'%';$('threatFill').style.background=gap<6?'#ff5555':gap<12?'#ffbd57':'#57e0d0';$('alert').classList.toggle('show',gap<16);$('alert').textContent=gap<6?'DANGER — ROW HARDER!':gap<12?'THE SHARK IS CLOSING IN':'SHARK IN PURSUIT';if($('dataStatus'))$('dataStatus').textContent=(connected?'CONNECTED · ':'')+dataSource+' · '+lastDataLabel+' · packets '+validPackets+'/'+packetCount+' · '+lastFlags;}
function resetGame(){elapsed=0;gap=20;course=0;playerPower=0;targetWatts=0;currentSPM=0;targetSpm=0;strokeImpulse=0;lastStrokeCount=null;lastSpmSample=null;lastRawWatts=0;boatSpeed=0;targetBoatSpeed=0;manualPulse=0;rowPhase=0;lastHudUpdate=0;deviceDistanceAvailable=Number.isFinite(latestDeviceDistance);lastDeviceDistance=latestDeviceDistance;deviceDistanceOrigin=latestDeviceDistance;lastDeviceCourse=0;deviceCourseAt=performance.now();lastDistanceAt=performance.now();distanceUpdatedThisFrame=false;updateHud(true);}
function startCountdown(){resetGame();mode='countdown';countdown=3;countdownStart=performance.now();$('hud').hidden=false;$('rowButton').hidden=true;showScreen('countdownScreen');$('countdownNumber').textContent='3';}
function beginGame(){mode='playing';elapsed=0;lastFrame=performance.now();lastDeviceDistance=latestDeviceDistance;deviceDistanceOrigin=latestDeviceDistance;lastDeviceCourse=0;deviceCourseAt=performance.now();lastDistanceAt=performance.now();showScreen(null);$('rowButton').hidden=connected;$('hud').hidden=false;$('bottomBar').style.display='flex';}
function endGame(won){
  if(mode!=='playing')return;
  $('rowButton').hidden=true;
  $('endEyebrow').textContent=won?'MISSION COMPLETE':'RACE OVER';
  $('endTitle').textContent=won?'YOU ESCAPED!':'THE SHARK CAUGHT YOU!';
  $('endMessage').textContent=won?'You reached the finish line. Incredible rowing!':'The shark caught the boat. Take a breath and try again.';
  $('resultTime').textContent=formatTime(elapsed);
  $('resultPower').textContent=Math.round(playerPower)+' W'+(powerIsEstimated?'*':'');
  $('resultDistance').textContent=Math.round(course)+' m';
  if(won){mode='ended';showScreen('endScreen');return;}
  // Full-screen shark bite: jaws rush toward the viewer, teeth fill the display,
  // then the screen goes completely black before the normal retry screen appears.
  mode='jumpscare';
  $('hud').hidden=true;
  $('bottomBar').style.display='none';
  const scare=$('jumpscare');
  scare.classList.remove('bite','blackout-now');
  scare.classList.add('active');
  scare.setAttribute('aria-hidden','false');
  requestAnimationFrame(()=>scare.classList.add('bite'));
  window.setTimeout(()=>scare.classList.add('blackout-now'),1450);
  window.setTimeout(()=>{
    scare.classList.remove('active','bite','blackout-now');
    scare.setAttribute('aria-hidden','true');
    mode='ended';
    showScreen('endScreen');
    $('hud').hidden=false;
    $('bottomBar').style.display='flex';
  },2350);
}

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
  if(watts!==null){if(watts-lastRawWatts>=8){strokeImpulse=Math.max(strokeImpulse,1);lastStrokeAt=performance.now();}lastRawWatts=watts;targetWatts=watts;}
  // Q1S notifications can arrive in bursts. Treat a new cadence/stroke sample as an immediate drive cue.
  if(spmValue!==null&&lastSpmSample!==null&&spmValue>lastSpmSample+.5){strokeImpulse=Math.max(strokeImpulse,.95);lastStrokeAt=performance.now();}
  if(spmValue!==null)lastSpmSample=spmValue;
  else if(paceSeconds!==null){watts=2.8/Math.pow(paceSeconds/500,3);powerIsEstimated=true;targetWatts=Math.max(0,Math.min(500,watts));}
  else if(spmValue!==null){watts=Math.max(0,Math.min(260,Math.pow(spmValue/30,2)*105));powerIsEstimated=true;targetWatts=watts;}
  if(Number.isFinite(data.strokeCount)){if(lastStrokeCount!==null&&data.strokeCount>lastStrokeCount){strokeImpulse=1.35;lastStrokeAt=performance.now();const cadenceBoost=Math.max(0,Math.min(1,(targetSpm-10)/32));const powerBoost=Number.isFinite(watts)?Math.pow(Math.max(0,watts)/2.8,1/3):0;const strokeSpeed=Math.max(1.4,Math.min(6.2,Math.max(1.4,powerBoost)+cadenceBoost*.45));targetBoatSpeed=targetBoatSpeed>0?Math.max(targetBoatSpeed*.72,strokeSpeed):strokeSpeed;}lastStrokeCount=data.strokeCount;}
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
  const speedBlend=1-Math.exp(-dt*(connected?42:12));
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
  const flow=(.35+boatSpeed*2.55)*dt;
  // Row cycle: drive phase follows actual cadence. Athlete leans, arms pull and oars sweep in sync.
  const cadence=Math.max(0,currentSPM);if(mode==='playing'&&cadence>1)rowPhase+=dt*(cadence/60)*Math.PI*2+strokeImpulse*.035;else rowPhase+=dt*.25;
  const phase=(Math.sin(rowPhase-Math.PI/2)+1)/2;const rowingIntensity=mode==='playing'?Math.max(.08,Math.min(1,playerPower/190+strokeImpulse*.85)):0;
  if(mode==='playing'&&phase>.88&&lastStrokePhase<=.88&&rowingIntensity>.16){spawnPuddle(-2.8,-.35);spawnPuddle(2.8,-.35);}lastStrokePhase=phase;
  puddleRings.forEach((r)=>{r.userData.age+=dt;r.position.z+=flow*.7;const p=Math.min(1,r.userData.age/r.userData.life);r.scale.setScalar(.22+p*1.55);r.material.opacity=(1-p)*.38*rowingIntensity;});
  for(let i=puddleRings.length-1;i>=0;i--){if(puddleRings[i].userData.age>=puddleRings[i].userData.life){const r=puddleRings.splice(i,1)[0];scene.remove(r);r.geometry.dispose();r.material.dispose();}}
  boat.position.y=Math.sin(t*2.2)*.045;boat.rotation.z=Math.sin(t*1.2)*.012;
  rower.rotation.x=-.12+phase*.40*rowingIntensity;rower.rotation.z=Math.sin(rowPhase*.5)*.018*rowingIntensity;rower.position.z=-.15+phase*.14*rowingIntensity;
  armGroups.forEach(({shoulder,elbow,side})=>{shoulder.rotation.x=-.12+phase*.82*rowingIntensity;shoulder.rotation.y=side*.06;elbow.rotation.x=.12-phase*1.0*rowingIntensity;});
  oarPivots.forEach((o,i)=>{const side=i===0?-1:1;o.rotation.z=side*(.12+phase*(.34+strokeImpulse*.12)*rowingIntensity);o.rotation.x=Math.sin(rowPhase)*(.08+strokeImpulse*.035);});
  // Strong river motion: the boat is heading toward the camera, so banks, buoys and surface details stream away toward the horizon.
  scenery.forEach(obj=>{obj.position.z-=flow;if(obj.position.z<-220)obj.position.z=22+Math.random()*18;});
  reeds.forEach(obj=>{obj.position.z-=flow*1.08;if(obj.position.z<-220){obj.position.z=22+Math.random()*18;obj.position.x=Math.sign(obj.position.x)*(14.6+Math.random()*1.4);}});
  // Animate rolling river waves, cross-ripples and sunlight shimmer.
  waterMat.uniforms.uTime.value=t;waterMat.uniforms.uSpeed.value=boatSpeed;sky.material.uniforms.uTime.value=t;
  buoys.forEach(b=>{b.position.z-=flow*.92;if(b.position.z<-215)b.position.z=12+Math.random()*18;b.position.y=-.08+Math.sin(t*2.1+b.position.x)*.055;});
  birds.forEach((b,i)=>{b.position.x+=Math.sin(t*.24+i)*.002;b.position.y+=Math.sin(t*1.4+i)*.035;});
  wakeFoam.forEach((f,i)=>{f.position.z-=flow*1.35;if(f.position.z<-12){f.position.z=2+Math.random()*5;f.position.x=(Math.random()-.5)*2.4;}f.position.x+=Math.sin(t*2+i)*.001;f.scale.setScalar(.65+Math.sin(t*3+i)*.2);});
  sharkWake.forEach((r,i)=>{r.position.z=shark.position.z+Math.cos(t*1.1+i*.5)*.9;r.scale.setScalar(.7+Math.sin(t*2+i*.35)*.12);r.material.opacity=.11+Math.max(0,(36-gap)/36)*.13;});
  currentStreaks.forEach((line,i)=>{line.position.z-=flow*.55;if(line.position.z<-220)line.position.z=10+Math.random()*20;line.position.x+=Math.sin(t*.5+i)*.002;});
  river.position.z=-190+Math.sin(t*.25)*.35;
  // Keep the shark centered at the far/top end of the river view. As the
  // measured gap closes, move it straight downriver toward the rower/camera.
  // A wider Z range makes the approach clearly visible from the top of the screen.
  const sharkZ = -7 - Math.min(40, Math.max(0, gap));
  shark.position.set(0, .02 + Math.sin(t * 2.1) * .10, sharkZ);
  const sharkScale = 1.0 + Math.max(0, (20 - gap) / 20) * .9;
  shark.scale.setScalar(sharkScale);
  shark.rotation.y=Math.PI+Math.sin(t*.7)*.035;tailGroup.rotation.y=Math.sin(t*3.4)*.28;
  camera.position.x+=(boat.position.x*.18-camera.position.x)*.045;camera.position.y=7.8+Math.sin(t*1.8)*.035+Math.sin(rowPhase)*.055*rowingIntensity;camera.position.z=22.5+Math.sin(rowPhase)*.075*rowingIntensity;camera.lookAt(0,1.9,-39);camera.fov=50-Math.min(2,(36-gap)*.035);camera.updateProjectionMatrix();
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,mobileLite?1.15:1.55));});
window.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing'){mode='paused';$('rowButton').hidden=true;showScreen('pauseScreen');}});
$('hud').hidden=true;$('rowButton').hidden=true;setConnection('MANUAL MODE');updateHud(true);
