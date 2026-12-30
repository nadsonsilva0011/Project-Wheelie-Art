// mapa.js: cidade do interior com ruas em grade, quarteirões, casas, postes, árvores e lombadas
window.Mapa={criar(cena,{mat,inst}){
  const N=4,S=36,RUA=10,meio=N*S/2,PI=Math.PI;
  const linhas=[...Array(N+1)].map((_,i)=>i*S-meio);
  const bloco=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);cena.add(o)};
  const varios=(geo,lista,m)=>{const im=inst(geo,m||mat(0xffffff),lista.length,(o,k)=>{const [x,y,z,ry=0,sx=1,sy=1,sz=1]=lista[k];o.position.set(x,y,z);o.rotation.y=ry;o.scale.set(sx,sy,sz)},cena);
    im.frustumCulled=false;lista.forEach((p,k)=>{if(p[7]!==undefined)im.setColorAt(k,new THREE.Color(p[7]).convertSRGBToLinear())});return im};

  const asfalto=mat(0x3b3743).clone();asfalto.map=asfalto.bumpMap=asfalto.map.clone();asfalto.map.repeat.set(60,60);asfalto.map.needsUpdate=true;
  bloco(N*S+RUA,.1,N*S+RUA,asfalto,0,-.05,0);
  bloco(420,.1,420,mat(0x6f7a45),0,-.13,0);

  const cores=[0x2fb7a8,0xf25f4c,0xf7b32b,0x8e7cf0,0xe8e1d5,0x3d8bfd,0xf78fb3,0x8fce6b];
  const paredes=[],telhados=[],portas=[],janelas=[],postes=[],lampadas=[],troncos=[],copas=[],faixas=[],quebra=[];
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
    const cx=linhas[i]+S/2,cz=linhas[j]+S/2;
    bloco(S-RUA,.18,S-RUA,mat(0xb9a89c),cx,.09,cz);
    for(let k=0;k<4;k++){
      const a=k*PI/2,p=(x,y,z,...r)=>[cx+x*Math.cos(a)+z*Math.sin(a),y,cz-x*Math.sin(a)+z*Math.cos(a),a,...r];
      for(const lado of[-2.8,2.8]){
        const h=2.6+Math.random()*1.2,c=cores[Math.random()*cores.length|0];
        paredes.push(p(lado,h/2+.18,8,5,h,5,c));
        telhados.push(p(lado,h+.85,8,3.8,1.3,3.8,0xa8473a));
        portas.push(p(lado-1.1,1.2,10.53,.9,2,.08));
        janelas.push(p(lado+1,1.6,10.53,1.3,1,.08));
      }
      postes.push(p(12.2,3.2,12.2));lampadas.push(p(12.2,6.4,12.2));
      troncos.push(p(0,1,12));copas.push(p(0,2.7,12,1,1,1,k%2?0x3f8f4a:0x5ba84f));
    }
  }
  for(const l of linhas)for(let i=0;i<N;i++)for(let k=0;k<5;k++){
    const t=linhas[i]+8+k*5;
    faixas.push([l,.01,t,0],[t,.01,l,PI/2]);
  }
  const lombadas=[[0,-18,'x'],[36,18,'x'],[-36,54,'x'],[18,0,'z'],[-54,-36,'z'],[54,36,'z']];
  for(const [x,z,e] of lombadas)for(let k=0;k<10;k++){
    const d=k-4.5,c=k%2?0x17151b:0xffc12e;
    quebra.push(e==='x'?[x+d,-.28,z,0,1,1,1,c]:[x,-.28,z+d,PI/2,1,1,1,c]);
  }
  const uni=new THREE.BoxGeometry(1,1,1),cone=new THREE.ConeGeometry(1,1,4);cone.rotateY(PI/4);
  const meiaLua=new THREE.CylinderGeometry(.42,.42,1,14);meiaLua.rotateZ(PI/2);
  varios(uni,paredes);varios(cone,telhados);
  varios(uni,portas,mat(0x5a3a2a));varios(uni,janelas,mat(0x2b2440));
  varios(new THREE.CylinderGeometry(.1,.14,6.4,8),postes,mat(0x8d857c));
  varios(new THREE.BoxGeometry(.4,.18,.4),lampadas,mat(0xffd58a));
  varios(new THREE.CylinderGeometry(.14,.2,1.8,7),troncos,mat(0x6b4a32));
  varios(new THREE.IcosahedronGeometry(1.2,1),copas);
  varios(new THREE.BoxGeometry(.15,.02,2.2),faixas,mat(0xf4efe6));
  varios(meiaLua,quebra);

  const local=v=>(((v+meio)%S)+S)%S-S/2;
  return {linhas,S,
    bloqueado:(x,z)=>Math.abs(x)>meio+RUA/2||Math.abs(z)>meio+RUA/2||(Math.abs(local(x))<10.8&&Math.abs(local(z))<10.8),
    lombada:(x,z)=>lombadas.some(([a,b,e])=>e==='x'?Math.abs(x-a)<5&&Math.abs(z-b)<.5:Math.abs(z-b)<5&&Math.abs(x-a)<.5)};
}};
