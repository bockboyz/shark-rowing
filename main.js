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
camera.position.set(0, 16.0, 38.0);
camera.lookAt(0, 5.2, -18);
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

// Photographic alpine environment backdrop. The live shader supplies the foreground lake.
const scenery=[], reeds=[], buoys=[], birds=[];
const backdropTexture=new THREE.TextureLoader().load('./alpine-backdrop.jpg');
backdropTexture.colorSpace=THREE.SRGBColorSpace;
backdropTexture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
// The old panorama plane sat above the camera's downward viewing angle.
// Put the 16:9 panorama in the actual sightline so it is visible behind the lake.
const backdropMaterial=new THREE.MeshBasicMaterial({map:backdropTexture,depthWrite:false,depthTest:false,fog:false});
const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(470,264),backdropMaterial);
backdrop.position.set(0,-41.5,-260);
backdrop.renderOrder=-10;
scene.add(backdrop);
// A few low shoreline silhouettes soften the photographic horizon without geometric mountain blobs.
const shoreMat=mat(0x263f34,1);
for(const side of [-1,1]){
  const bank=new THREE.Mesh(new THREE.BoxGeometry(24,2.4,470),shoreMat);
  bank.position.set(side*83,-.1,-190);scene.add(bank);
}

// Detailed cruise ship model: layered hull, promenade decks, bridge, glazing, balconies and lifeboats.
const boat=new THREE.Group();scene.add(boat);
const hullNavy=mat(0x102b43,.32,.48), hullWhite=mat(0xe7e9e6,.34,.18), deckMat=mat(0xc9c9c1,.72), glassMat=new THREE.MeshPhysicalMaterial({color:0x8eb8c3,metalness:.42,roughness:.16,transparent:true,opacity:.82,clearcoat:1}), railMat=mat(0xb8c3c4,.3,.72), redMat=mat(0xb8322a,.48,.15), darkMat=mat(0x1b2930,.55,.15), warmWindow=new THREE.MeshStandardMaterial({color:0xffd28a,emissive:0x6c3e12,emissiveIntensity:.28,roughness:.35});
function shipBox(w,h,d,material,x,y,z,group=boat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;}
// Long tapered hull using a bevelled-looking sequence of hull sections.
shipBox(7.8,2.5,25,hullNavy,0,1.1,-2);
shipBox(7.2,.7,27,hullWhite,0,2.25,-2.1);
const bow=new THREE.Mesh(new THREE.ConeGeometry(4.0,7.5,4),hullNavy);bow.rotation.x=Math.PI/2;bow.rotation.z=Math.PI/4;bow.scale.set(1,.58,1);bow.position.set(0,1.15,-17.3);bow.castShadow=true;boat.add(bow);
shipBox(7.1,.5,23,deckMat,0,2.75,-1.6);
// Four stepped passenger decks.
const deckLevels=[{w:6.7,h:1.35,d:18,y:3.55,z:-1.4},{w:6.0,h:1.25,d:15.5,y:4.85,z:-2.1},{w:5.2,h:1.15,d:12.5,y:6.05,z:-3.0},{w:4.3,h:1.0,d:8.2,y:7.15,z:-5.1}];
for(const L of deckLevels){shipBox(L.w,L.h,L.d,hullWhite,0,L.y,L.z);shipBox(L.w+.12,.12,L.d+.12,deckMat,0,L.y+L.h/2,L.z);}
// Continuous cabin window bands with mullions and balcony rails.
for(let level=0;level<3;level++){
 const L=deckLevels[level], yy=L.y+.12, half=L.w/2;
 for(const side of [-1,1]){
  shipBox(.045,.68,L.d*.88,railMat,side*(half+.035),yy+.08,L.z);
  for(let i=0;i<Math.floor(L.d/1.05);i++){
   const zz=L.z-L.d*.40+i*.98;
   shipBox(.035,.42,.58,glassMat,side*(half+.055),yy,zz);
   shipBox(.05,.07,.64,railMat,side*(half+.065),yy-.24,zz);
  }
 }
}
// Panoramic bridge glazing and bridge wings.
shipBox(4.25,.95,4.0,glassMat,0,7.75,-8.6);
shipBox(5.8,.18,4.5,hullWhite,0,8.25,-8.6);
shipBox(.7,.9,3.4,hullWhite,-2.55,7.75,-8.6);shipBox(.7,.9,3.4,hullWhite,2.55,7.75,-8.6);
// Twin funnels, red bands, mast and radar.
for(const x of [-1.35,1.35]){const funnel=new THREE.Mesh(new THREE.CylinderGeometry(.62,.78,2.2,20),hullWhite);funnel.position.set(x,8.95,-5.5);boat.add(funnel);const band=new THREE.Mesh(new THREE.CylinderGeometry(.64,.78,.38,20),redMat);band.position.set(x,9.15,-5.5);boat.add(band);const cap=new THREE.Mesh(new THREE.CylinderGeometry(.42,.5,.22,20),darkMat);cap.position.set(x,10.08,-5.5);boat.add(cap);}
const mast=new THREE.Mesh(new THREE.CylinderGeometry(.055,.08,3.0,8),railMat);mast.position.set(0,10.0,-9.5);boat.add(mast);
const radar=new THREE.Mesh(new THREE.BoxGeometry(1.5,.12,.22),hullWhite);radar.position.set(0,11.2,-9.5);boat.add(radar);
// Lifeboats in davits along the upper promenade.
const lifeboatMat=mat(0xd98b35,.52,.05);
for(const side of [-1,1])for(let i=0;i<4;i++){const z=4.2-i*2.6;const pod=new THREE.Mesh(new THREE.CapsuleGeometry(.32,.95,4,10),lifeboatMat);pod.rotation.x=Math.PI/2;pod.scale.set(1,.68,1);pod.position.set(side*3.28,5.0,z);boat.add(pod);const davit=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,1.15,7),railMat);davit.position.set(side*3.55,5.65,z);davit.rotation.z=side*.32;boat.add(davit);}
// Pool and sun deck details aft of the bridge.
const pool=shipBox(2.0,.13,3.4,mat(0x2e9ca9,.18,.18),0,7.0,2.0);pool.position.y=7.0;
for(let i=0;i<6;i++){const lounger=shipBox(.62,.16,1.15,mat(i%2?0xe6e0d2:0x47788a,.75),-1.65+(i%3)*1.65,7.0,4.4+Math.floor(i/3)*1.35);lounger.rotation.y=(i%2?-.08:.08);}
// Stern nameplate and subtle navigation lamps.
shipBox(3.0,.55,.12,hullNavy,0,2.55,10.55);
for(const side of [-1,1]){const lamp=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),new THREE.MeshBasicMaterial({color:side===1?0x36ff83:0xff3434}));lamp.position.set(side*3.4,4.15,7.8);boat.add(lamp);}
const riggers=[],oarPivots=[],oarBlades=[];

