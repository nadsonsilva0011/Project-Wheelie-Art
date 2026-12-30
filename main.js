// main.js: moto, lobby, controles, câmera e áudio
const $=id=>document.getElementById(id);
if(!window.THREE||!THREE.UnrealBloomPass){$('msg').textContent='Não foi possível carregar o 3D. Confira a internet e recarregue a página.';$('jogar').hidden=$('blobby').hidden=true;$('tela').style.display='flex';throw 0}

const cfg={vol:.5,res:1,brilho:true,sens:1,troca:false,camisa:0xffc12e,capacete:0xf4f4f4,bermuda:0x2b4c9b,calcado:0x19a765};
try{Object.assign(cfg,JSON.parse(localStorage.getItem('grau-cfg')))}catch(e){}
const lin=c=>new THREE.Color(c).convertSRGBToLinear();
const std=(c,r=.65,m=0,e=0)=>new THREE.MeshStandardMaterial({color:lin(c),roughness:r,metalness:m,emissive:lin(e?c:0),emissiveIntensity:e});
const R=new THREE.WebGLRenderer();
document.body.prepend(R.domElement);
const cena=new THREE.Scene();
cena.background=lin(0xf28c6a);
cena.fog=new THREE.Fog(lin(0xf28c6a),35,130);
const cam=new THREE.PerspectiveCamera(65,1,.1,300);
cena.add(new THREE.HemisphereLight(lin(0xffe3c4),lin(0x3a2d55),.6));
const luz=new THREE.DirectionalLight(lin(0xffc88a),1.6);luz.position.set(-6,10,4);cena.add(luz);
const sol=new THREE.Mesh(new THREE.SphereGeometry(9,24,16),new THREE.MeshBasicMaterial({color:lin(0xffb347).multiplyScalar(5),fog:false}));sol.position.set(-22,16,-200);cena.add(sol);
// reflexos para os materiais PBR
const pm=new THREE.PMREMGenerator(R);
function ambiente(topo,base,quente){const s=new THREE.Scene();s.background=lin(base);
  for(const [c,i,x,y,z,w] of [[topo,1.5,0,10,0,20],[quente,5,-8,3,-4,5],[0x8fb4ff,3,8,4,4,4]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w),new THREE.MeshBasicMaterial({color:lin(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
  return pm.fromScene(s,.04).texture}
cena.environment=ambiente(0xf7b08a,0x6b4a66,0xffc070);
// HDR, brilho e correção de cor
const comp=new THREE.EffectComposer(R,new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType}));
const rp=new THREE.RenderPass(cena,cam);
const bloom=new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.7,.5,.95);
const cor=new THREE.ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform sampler2D tDiffuse;varying vec2 u;void main(){
vec3 c=texture2D(tDiffuse,u).rgb;
c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
c=pow(c,vec3(1./2.2));
float l=dot(c,vec3(.299,.587,.114));
c=mix(vec3(l),c,1.15);
c=(c-.5)*1.06+.5;
c*=mix(vec3(.96,1.,1.06),vec3(1.05,1.,.95),l);
c*=1.-.35*pow(length(u-.5)*1.3,3.);
gl_FragColor=vec4(c,1.);}`});
comp.addPass(rp);comp.addPass(bloom);comp.addPass(cor);
function tam(){const pr=Math.min(devicePixelRatio,[.75,1.25,2][cfg.res]);R.setPixelRatio(pr);R.setSize(innerWidth,innerHeight);comp.setPixelRatio(pr);comp.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?72:58;cam.updateProjectionMatrix()}
addEventListener('resize',tam);tam();

const METAL={0xcfd3da:1,0x9a9ea6:1,0x55535c:.8,0xe5484d:.4};
const mats={0xff2b2b:std(0xff2b2b,.4,0,4),0xffe27a:std(0xffe27a,.4,0,6),0xffd58a:std(0xffd58a,.4,0,2.5),0x2b2440:std(0x2b2440,.08,.6)};
const mat=c=>c.isMaterial?c:mats[c]||(mats[c]=std(c,METAL[c]?.25:.65,METAL[c]||0));
// texturas PBR geradas no próprio navegador
function textura(desenha,rx=1,ry=1){const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,128);desenha(g);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
const ruido=(min,n=2500,w=2,h=2)=>g=>{for(let i=0;i<n;i++){const v=min+Math.random()*(255-min)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(Math.random()*128,Math.random()*128,w,h)}};
const aco=std(0xbfc3c9,.45,1),cromo=std(0xf0f2f5,.07,1),motorM=std(0x6a6870,.45,.85),fosco=std(0x151418,.55,.4),couro=std(0x17151a,.75),borracha=std(0x1c1b1f,.95),carbono=std(0x55555e,.28,.6);
aco.roughnessMap=textura(ruido(90,500,40,1));
couro.bumpMap=textura(ruido(60),3,3);couro.bumpScale=.012;
borracha.bumpMap=textura(g=>{g.strokeStyle='#000';g.lineWidth=12;for(let x=0;x<190;x+=42){g.beginPath();g.moveTo(x,0);g.lineTo(x-30,64);g.lineTo(x,128);g.stroke()}},14,1);borracha.bumpScale=.035;
carbono.map=textura(g=>{g.fillStyle='#555';for(let i=0;i<64;i++)g.fillRect(i%8*16,(i>>3)*16+i%2*8,16,8)},4,2);
const vidro=new THREE.MeshPhysicalMaterial({color:lin(0x8899bb),roughness:.05,metalness:.3,transparent:true,opacity:.45});
const asf=textura(ruido(110,4000),6,150);
mats[0x3b3743]=std(0x4a4652,.88);mats[0x3b3743].map=mats[0x3b3743].bumpMap=asf;mats[0x3b3743].bumpScale=.02;
mats[0x141216]=borracha;
// instanciamento: uma chamada de desenho para várias peças iguais
function inst(geo,m,n,por,pai){const im=new THREE.InstancedMesh(geo,m,n),o=new THREE.Object3D();for(let k=0;k<n;k++){o.position.set(0,0,0);o.rotation.set(0,0,0);por(o,k);o.updateMatrix();im.setMatrixAt(k,o.matrix)}pai.add(im);return im}
const roupa={camisa:std(cfg.camisa,.8),capacete:std(cfg.capacete,.15,.3),bermuda:std(cfg.bermuda,.85),calcado:std(cfg.calcado,.6)};
for(const k of ['camisa','bermuda']){roupa[k].bumpMap=textura(ruido(40),6,6);roupa[k].bumpScale=.008}
function peca(geo,c,x,y,z,pai=cena){const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);pai.add(m);return m}
const caixa=(w,h,d,c,x,y,z,pai)=>peca(new THREE.BoxGeometry(w,h,d),c,x,y,z,pai);
function barra(a,b,r,c,pai){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);
  const m=peca(new THREE.CylinderGeometry(r,r,v.length(),8),c,0,0,0,pai);
  m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return m}

const mapa=Mapa.criar(cena,{mat,inst});
const trafego=Trafego.criar(cena,{caixa},mapa,14);

// Moto e piloto
const moto=new THREE.Group(),inclina=new THREE.Group(),emp=new THREE.Group();
cena.add(moto);moto.add(inclina);inclina.add(emp);emp.position.y=.42;
const rodas=[0,-1.5].map(z=>{const g=new THREE.Group();g.position.z=z;emp.add(g);return g});
// garagem: [nome, tipo, cor, porte]
const TIPOS=['Street','Naked','Esportiva','Trail','Motoneta'];
const MOTOS=[['Honda CG 160 Titan',0,0xc8202a,1],['Honda CG 160 Fan',0,0x22252b,1],['Honda CG 160 Start',0,0x9aa0a8,1],['Honda CG 150 Titan',0,0x1f4fa8,1],['Honda CG 125',0,0x7a1520,.9],['Honda XRE 300',3,0xb5161d,1.1],['Honda XRE 190',3,0xe8e8e8,1],['Honda Bros 160 (NXR)',3,0xd1262b,1],['Honda Pop 110i',4,0xd1262b,.8],['Honda Biz 125',4,0xe8e8e8,.85],['Honda CB 300F Twister',1,0xb5161d,1.05],['Honda CB 250F Twister',1,0x1f4fa8,1.05],['Yamaha Fazer 250 (FZ25)',1,0x1238a0,1.05],['Yamaha MT-03',1,0x1b6fd1,1.1],['Yamaha MT-07',1,0x4a5058,1.15],['Yamaha MT-09',1,0x0fb5c9,1.2],['Yamaha Lander 250',3,0x1238a0,1.05],['Yamaha Crosser 150',3,0xd6d9de,.95],['Yamaha Factor 150',0,0x1238a0,.95],['Yamaha XT 660R',3,0x23262d,1.2],['Honda CB 600F Hornet',1,0xf2b705,1.2],['Honda CBR 600RR',2,0xc8202a,1.2],['Honda CBR 1000RR Fireblade',2,0xe01b24,1.25],['Honda CB 1000R',1,0x17181c,1.25],['Yamaha XJ6',1,0xe8e8e8,1.15],['Yamaha YZF-R3',2,0x1238a0,1.05],['Yamaha YZF-R6',2,0x2456d6,1.2],['Kawasaki Ninja 400',2,0x46b52a,1.1],['Kawasaki Z900',1,0x46b52a,1.2],['BMW S 1000 RR',2,0xeeeeee,1.25]];
if(!MOTOS[cfg.moto])cfg.moto=0;
const tinta=new THREE.MeshPhysicalMaterial({metalness:.65,roughness:.42,clearcoat:1,clearcoatRoughness:.05,roughnessMap:textura(ruido(110,5000,1,1),3,3)}),ouro=std(0xd4a336,.3,.9);
const corpo=new THREE.Group();emp.add(corpo);
function montar(i){const [,t,c,s]=MOTOS[i],farol=0xffd58a,PI=Math.PI;
  const agua=t==2||[13,14,15,19,20,23,24,28].includes(i),cil=[20,21,22,23,24,26,28,29].includes(i)?4:i==15?3:[13,14,25,27].includes(i)?2:1;
  const raiada=t==3||[2,4,8].includes(i),grande=s>=1.15&&t!=3,tambor=[2,4,8].includes(i);
  for(const g of [corpo,...rodas]){g.traverse(o=>{o.geometry&&o.geometry.dispose()});g.clear()}
  tinta.color.copy(lin(c));
  const B=(w,h,d,y,z,m=tinta,x=0,rx=0)=>{const o=caixa(w,h,d,m,x,y,z,corpo);o.rotation.x=rx;return o};
  const T=(a,b,r,m)=>barra(a,b,r,m,corpo);
  const E=(rx,ry,rz,y,z,m=tinta,x=0)=>peca(new THREE.SphereGeometry(1,28,18),m,x,y,z,corpo).scale.set(rx,ry,rz);
  const D=(r,l,x,y,z,m,pai=corpo)=>{const g=new THREE.CylinderGeometry(r,r,l,28);g.rotateZ(PI/2);peca(g,m,x,y,z,pai)};
  const aro=(r,tubo,seg)=>{const g=new THREE.TorusGeometry(r,tubo,seg,48);g.rotateY(PI/2);return g};
  rodas.forEach((g,n)=>{
    peca(aro(.32,.11,16),borracha,0,0,0,g).scale.x=(grande?1.7:t==4?.85:1.1)*(n?.8:1);
    peca(aro(.22,.022,8),raiada?cromo:fosco,0,0,0,g);
    if(t==3)inst(new THREE.BoxGeometry(.17,.035,.06),borracha,28,(o,k)=>{const a=k/28*2*PI;o.position.set(0,Math.sin(a)*.425,Math.cos(a)*.425);o.rotation.x=PI/2-a},g);
    const q=raiada?24:t==2?10:6,raio=raiada?new THREE.CylinderGeometry(.006,.006,.22,5):new THREE.BoxGeometry(.035,.22,.045);raio.translate(0,.11,0);
    inst(raio,raiada?cromo:fosco,q,(o,k)=>{o.rotation.x=k/q*2*PI;if(raiada)o.position.x=k%2?.035:-.035},g);
    D(.055,.17,0,0,0,aco,g);
    if(n?tambor:t==0||t==4)D(.11,.13,0,0,0,fosco,g);else{D(.16,.012,.085,0,0,aco,g);if(n&&grande)D(.16,.012,-.085,0,0,aco,g)}
    if(!n&&t!=4)D(.1,.014,-.15,0,0,aco,g)});
  // quadro, suspensão e comandos
  for(const x of[-.13,.13]){T([x,0,-1.5],[x,.65,-1.15],grande?.055:.04,grande?ouro:cromo);T([x,0,0],[x,.22,-.65],.042,grande?aco:fosco);if(t==0)T([x,0,.02],[x,.5,.06],.028,cromo)}
  if(!tambor)B(.05,.11,.07,.13,-1.39,grande?mat(0xd1262b):fosco,.12);
  T([-.42,.93,-1.05],[.42,.93,-1.05],.028,fosco);
  for(const x of[-.4,.4]){D(.042,.13,x,.93,-1.05,borracha);T([x*.8,.93,-1.05],[x,1.13,-1.08],.012,fosco);E(.09,.055,.025,1.15,-1.08,fosco,x)}
  B(.3,.2,.04,.34,.43,cromo);B(.14,.08,.05,.53,.43,0xff2b2b);
  // motor: aletas (ar) ou radiador (água)
  B(.28*s,.22*s,.48*s,.08,-.74,motorM);D(.14*s,.34*s,0,.08,-.68,aco);
  if(agua){B(.34*s,.22,.28,.29,-.8,motorM);B(.44,.3,.05,.36,-1.13,fosco);inst(new THREE.BoxGeometry(.4,.008,.012),aco,8,(o,k)=>o.position.set(0,.24+k*.033,-1.165),corpo)}
  else inst(new THREE.BoxGeometry(.34*s,.014,.3*s),aco,7,(o,k)=>o.position.set(0,.2+k*.038,-.82),corpo);
  // escapamento
  for(let k=0;k<cil;k++){const x=(k-(cil-1)/2)*.075;T([x,.27,-.98],[.13+x*.4,-.08,-.86],.022,agua?aco:cromo)}
  T([.14,-.08,-.86],[.2,-.04,-.3],.035,aco);
  const P=[.2,-.04,-.3],ponta=(a,b)=>T(a,b,.055,aco);
  if(t==0){T(P,[.24,.08,.42],.07,cromo);B(.02,.09,.4,.09,.08,fosco,.31)}
  if(t==1){T(P,[.26,.2,.2],.085*s,fosco);ponta([.26,.2,.2],[.27,.24,.3])}
  if(t==2){T(P,[.25,.35,.34],.078*s,carbono);ponta([.25,.35,.34],[.26,.4,.43])}
  if(t==3){T(P,[.24,.5,-.08],.04,aco);T([.24,.5,-.08],[.25,.58,.42],.072,fosco);ponta([.25,.58,.42],[.25,.6,.5])}
  if(t==4){T(P,[.24,.05,.25],.072,fosco);B(.05,.14,.7,.05,-.32,fosco,-.15)}
  else inst(new THREE.BoxGeometry(.022,.022,.045),motorM,36,(o,k)=>{const u=k%18/17;o.position.set(-.15,(k<18?.1:-.1)*(1-u*.4)+.08*u,-u*.65)},corpo);
  // carenagem de cada categoria
  if(t!=4)E(.15,.08,.42,.53,-.18,couro);
  if(t!=3)E(.11*s,.035,.3,.46,-1.5);
  if(t==0){E(.2*s,.17,.32,.59,-.82);B(.3,.15,.28,.39,-.3);B(.27,.13,.32,.5,.24);B(.3,.2,.13,.77,-1.13);E(.14,.14,.05,.77,-1.2,cromo);E(.11,.11,.05,.77,-1.23,mat(farol));T([-.17,.6,.36],[.17,.6,.36],.025,cromo)}
  if(t==1){E(.27*s,.2,.34,.6,-.82);for(const x of[-.25,.25])B(.06,.2,.42,.4,-.95,tinta,x*s,.35);B(.24,.14,.45,.63,.2,tinta,0,-.3);E(.15,.13,.11,.76,-1.2);B(.17,.07,.04,.75,-1.31,farol);B(.3,.14,.3,.4,-.32,fosco)}
  if(t==2){E(.23*s,.19,.3,.6,-.8);for(const x of[-.23,.23])B(.05,.48,.68,.3,-.98,tinta,x*s,.2);B(.42*s,.11,.62,-.04,-.8);E(.2*s,.17,.2,.72,-1.23);B(.3,.27,.015,.97,-1.19,vidro,0,.6);B(.28,.055,.04,.71,-1.43,farol);B(.24,.16,.52,.67,.22,tinta,0,-.35)}
  if(t==3){E(.21*s,.2,.3,.6,-.85);for(const x of[-.22,.22])B(.05,.28,.4,.48,-1,tinta,x*s,.4);B(.34,.19,.38,.4,.02);B(.2,.08,.45,.6,.32);B(.22,.05,.7,.62,-1.55,tinta,0,.14);B(.29,.3,.1,.82,-1.16,tinta,0,.2);B(.18,.1,.04,.83,-1.23,farol);B(.4,.04,.55,-.08,-.75,aco)}
  if(t==4){B(.48,.6,.07,.45,-1.14,tinta,0,-.45);B(.3,.08,.42,.1,-.82,fosco);E(.19,.2,.42,.31,-.04);E(.15,.075,.34,.54,-.1,couro);E(.16,.1,.11,.9,-1.11);B(.15,.08,.04,.9,-1.22,farol);T([-.16,.56,.36],[.16,.56,.36],.025,fosco)}
}
// piloto
for(const s of[-1,1]){
  barra([s*.16,.68,-.12],[s*.27,.55,-.65],.1,roupa.bermuda,emp);
  barra([s*.27,.55,-.65],[s*.26,.08,-.55],.07,0xa8704f,emp);
  caixa(.14,.07,.3,roupa.calcado,s*.26,.05,-.6,emp);
  barra([s*.25,1.25,-.48],[s*.38,.95,-1.04],.065,0xa8704f,emp);
}
barra([0,.72,-.12],[0,1.25,-.5],.23,roupa.camisa,emp);
peca(new THREE.SphereGeometry(.23,24,18),roupa.capacete,0,1.6,-.62,emp);
caixa(.34,.1,.08,0x17151b,0,1.62,-.83,emp);
const faiscas=[...Array(8)].map(()=>caixa(.06,.06,.25,0xffe27a,0,0,0));

let rec=0;try{rec=+localStorage.getItem('grau-rec')||0}catch(e){}
let jogando=false,noLobby=true,giro=2.2,tmo,v,th,om,pts,run,tempo,caiu,incl,msgT,px,pz,ang,rpm,snap,modo=0,naLombada=false;
const alvoCam=new THREE.Vector3(),K={};
function reset(){clearTimeout(tmo);$('tela').style.display='none';px=2.4;pz=20;ang=0;moto.position.set(0,0,0);moto.rotation.y=0;v=th=om=pts=run=tempo=incl=msgT=rpm=0;caiu=false;snap=true;trafego.reiniciar();emp.rotation.x=0;inclina.rotation.set(0,0,0);$('aviso').textContent=''}
reset();
function salvar(){if(pts>rec){rec=Math.floor(pts);try{localStorage.setItem('grau-rec',rec)}catch(e){}}}
function cair(motivo){caiu=true;jogando=false;run=0;salvar();if(navigator.vibrate)navigator.vibrate(200);$('aviso').textContent='';
  tmo=setTimeout(()=>{$('tit').textContent=motivo;$('msg').textContent='Você fez '+Math.floor(pts)+' pontos. Recorde: '+rec+'.';$('tela').style.display='flex'},900)}

// lobby
const lobby=new THREE.Scene();lobby.background=lin(0x120d22);lobby.environment=ambiente(0x4a3a6a,0x0d0a18,0xffb070);
lobby.add(new THREE.HemisphereLight(lin(0x9a86ff),lin(0x1a1020),.5));
const foco=new THREE.DirectionalLight(lin(0xffe0bd),1.5);foco.position.set(3,6,4);lobby.add(foco);
peca(new THREE.CylinderGeometry(1.9,2,.2,48),std(0x1c1a22,.2,.8),0,-.1,0,lobby);
const neonR=std(0xff3d81,.4,0,4),neonV=std(0x2fe0c8,.4,0,3);
for(const [r,m] of [[2,neonR],[3.1,neonV]]){const g=new THREE.TorusGeometry(r,.025,8,80);g.rotateX(Math.PI/2);peca(g,m,0,-.1,0,lobby)}
[-3,-1.8,1.8,3].forEach((x,i)=>caixa(.07,4,.07,i%2?neonV:neonR,x,1.6,-4.5,lobby));
const soltar=()=>{for(const k in K)K[k]=false};

// áudio: um banco de buffers por modelo; o que não houver em gravação é sintetizado
const NOMES=['motor','corte','escape','buzina'];
const Som={ac:null,bancos:{},tocando:{},moto:null,
  iniciar(){if(!this.ac){const A=window.AudioContext||window.webkitAudioContext;if(A)this.ac=new A()}if(this.ac)this.ac.resume()},
  pasta:i=>MOTOS[i][0].toLowerCase().replace(/\(.*?\)/g,'').trim().replace(/[^a-z0-9]+/g,'-'),
  sintetizar(i,n){const sr=this.ac.sampleRate,b=this.ac.createBuffer(1,sr,sr),d=b.getChannelData(0);
    const cil=[20,21,22,23,24,26,28,29].includes(i)?4:i===15?3:[13,14,25,27].includes(i)?2:1;
    const f=Math.round([44,72,96,124][cil-1]/MOTOS[i][3]/(n==='escape'?2:1));
    for(let k=0;k<sr;k++){const t=k/sr,q=t*f%1,r=Math.random()*2-1;
      if(n==='buzina')d[k]=(Math.sign(Math.sin(2*Math.PI*420*t))+Math.sign(Math.sin(2*Math.PI*525*t)))*.3;
      else if(n==='corte')d[k]=t*14%1<.4?(r*.7+Math.sin(2*Math.PI*90*t)*.5)*Math.exp(-(t*14%1)*7):0;
      else d[k]=Math.exp(-q*(n==='escape'?5:9))*(Math.sin(2*Math.PI*q*(n==='escape'?2:4))*.65+r*.35)}
    return b},
  async usar(i){if(!this.ac)return;this.moto=i;const banco=this.bancos[i]||(this.bancos[i]={});
    await Promise.all(NOMES.map(async n=>{if(banco[n])return;
      try{const r=await fetch(`sons/${this.pasta(i)}/${n}.mp3`);if(!r.ok)throw 0;banco[n]=await this.ac.decodeAudioData(await r.arrayBuffer())}
      catch(e){banco[n]=banco[n]||this.sintetizar(i,n)}}));
    if(this.moto!==i)return;
    for(const n in this.tocando)this.tocando[n].f.stop();
    for(const n of NOMES){const f=this.ac.createBufferSource(),g=this.ac.createGain();f.buffer=banco[n];f.loop=true;g.gain.value=0;f.connect(g);g.connect(this.ac.destination);f.start();this.tocando[n]={f,g}}},
  async arquivos(i,lista){this.iniciar();const banco=this.bancos[i]||(this.bancos[i]={}),ok=[];
    for(const a of lista){const n=NOMES.find(n=>a.name.toLowerCase().startsWith(n));
      if(n)try{banco[n]=await this.ac.decodeAudioData(await a.arrayBuffer());ok.push(n)}catch(e){}}
    $('sonsinfo').textContent=ok.length?'Carregado para '+MOTOS[i][0]+': '+ok.join(', ')+'.':'Nenhum arquivo reconhecido. Use os nomes motor, corte, escape ou buzina.';
    this.usar(i)},
  atualizar(giroMotor,acel,cortando,buz,vol){const T=this.tocando;if(!T.motor)return;const t=this.ac.currentTime,taxa=.65+giroMotor*1.9;
    const aj=(n,g,p)=>{T[n].g.gain.setTargetAtTime(g*vol,t,.02);if(p)T[n].f.playbackRate.setTargetAtTime(p,t,.03)};
    aj('motor',cortando?.08:.22,taxa);aj('escape',acel?.35:.13,taxa);aj('corte',cortando?.55:0);aj('buzina',buz?.3:0)}};
function som(){Som.iniciar();Som.usar(cfg.moto)}
$('sons').onchange=e=>Som.arquivos(cfg.moto,[...e.target.files]);
$('camb').onclick=()=>{modo=(modo+1)%3;snap=true};
addEventListener('keydown',e=>{if(e.key==='v'&&jogando)$('camb').click()});
let vista=0;
function ver(i){vista=(i+MOTOS.length)%MOTOS.length;montar(vista);$('lista').value=vista;$('tipo').textContent=TIPOS[MOTOS[vista][1]]+', '+(vista+1)+' de '+MOTOS.length;$('equipar').textContent=vista===cfg.moto?'Equipada ✓':'Equipar'}
MOTOS.forEach((m,i)=>$('lista').add(new Option(m[0],i)));
$('lista').onchange=e=>ver(+e.target.value);$('mant').onclick=()=>ver(vista-1);$('mprox').onclick=()=>ver(vista+1);
$('equipar').onclick=()=>{cfg.moto=vista;aplicar();ver(vista)};
function painel(id){for(const p of ['menu','config','roupas','motos'])$(p).hidden=p!==id;ver(cfg.moto)}
function jogar(){soltar();reset();noLobby=false;cena.add(moto);rp.scene=cena;document.body.classList.remove('lobby');jogando=true;som()}
function irLobby(){soltar();jogando=false;noLobby=true;reset();lobby.add(moto);rp.scene=lobby;document.body.classList.add('lobby');painel('menu')}
$('jogar').onclick=$('bjogar').onclick=jogar;
$('voltar').onclick=$('blobby').onclick=()=>{salvar();irLobby()};
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>painel(b.dataset.p));
const PECAS={camisa:['Camisa',[0xffc12e,0xe5484d,0x19a765,0x3d8bfd,0x17151b]],capacete:['Capacete',[0xf4f4f4,0x17151b,0xe5484d,0x6c5ce7,0xf78fb3]],bermuda:['Bermuda',[0x2b4c9b,0x17151b,0x8a6d4b,0xe8e1d5,0x19a765]],calcado:['Chinelo',[0x19a765,0x17151b,0xf25f4c,0xf4f4f4,0x3d8bfd]]};
for(const [k,[nome,lista]] of Object.entries(PECAS)){const f=document.createElement('div');f.className='cores';
  lista.forEach((c,i)=>{const b=document.createElement('button');b.dataset.r=k;b.dataset.c=c;b.style.background='#'+c.toString(16).padStart(6,'0');b.setAttribute('aria-label',nome+', cor '+(i+1));b.onclick=()=>{cfg[k]=c;aplicar()};f.append(b)});
  $('cabides').append(nome,f)}
function aplicar(){for(const k in PECAS)roupa[k].color.copy(lin(cfg[k]));
  document.querySelectorAll('[data-r]').forEach(b=>b.classList.toggle('on',+b.dataset.c===cfg[b.dataset.r]));
  bloom.enabled=cfg.brilho;document.body.classList.toggle('troca',cfg.troca);tam();
  try{localStorage.setItem('grau-cfg',JSON.stringify(cfg))}catch(e){}}
for(const id of ['vol','res','sens','brilho','troca']){const el=$(id),ch=el.type==='checkbox';if(ch)el.checked=cfg[id];else el.value=cfg[id];el.oninput=()=>{cfg[id]=ch?el.checked:+el.value;aplicar()}}

document.querySelectorAll('[data-k]').forEach(b=>{
  const set=on=>{K[b.dataset.k]=on;b.classList.toggle('on',on)};
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);set(true)});
  for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>set(false));
});
const teclas={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'a',ArrowDown:'b',' ':'g',c:'c',h:'h'};
addEventListener('keydown',e=>{if(teclas[e.key]&&jogando){e.preventDefault();K[teclas[e.key]]=true}});
addEventListener('keyup',e=>{if(teclas[e.key])K[teclas[e.key]]=false});
addEventListener('blur',()=>{for(const k in K)K[k]=false});
addEventListener('contextmenu',e=>e.preventDefault());

function passo(dt){
  if(noLobby){Som.atualizar(0,false,false,false,0);giro+=dt*.4;moto.rotation.y=giro;moto.position.set(.75*Math.sin(giro),0,.75*Math.cos(giro));cam.position.set(0,1.9,5.2);cam.lookAt(0,.1,0);return}
  let fx=-Math.sin(ang),fz=-Math.cos(ang),cortando=false;
  if(jogando){
    const fr=Math.min(4.999,v/28*5)%1,meta=K.c?1.1:K.a?.3+.65*fr:.08+.35*fr;
    rpm+=(meta-rpm)*Math.min(1,dt*(K.c?9:6));
    if(rpm>=.98){cortando=true;rpm=performance.now()/70%2<1?.98:.86}
    v+=((K.a&&!cortando?9*(1-v/30):-1.5)-(K.b?18:0))*dt;v=Math.max(0,Math.min(28,v));
    let f=-5*Math.sin(1.15-th)-1.8*om;
    if(K.g&&v>3)f+=6.5*(1-th*.55);
    if(K.a&&v>3&&th>.02)f+=1.2;
    if(K.b)f-=5;
    om+=f*dt;th+=om*dt;
    if(th<=0){th=0;om=0;if(run>=1){pts+=Math.floor(run);$('aviso').textContent='+'+Math.floor(run)+' pontos!';msgT=1.5;salvar()}run=tempo=0}
    if(th>.15){tempo+=dt;const mult=Math.min(5,1+(tempo/3|0)),bom=th>.78&&th<1.23;run+=dt*10*mult*(bom?2:1)*(v/15);
      $('aviso').textContent=(th>1.23?'CUIDADO! ':bom?'NO GRAU! ':'')+Math.floor(run)+' x'+mult;msgT=.2}
    incl+=((K.r?1:0)-(K.l?1:0)-incl)*Math.min(1,dt*8);
    ang-=incl*Math.max(Math.min(v,7)/7,K.a?.25:0)*(v>14?14/v:1)*(th>.15?.9:1.8)*cfg.sens*dt;
    fx=-Math.sin(ang);fz=-Math.cos(ang);
    const nx=px+fx*v*dt,nz=pz+fz*v*dt;
    if(mapa.bloqueado(nx+fx*1.6,nz+fz*1.6)){if(v>9)cair('Bateu!');v=0}else{px=nx;pz=nz}
    const lomba=mapa.lombada(px,pz);
    if(lomba&&!naLombada&&v>6){om+=v*.04;v*=.85;if(navigator.vibrate)navigator.vibrate(40)}
    naLombada=lomba;
    if(th>1.45)cair('Capotou!');
  }else if(caiu){v=Math.max(0,v-40*dt);inclina.rotation.z+=(1.35-inclina.rotation.z)*dt*5;th-=th*dt*3}
  trafego.atualizar(dt,px,pz);
  if(jogando&&trafego.colide(px+fx*.75,pz+fz*.75))cair('Bateu!');
  moto.position.set(px,naLombada?.08:0,pz);moto.rotation.y=ang;emp.rotation.x=th;
  if(!caiu)inclina.rotation.z=-incl*.35*Math.min(1,v/8);
  rodas[0].rotation.x-=v*dt/.42;if(th<.05)rodas[1].rotation.x-=v*dt/.42;
  faiscas.forEach(p=>{p.visible=jogando&&th>1.2;const r=.3+Math.random()*1.2;p.position.set(px-fx*r+(Math.random()-.5)*.5,Math.random()*.25,pz-fz*r);p.rotation.y=ang});
  msgT-=dt;if(msgT<=0)$('aviso').textContent='';
  const [dist,alt]=[[4.8,2.6],[9,5.5],[-.95,1.75]][modo];
  alvoCam.set(px-fx*dist,alt,pz-fz*dist);
  if(snap||modo===2){cam.position.copy(alvoCam);snap=false}else cam.position.lerp(alvoCam,1-Math.exp(-dt*7));
  cam.lookAt(px+fx*5,modo===2?1.45:1.1,pz+fz*5);
  $('pts').textContent=Math.floor(pts);$('vel').textContent=Math.round(v*3.6);
  $('ang').style.left=Math.min(98,th/1.45*100)+'%';
  Som.atualizar(rpm,!!K.a,cortando&&jogando,!!K.h&&jogando,jogando?cfg.vol:0);
}
aplicar();irLobby();
let antes=0;
(function loop(t){requestAnimationFrame(loop);const dt=Math.min(.033,(t-antes)/1000||0);antes=t;passo(dt);comp.render()})(0);
const loader = new THREE.GLTFLoader();
let modeloMoto = null;
let modeloPiloto = null;

function aplicarCorMoto(obj, corHex) {
  const cor = lin(corHex);
  obj.traverse((filho) => {
    if (!filho.isMesh) return;
    filho.castShadow = filho.receiveShadow = true;
    const nome = (filho.name + ' ' + (filho.material?.name || '')).toLowerCase();
    if (/tanque|carenagem|pintura|body|paint|cor|frame/.test(nome)) {
      filho.material = tinta.clone();
      filho.material.color.copy(cor);
    }
  });
}

function carregarModelos(indiceInicial = cfg.moto) {
  loader.load('./kawashaki_ninja_h2.glb', (gltf) => {
    modeloMoto = gltf.scene;
    modeloMoto.scale.set(1, 1, 1);
    modeloMoto.position.set(0, -0.42, -0.75);
    modeloMoto.rotation.y = Math.PI;
    montar(indiceInicial);
  }, undefined, (err) => console.error('Erro ao carregar moto:', err));

  loader.load('./piloto.glb', (gltf) => {
    modeloPiloto = gltf.scene;
    modeloPiloto.scale.set(1, 1, 1);
    modeloPiloto.position.set(0, 0.25, -0.35);
    modeloPiloto.rotation.y = Math.PI;
    emp.add(modeloPiloto);
  }, undefined, (err) => console.error('Erro ao carregar piloto:', err));
}

function montar(i) {
  const [, , c, s] = MOTOS[i];
  corpo.clear();
  tinta.color.copy(lin(c));

  if (modeloMoto) {
    const clone = modeloMoto.clone();
    clone.scale.multiplyScalar(s);
    aplicarCorMoto(clone, c);
    corpo.add(clone);
  }
}

carregarModelos(cfg.moto);
