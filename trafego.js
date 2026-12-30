// trafego.js: carros que seguem as ruas da grade, na faixa da direita
window.Trafego={criar(cena,{caixa},mapa,total){
  const L=mapa.linhas,N=L.length-1,FAIXA=2.4,cores=[0xf25f4c,0x3d8bfd,0xe8e1d5,0x2fb7a8,0xf7b32b,0x3a3d46];
  const vizinhos=([i,j])=>[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(([a,b])=>a>=0&&b>=0&&a<=N&&b<=N);
  const sorteia=l=>l[Math.random()*l.length|0];
  const carros=[...Array(total)].map((_,n)=>{const g=new THREE.Group(),c=cores[n%cores.length];
    caixa(1.7,.6,3.3,c,0,.65,0,g);caixa(1.55,.55,1.7,c,0,1.2,.15,g);caixa(1.58,.36,1.45,0x2b2440,0,1.24,.15,g);
    for(const x of[-.8,.8])for(const z of[-1.1,1.1])caixa(.24,.6,.6,0x141216,x,.3,z,g);
    for(const x of[-.55,.55]){caixa(.34,.16,.05,0xff2b2b,x,.75,1.67,g);caixa(.34,.16,.05,0xffd58a,x,.7,-1.67,g)}
    cena.add(g);return {g}});
  function destino(c){const [i,j]=c.de,[a,b]=c.para,dx=a-i,dz=b-j;
    return {dx,dz,x:L[i]+(L[a]-L[i])*c.p-dz*FAIXA,z:L[j]+(L[b]-L[j])*c.p+dx*FAIXA,ang:Math.atan2(-dx,-dz)}}
  function reiniciar(){for(const c of carros){let d;do{c.de=[Math.random()*(N+1)|0,Math.random()*(N+1)|0];c.para=sorteia(vizinhos(c.de));c.p=Math.random();d=destino(c)}while(Math.hypot(d.x-2.4,d.z-20)<18);
    c.v=0;c.max=5+Math.random()*3;c.parado=c.livre=0;c.g.position.set(d.x,0,d.z);c.g.rotation.y=d.ang}}
  function atualizar(dt,px,pz){for(const c of carros){
    const {dx,dz}=destino(c),p=c.g.position;
    const naFrente=(x,z)=>{const rx=x-p.x,rz=z-p.z,f=rx*dx+rz*dz;return f>0&&f<6.5&&Math.abs(rz*dx-rx*dz)<1.8};
    c.livre-=dt;
    const para=naFrente(px,pz)||(c.livre<=0&&carros.some(o=>o!==c&&naFrente(o.g.position.x,o.g.position.z)));
    c.parado=para?c.parado+dt:0;if(c.parado>3){c.livre=1.5;c.parado=0}
    c.v+=((para?0:c.max)-c.v)*Math.min(1,dt*5);
    c.p+=c.v*dt/mapa.S;
    if(c.p>=1){const op=vizinhos(c.para).filter(([a,b])=>a!==c.de[0]||b!==c.de[1]);c.de=c.para;c.para=sorteia(op);c.p=0}
    const d=destino(c),k=Math.min(1,dt*7);
    p.x+=(d.x-p.x)*k;p.z+=(d.z-p.z)*k;
    c.g.rotation.y+=Math.atan2(Math.sin(d.ang-c.g.rotation.y),Math.cos(d.ang-c.g.rotation.y))*k;
  }}
  reiniciar();
  return {reiniciar,atualizar,colide:(x,z)=>carros.some(c=>Math.hypot(c.g.position.x-x,c.g.position.z-z)<1.6)};
}};