// Procedural athletic rower: singlet, shoulders, arms, forearms, legs, shoes and face.
const rower = new THREE.Group(); boat.add(rower); rower.position.set(0,7.08,7.0); rower.scale.set(.001,.001,.001); rower.visible=false; rower.rotation.y=0; // athlete faces +Z toward the viewer; the scull advances toward the player while the shark approaches from the far/top end of the river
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

// LEVIATHAN: enormous deep-water creature with an organic segmented body, plated ridges,
// swept horns, glowing eyes, a broad jaw and animated feelers. Kept as a single scene group
// so the existing distance/chase gameplay continues to control its approach.
const shark = new THREE.Group(); scene.add(shark); shark.rotation.y=Math.PI; shark.renderOrder=2;
const deepScale=new THREE.MeshStandardMaterial({color:0x183d45,roughness:.34,metalness:.18});
const scaleLight=new THREE.MeshStandardMaterial({color:0x39716d,roughness:.38,metalness:.12});
const scaleDark=new THREE.MeshStandardMaterial({color:0x10272e,roughness:.42,metalness:.16});
const underside=new THREE.MeshStandardMaterial({color:0x8b9b88,roughness:.72});
const biolume=new THREE.MeshStandardMaterial({color:0x7ff3d0,emissive:0x21c9a0,emissiveIntensity:1.7,roughness:.22});
const eyeMat=new THREE.MeshStandardMaterial({color:0xffb34d,emissive:0xff5a13,emissiveIntensity:2.2,roughness:.18});
const hornMat=new THREE.MeshStandardMaterial({color:0x24363a,roughness:.28,metalness:.22});
const bodyCore=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),deepScale);bodyCore.scale.set(2.15,1.55,5.9);bodyCore.position.z=.15;bodyCore.castShadow=true;shark.add(bodyCore);
const belly=new THREE.Mesh(new THREE.SphereGeometry(1,40,24),underside);belly.scale.set(1.82,.82,5.25);belly.position.set(0,-.78,.25);shark.add(belly);
// Raised armour plates along the spine.
for(let i=0;i<11;i++){const z=-4.6+i*.92;const plate=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),i%2?scaleLight:scaleDark);plate.scale.set(.72,.38,.7);plate.position.set(0,1.28,z);plate.rotation.x=.18;shark.add(plate);}
// Long swept crown horns and cheek spurs.
function monsterHorn(parent,from,to,r1,r2,material){const A=new THREE.Vector3(...from),B=new THREE.Vector3(...to),d=B.clone().sub(A);const m=new THREE.Mesh(new THREE.ConeGeometry(r1,d.length(),12),material);m.position.copy(A.add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.castShadow=true;parent.add(m);return m;}
for(const side of [-1,1]){monsterHorn(shark,[side*1.0,1.1,-4.25],[side*1.75,2.7,-5.9],.52,.04,hornMat);monsterHorn(shark,[side*1.65,.25,-3.5],[side*2.55,.72,-4.55],.34,.02,scaleLight);}
// Huge head, jaw hinge and mouth cavity at the forward end.
const leviathanHead=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),scaleLight);leviathanHead.scale.set(2.35,1.48,2.25);leviathanHead.position.set(0,.05,-5.25);leviathanHead.castShadow=true;shark.add(leviathanHead);
const jaw=new THREE.Mesh(new THREE.SphereGeometry(1,36,22),scaleDark);jaw.scale.set(2.08,.62,1.75);jaw.position.set(0,-.92,-5.7);shark.add(jaw);
const mouth=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.MeshStandardMaterial({color:0x090f14,roughness:.3}));mouth.scale.set(1.78,.38,.48);mouth.position.set(0,-.45,-6.92);shark.add(mouth);
for(let side of [-1,1])for(let i=0;i<9;i++){const tooth=new THREE.Mesh(new THREE.ConeGeometry(.095,.42,8),new THREE.MeshStandardMaterial({color:0xe8e3cc,roughness:.32}));tooth.position.set(side*(.18+i*.18),-.27,-7.02);tooth.rotation.x=Math.PI;shark.add(tooth);}
// Amber eyes, luminous gill slits and bioluminescent facial markings.
for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.22,20,14),eyeMat);eye.position.set(side*1.92,.48,-6.15);shark.add(eye);const pupil=new THREE.Mesh(new THREE.SphereGeometry(.095,14,10),scaleDark);pupil.position.set(side*2.04,.49,-6.25);shark.add(pupil);for(let g=0;g<4;g++){const slit=new THREE.Mesh(new THREE.CapsuleGeometry(.045,.62,4,8),scaleDark);slit.position.set(side*(1.9+g*.06),-.12,-3.35+g*.34);slit.rotation.z=side*.22;shark.add(slit);}for(let j=0;j<5;j++){const glow=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),biolume);glow.position.set(side*(1.6+j*.07),-.42,-2.8+j*.62);shark.add(glow);}}
// Broad pectoral fins and a powerful forked tail.
function fin(points,material){const shape=new THREE.Shape();shape.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)shape.lineTo(points[i][0],points[i][1]);shape.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(shape),material);m.castShadow=true;return m;}
for(const side of [-1,1]){const p=fin([[0,0],[.35,-.18],[2.8,-1.35],[2.25,-1.55],[.8,-.95]],deepScale);p.rotation.y=side*Math.PI/2;p.position.set(side*1.45,-.35,-1.5);shark.add(p);}
const tailGroup=new THREE.Group();tailGroup.position.set(0,.1,5.4);shark.add(tailGroup);
const tailStem=new THREE.Mesh(new THREE.CapsuleGeometry(.58,2.4,6,16),deepScale);tailStem.rotation.x=Math.PI/2;tailStem.position.z=1.1;tailGroup.add(tailStem);
const tailUpper=fin([[0,0],[-.18,1.2],[-.65,3.2],[-.25,2.5],[0,.35],[.28,2.25],[.72,2.95],[.2,1.0]],scaleLight);tailUpper.rotation.y=Math.PI/2;tailUpper.position.z=2.1;tailGroup.add(tailUpper);
// Four long feelers/tentacles under the head, built as curved tubes with independently animated bases.
const tentacleGroups=[];
for(let side of [-1,1])for(let n=0;n<2;n++){const g=new THREE.Group();g.position.set(side*(.9+n*.38),-.95,-5.9+n*.55);shark.add(g);const pts=[];for(let k=0;k<=12;k++){const u=k/12;pts.push(new THREE.Vector3(side*(.12+u*(1.25+n*.55)), -u*(1.4+n*.5)+Math.sin(u*Math.PI)*.3, -u*(2.2+n*.7)));}const curve=new THREE.CatmullRomCurve3(pts);const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,28,.16-n*.025,10,false),scaleDark);g.add(tube);for(let k=2;k<12;k+=2){const bead=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),biolume);bead.position.copy(curve.getPoint(k/12));g.add(bead);}tentacleGroups.push({g,side,n});}
const tailFin=tailUpper;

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
  $('endMessage').textContent=won?'You reached the finish line. Incredible rowing!':'The leviathan caught the cruise ship. Take a breath and try again.';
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
  if(mode==='playing'&&phase>.88&&lastStrokePhase<=.88&&rowingIntensity>.16){spawnPuddle(-4.0,8.0);spawnPuddle(4.0,8.0);}lastStrokePhase=phase;
  puddleRings.forEach((r)=>{r.userData.age+=dt;r.position.z+=flow*.7;const p=Math.min(1,r.userData.age/r.userData.life);r.scale.setScalar(.22+p*1.55);r.material.opacity=(1-p)*.38*rowingIntensity;});
  for(let i=puddleRings.length-1;i>=0;i--){if(puddleRings[i].userData.age>=puddleRings[i].userData.life){const r=puddleRings.splice(i,1)[0];scene.remove(r);r.geometry.dispose();r.material.dispose();}}
  boat.position.y=Math.sin(t*1.1)*.075;boat.rotation.z=Math.sin(t*.55)*.004;boat.rotation.x=Math.sin(t*.7)*.002;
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
  wakeFoam.forEach((f,i)=>{f.position.z-=flow*1.05;if(f.position.z<-12){f.position.z=5+Math.random()*12;f.position.x=(Math.random()-.5)*7.0;}f.position.x+=Math.sin(t*2+i)*.001;f.scale.setScalar(.65+Math.sin(t*3+i)*.2);});
  sharkWake.forEach((r,i)=>{r.position.z=shark.position.z+Math.cos(t*1.1+i*.5)*.9;r.scale.setScalar(.7+Math.sin(t*2+i*.35)*.12);r.material.opacity=.11+Math.max(0,(36-gap)/36)*.13;});
  currentStreaks.forEach((line,i)=>{line.position.z-=flow*.55;if(line.position.z<-220)line.position.z=10+Math.random()*20;line.position.x+=Math.sin(t*.5+i)*.002;});
  river.position.z=-190+Math.sin(t*.25)*.35;
  // Keep the shark centered at the far/top end of the river view. As the
  // measured gap closes, move it straight downriver toward the rower/camera.
  // A wider Z range makes the approach clearly visible from the top of the screen.
  const sharkZ = -7 - Math.min(40, Math.max(0, gap));
  shark.position.set(0, .02 + Math.sin(t * 2.1) * .10, sharkZ);
  const sharkScale = 2.25 + Math.max(0, (20 - gap) / 20) * 1.15;
  shark.scale.setScalar(sharkScale);
  shark.rotation.y=Math.PI+Math.sin(t*.7)*.035;tailGroup.rotation.y=Math.sin(t*1.7)*.32;tailGroup.rotation.x=Math.sin(t*1.1)*.08;tentacleGroups.forEach(({g,side,n},i)=>{g.rotation.x=Math.sin(t*1.8+i*.8)*.22;g.rotation.z=side*(Math.sin(t*1.35+i)*.16);});
  camera.position.x+=(boat.position.x*.18-camera.position.x)*.045;camera.position.y=16.0+Math.sin(t*1.8)*.06;camera.position.z=38.0+Math.sin(rowPhase)*.08;camera.lookAt(0,5.2,-18);camera.fov=58-Math.min(2,(36-gap)*.035);camera.updateProjectionMatrix();
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,mobileLite?1.15:1.55));});
window.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing'){mode='paused';$('rowButton').hidden=true;showScreen('pauseScreen');}});
$('hud').hidden=true;$('rowButton').hidden=true;setConnection('MANUAL MODE');updateHud(true);
