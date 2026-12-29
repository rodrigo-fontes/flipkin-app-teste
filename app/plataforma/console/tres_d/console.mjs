// #2612 · Geometria do Console B (#2708) (328 × 500).
// Uma chamada de desenho. Cada vértice leva posição, normal, peça, cor e UV.
const vertice = `#version 300 es
layout(location=0) in vec3 ponto; layout(location=1) in vec4 normalPeca;
layout(location=2) in vec4 tinta; layout(location=3) in vec2 pixel;
layout(location=4) in vec2 curso; // Deslocamento da peça sob pressão, em vigésimos de unidade.
uniform vec4 aa;
uniform int voz; uniform vec4 giro, quadro, estado, painel, lugar[9]; // Tampa, pressão e caixas da frente em unidades do modelo.
out vec3 normal; out vec4 cor; out vec2 uv;
void main(){
  vec3 p=ponto*.01; float id=normalPeca.w; cor=tinta; if(id==-7.) cor.a=-1.;
  if(id==14.) {
    float a=aa.z, b=aa.w*aa.x;
    mat3 rot=mat3(cos(a),sin(a)*sin(b),-sin(a)*cos(b),0.,cos(b),sin(b),sin(a),-cos(a)*sin(b),cos(a)*cos(b));
    p=rot*ponto; normal=rot*normalPeca.xyz;
    normal.xy=mat2(aa.x,-aa.y,aa.y,aa.x)*normal.xy;
    uv=pixel; gl_Position=vec4(p.x*1.98,p.y*.546,-p.z*.4,1.); return;
  }
  if(id==13.) cor.a=max(.008,cor.a*sin(3.14159*max(0.,estado.x)));
  if(id==1.) {
    float t=estado.x; p.xy=(p.xy-vec2(0.,126.))*(1.+.04*smoothstep(.5,1.,t))+vec2(0.,126.);
    p.y+=min(t*2.,1.)*278.-max(0.,t*2.-1.)*291.;
    p.z-=smoothstep(.42,.58,t)*65.; if(t<0.) p.y+=1200.;
  }
  if(id==2.) p.x-=estado.y*20.; else if(id==3.) p.x-=estado.z*16.;
  if(id==11. && estado.y>0.) p.z-=10.;
  if(abs(id)>=2. && abs(id)<=10.){
    vec4 caixa=lugar[int(abs(id))-2];
    if(id==estado.w){
      float f=smoothstep(0.,1.,painel.y)*(id==7. ? .42+dot(p.xy,painel.zw)/65. : 1.);
      p+=vec3(curso*.05,id>=8. ? -2.6 : -3.4)*f; cor.rgb*=1.-f*(id==7. ? .26 : .12+.08*smoothstep(10.,19.,length(p.xy)));
    }
    if(id==-estado.w && (id==-5. || id==-6.) && cor.a>0. && p.z<26.5) p.xy*=1.-.16*painel.y; // sombra de contato
    if(abs(id)==8. && cor.a==0. && voz!=0 && (id>0. || voz>0)) cor.rgb=voz<0 ? vec3(.38,.39,.49) : id>0. ? vec3(1.,.20,.12) : vec3(.82,.08,.05);
    p.xy=p.xy*abs(caixa.zw)+caixa.xy; // O sinal da largura do logo indica a moldura compacta.
  }
  mat3 rot=mat3(giro.x,giro.y*giro.w,-giro.y*giro.z,0.,giro.z,giro.w,giro.y,-giro.x*giro.w,giro.x*giro.z);
  normal=rot*normalPeca.xyz; if(id==7. && estado.w==7.) normal.xy+=painel.zw*9.*painel.y; if(id==estado.w && (id==5. || id==6.)) normal.y-=.085*painel.y; uv=id==-7. ? ponto.xy*.01 : pixel/2048.;
  if((id==12. && painel.x>0.) || (id==-4. && (giro.x>.999 || lugar[8].z<0.)) || (abs(id)==11. && lugar[8].z<0.)) p.y-=1200.;
  if(abs(id)<2. || abs(id)>10.) p.x*=quadro.z; // Largura do casco sem deslocar os controles.
  p=rot*p; gl_Position=vec4((p.xy+vec2(0.,quadro.w))*quadro.xy,-p.z/600.,1.);
}`;
const fragmento = `#version 300 es
precision highp float;
in vec3 normal; in vec4 cor; in vec2 uv;
uniform sampler2D atlas; out vec4 saida;
void main(){
  if(cor.a<0.) { // Uma sombra arredondada segue o contorno da cruz, sem juntar dois retângulos.
    vec2 q=abs(uv-vec2(1.3,-2.3)); q=vec2(max(q.x,q.y),min(q.x,q.y))-vec2(35.,9.);
    saida=vec4(.035,.03,.12,.78*(1.-smoothstep(0.,9.,length(max(q,0.)))));return;
  }
  bool capa=cor.a==.5;
  if(!capa && cor.a>.005) {saida=cor;return;} // Sombras assadas nos vértices.
  if(!capa && cor.a>0.) {saida=texture(atlas,uv);return;}
  vec3 n=normalize(normal); float luz=max(dot(n,normalize(vec3(-.46,.76,.65))),0.);
  float brilho=pow(max(dot(n,normalize(vec3(-.27,.44,1.))),0.),43.);
  float grao=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  saida=vec4((capa ? texture(atlas,uv).rgb : cor.rgb)*(.68+.46*luz+.035*grao)+.25*brilho+.085*max(n.x,0.),1.);
}`;
// #2746 · Perfil de revolução da AA, do contato negativo ao botão positivo.
// A emenda é um ressalto no invólucro. O anel preto isola o botão da borda.
function malhaAA() {
  const metal = [ .78,.79,.83,0 ], escuro = [.14,.14,.18,0], ouro = [1,.72,.16,0];
  const capa = [1,1,1,.5], dados = [];
  const perfil = [
    [0,-1.79],[.32,-1.79,metal],[.35,-1.76,metal],[.45,-1.76,escuro],
    [.485,-1.74,metal],[.5,-1.71,metal],[.5,-1.63,metal],[.49,-1.62,escuro],
    [.5,-1.6,escuro],[.5,-1.26,escuro],[.502,-1.23,ouro],[.502,-1.19,ouro],
    [.5,-1.18,escuro],[.5,1.15,capa],[.503,1.16,ouro],[.503,1.26,ouro],
    [.5,1.28,escuro],[.5,1.61,escuro],[.495,1.63,escuro],[.49,1.65,metal],
    [.47,1.67,metal],[.43,1.68,metal],[.38,1.68,ouro],[.36,1.66,escuro],
    [.21,1.66,escuro],[.19,1.68,metal],[.18,1.78,metal],[.16,1.8,metal],[0,1.8,metal],
  ];
  for (let j=1; j<perfil.length; j++) {
    const [r,y] = perfil[j-1], [s,h,cor] = perfil[j];
    function ponto(i, raio, altura) {
      const a = (i/80-.5)*Math.PI*2, x = Math.sin(a), z = Math.cos(a);
      const costura = cor === capa && i === 54;
      const k = raio + (costura ? .009 : 0);
      dados.push(k*x,altura,k*z,(h-y)*x,r-s,(h-y)*z,14,
        ...(costura ? [.66,.17,.1,0] : cor), i/80,(1.15-altura)/2.33);
    }
    for (let i=0; i<80; i++) {
      ponto(i,r,y); ponto(i+1,r,y); ponto(i,s,h);
      ponto(i,s,h); ponto(i+1,r,y); ponto(i+1,s,h);
    }
  }
  return new Float32Array(dados);
}

// Uma VAO e uma textura para as quatro pilhas no contexto do console. A projeção
// vai para o próprio alvo da pilha, acompanhando a animação nativa, inclusive Pular.
function prepararAA(gl, programa, agendar) {
  const vao = gl.createVertexArray(), malha = malhaAA(), posicao = gl.getUniformLocation(programa,'aa');
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,malha,gl.STATIC_DRAW);
  for (const [i,n,inicio] of [[0,3,0],[1,4,3],[2,4,7],[3,2,11]]) {
    gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,n,gl.FLOAT,false,52,inicio*4);
  }
  gl.bindVertexArray(null);
  const atlas = gl.getParameter(gl.TEXTURE_BINDING_2D), rotulo = gl.createTexture();
  const papel = Object.assign(document.createElement('canvas'),{width:1024,height:768});
  const c = papel.getContext('2d');
  c.fillStyle='#ec563a'; c.fillRect(0,0,1024,768);
  c.textAlign='center'; c.fillStyle='#fff8e6'; c.font='900 106px sans-serif';
  c.fillText('AA',512,108);
  c.fillStyle='#81261e'; c.fillRect(0,139,1024,7);
  c.translate(512,446); c.rotate(-Math.PI/2);
  c.font='900 146px sans-serif'; c.fillStyle='#70241f'; c.fillText('FlipKin',-4,54,543);
  c.fillStyle='white'; c.fillText('FlipKin',0,47,543);
  gl.bindTexture(gl.TEXTURE_2D,rotulo);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,papel);
  gl.generateMipmap(gl.TEXTURE_2D); gl.bindTexture(gl.TEXTURE_2D,atlas);
  const estilo = document.createElement('style');
  estilo.textContent = `
    .aa:has(>.corpo-aa){background:none;box-shadow:1px 2px 4px #09061baa}
    .compart .aa:has(>.corpo-aa){box-shadow:0 1px 3px #09061bad}
    .aa:has(>.corpo-aa)::before,.aa:has(>.corpo-aa)>:is(.rot,.base){display:none}
    .aa>.corpo-aa{position:absolute;left:0;top:-4%;width:100%;height:104%;pointer-events:none;image-rendering:auto}
  `;
  document.head.append(estilo);
  const mudanca = new MutationObserver(registros => {
    if (registros.some(r => [...r.addedNodes,...r.removedNodes].some(n =>
      n.matches?.('.aa,.pular-pilhas,.mesa,.compart') || n.querySelector?.('.aa')))) agendar();
  });
  mudanca.observe(document.body,{childList:true,subtree:true});
  // O movimento pertence ao Web Animations do app. Só redesenhar o console
  // enquanto a pilha muda de ângulo, não nas esperas entre os encaixes.
  let vigia;
  function acompanhar() {
    vigia = 0;
    if (!document.querySelector('.pular-pilhas')) return;
    if (document.getAnimations().some(a => a.effect?.target?.matches?.('.aa') && a.playState === 'running')) agendar();
    vigia = requestAnimationFrame(acompanhar);
  }
  const ultimos = new WeakMap();
  function pintar() {
    const h = Math.min(512,gl.canvas.height), w = Math.min(Math.round(h/3.6),gl.canvas.width);
    for (const pilha of document.querySelectorAll('.mesa .aa,.compart .aa')) {
      const voo = pilha.getAnimations().find(a => a.playState === 'running');
      const progresso = voo?.effect.getComputedTiming().progress || 0;
      const arco = Math.sin(Math.PI*progresso);
      const transform = getComputedStyle(pilha).transform;
      const m = new DOMMatrix(transform === 'none' ? undefined : transform);
      const chave = [m.a,m.b,arco,w,h].join();
      if (ultimos.get(pilha) === chave) continue;
      ultimos.set(pilha,chave);
      const tela = pilha.querySelector('.corpo-aa') || pilha.appendChild(document.createElement('canvas'));
      tela.className='corpo-aa'; tela.setAttribute('aria-hidden','true');
      if (tela.width !== w || tela.height !== h) { tela.width=w; tela.height=h; }
      gl.bindVertexArray(vao); gl.bindTexture(gl.TEXTURE_2D,rotulo);
      gl.viewport(0,0,w,h); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(posicao,m.a,m.b,arco*.42,.15+arco*.23);
      gl.drawArrays(gl.TRIANGLES,0,malha.length/13);
      const ctx = tela.getContext('2d');
      ctx.globalCompositeOperation='copy';
      ctx.drawImage(gl.canvas,0,gl.canvas.height-h,w,h,0,0,w,h);
      gl.bindVertexArray(null); gl.bindTexture(gl.TEXTURE_2D,atlas);
    }
    if (!vigia && document.querySelector('.pular-pilhas')) vigia = requestAnimationFrame(acompanhar);
  }
  pintar.fechar = () => {
    cancelAnimationFrame(vigia); mudanca.disconnect(); estilo.remove();
    document.querySelectorAll('.aa>.corpo-aa').forEach(el => el.remove());
  };
  return pintar;
}

async function preparar(canvas, agendar, falar) {
  const gl = canvas.getContext('webgl2', { antialias: true, premultipliedAlpha: false });
  if (!gl) throw Error('WebGL2');
  const arquivo = nome => new URL(nome + new URL(import.meta.url).search, import.meta.url);
  const imagem = new Image(); imagem.src = arquivo('atlas.png');
  const resposta = await fetch(arquivo('malha.bin')); if (!resposta.ok) throw Error('malha');
  const dados = await new Response(resposta.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const fim = 4 + new DataView(dados).getUint32(0, true) * 20, programa = gl.createProgram();
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, vertice], [gl.FRAGMENT_SHADER, fragmento]]) {
    const shader = gl.createShader(tipo); gl.shaderSource(shader, fonte); gl.compileShader(shader); gl.attachShader(programa, shader);
  }
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(programa));
  gl.useProgram(programa);
  for (const [tipo, bytes] of [[gl.ARRAY_BUFFER, new Uint8Array(dados, 4, fim - 4)], [gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(dados, fim)]]) {
    gl.bindBuffer(tipo, gl.createBuffer()); gl.bufferData(tipo, bytes, gl.STATIC_DRAW);
  }
  [[3, gl.SHORT, 0], [4, gl.BYTE, 6], [4, gl.UNSIGNED_BYTE, 10], [2, gl.UNSIGNED_SHORT, 14], [2, gl.BYTE, 18]].forEach(([n, tipo, inicio], i) => {
    gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, tipo, i === 2, 20, inicio);
  });
  await imagem.decode(); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagem);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const filtro = gl.getExtension('EXT_texture_filter_anisotropic');
  if (filtro) gl.texParameterf(gl.TEXTURE_2D, filtro.TEXTURE_MAX_ANISOTROPY_EXT,
    gl.getParameter(filtro.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
  gl.generateMipmap(gl.TEXTURE_2D);
  for (const recurso of [gl.DEPTH_TEST, gl.CULL_FACE, gl.BLEND]) gl.enable(recurso);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const [giro, quadro, estado, painel, lugar, voz] = ['giro', 'quadro', 'estado', 'painel', 'lugar[0]', 'voz'].map(n => gl.getUniformLocation(programa, n));
  // A estante substitui o SVG na troca. Só esta região do atlas muda.
  let ultimo;
  const pilhas = prepararAA(gl, programa, agendar);
  const cena = (x, y, zoom, dy, pecas, caixas, pressao, inclinacao, casco, area) => {
    pilhas();
    const svg = document.querySelector('#cartucho .rotulo svg');
    if (svg && svg !== ultimo) {
      const arte = new Image(); ultimo = svg;
      arte.onload = () => {
        if (ultimo !== svg || !canvas.isConnected) return;
        const temp = Object.assign(document.createElement('canvas'), {width:800, height:760});
        temp.getContext('2d').drawImage(arte, 0, 0, 800, 760);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 1218, 2, gl.RGBA, gl.UNSIGNED_BYTE, temp);
        gl.generateMipmap(gl.TEXTURE_2D); agendar();
      };
      arte.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(giro, Math.cos(y), Math.sin(y), Math.cos(x), Math.sin(x));
    gl.uniform4f(quadro, zoom * 2 / area[0], zoom * 2 / area[1], casco, dy);
    gl.uniform4fv(estado, pecas); gl.uniform1i(voz, falar.hidden ? -1 : +falar.classList.contains('gravando'));
    gl.uniform4fv(lugar, caixas); gl.uniform4f(painel, +canvas.parentNode.classList.contains('abrindo'), pressao, ...inclinacao);
    gl.drawElements(gl.TRIANGLES, (dados.byteLength - fim) / 4, gl.UNSIGNED_INT, 0);
    if (gl.isContextLost() || gl.getError()) throw Error('WebGL');
  };
  cena.fechar = pilhas.fechar;
  return cena;
}
export async function montar(caber, toque, abrir, ocupado) {
  const el = id => document.getElementById(id), criar = tag => document.createElement(tag);
  const jogo = el('game'), costas = el('costas'), canvas = criar('canvas'), painel = criar('dialog');
  const barra = painel.appendChild(criar('div')), tem = classe => jogo.classList.contains(classe);
  canvas.setAttribute('aria-hidden', 'true'); painel.id = 'inspecao';
  const liberar = () => { desenhar?.fechar(); canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(); };
  let desenhar;
  try { desenhar = await preparar(canvas, agendar, el('sFalar')); } catch (erro) { liberar(); throw erro; }
  if (ocupado() || !abrir.isConnected) return liberar();
  const [dica, ...nomes] = {
    en:['Drag to rotate or use the arrows. Play resumes the game. Esc returns to 2D.', 'Front','Angle','Side','Back','Cartridge','Play','2D'],
    es:['Arrastra para girar o usa las flechas. Jugar reanuda el juego. Esc vuelve a 2D.', 'Frente','Ángulo','Perfil','Reverso','Cartucho','Jugar','2D'],
    pt:['Arraste para girar ou use as setas. Jogar retoma o jogo. Esc volta ao 2D.', 'Frente','Ângulo','Perfil','Verso','Cartucho','Jogar','2D'],
  }[window.linguaConsole?.() || 'pt'];
  painel.ariaLabel = abrir.title;
  barra.appendChild(Object.assign(criar('p'), {id:'dicaGiro', textContent:dica}));
  painel.setAttribute('aria-describedby','dicaGiro');
  const vistas = [[0,0],[.24,-.62],[0,-Math.PI/2],[0,-Math.PI],[.25,-Math.PI-.17]];
  const botoes = nomes.map((textContent,i) => barra.appendChild(Object.assign(criar('button'), {textContent, onclick() {
    toque('macio');
    if (vistas[i]) { [x,y] = vistas[i]; selecionar(i); } else painel.close(i === 5 ? 'jogo' : '2d');
  }})));
  const iniciar = abrir.onclick, inspecionar = () => {
    if (ocupado()) return; painel.returnValue = ''; painel.showModal(); ampliar(1); [x,y] = vistas[0]; selecionar(0);
  };
  painel.onclose = () => { dedos.clear(); if (painel.returnValue === 'jogo') agendar(); else desmontar(); abrir.focus(); };
  let x = 0, y = 0, curso = 0, escala, quadro, anterior, vistaAtual = 0;
  function selecionar(i) {
    vistaAtual = i; agendar();
    botoes.slice(0, 5).forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
  }
  function girar(dx, dy) { y += dx; x = Math.max(-1.45, Math.min(1.45, x + dy)); selecionar(-1); }
  const dedos = new Map(), controles = criar('nav');
  const nomesZoom = {
    pt:['Diminuir zoom', 'Restaurar zoom', 'Aumentar zoom'],
    en:['Zoom out', 'Reset zoom', 'Zoom in'],
    es:['Alejar', 'Restablecer zoom', 'Acercar'],
  }[window.linguaConsole?.() || 'pt'];
  let fator = 1;
  const zoomBotoes = ['−', '100%', '+'].map((textContent,i) => controles.appendChild(Object.assign(criar('button'), {
    textContent, ariaLabel:nomesZoom[i], title:nomesZoom[i], onclick:()=>ampliar(i === 1 ? 1 : fator * (i ? 1.25 : .8)),
  })));
  barra.insertBefore(controles, botoes[5]);
  function ampliar(valor) {
    fator = Math.max(.5, Math.min(3, valor));
    zoomBotoes[1].textContent = Math.round(fator * 100) + '%';
    zoomBotoes[1].ariaLabel = nomesZoom[1] + ', ' + zoomBotoes[1].textContent;
    // Sem foco no diálogo, o console intercepta Esc e o zoom perde os atalhos.
    if ((fator === .5 && document.activeElement === zoomBotoes[0]) ||
        (fator === 3 && document.activeElement === zoomBotoes[2])) zoomBotoes[1].focus();
    zoomBotoes[0].disabled = fator === .5; zoomBotoes[2].disabled = fator === 3;
    agendar();
  }
  painel.addEventListener('wheel', e => {
    e.preventDefault();
    ampliar(fator * Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0015)));
  }, {passive:false});
  const distancia = () => {
    const [a,b] = dedos.values();
    return Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY);
  };
  painel.onpointerdown = e => {
    if (e.target !== painel || dedos.size >= 2) return;
    painel.setPointerCapture(e.pointerId); dedos.set(e.pointerId,e);
  };
  painel.onpointermove = e => {
    const antes = dedos.get(e.pointerId);
    if (!antes) return;
    const inicial = dedos.size === 2 ? distancia() : null;
    dedos.set(e.pointerId,e);
    if (inicial === null) girar((e.clientX-antes.clientX)/100, (e.clientY-antes.clientY)/110);
    else if (inicial > 0) ampliar(fator * distancia()/inicial);
  };
  painel.onpointerup = painel.onpointercancel = painel.onlostpointercapture = e => dedos.delete(e.pointerId);
  painel.onkeydown = e => {
    e.stopPropagation();
    if (['+','=','-','0'].includes(e.key)) {
      e.preventDefault(); ampliar(e.key === '0' ? 1 : fator * (e.key === '-' ? .8 : 1.25)); return;
    }
    const passo = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.18], ArrowDown: [0, .18] }[e.key];
    if (passo) { e.preventDefault(); girar(...passo); }
  };
  let caixas, casco, pressionada = 0, pressao = 0, inclinacao = [0,0], liga, som;
  function ajustar() {
    escala = jogo.clientHeight / 500; if (escala <= 0) return;
    // Meça o layout responsivo original antes de posicionar a malha e os alvos.
    jogo.classList.remove('modelo'); caber();
    const {width, height, left, top} = jogo.getBoundingClientRect(), centro = top + height / 2;
    casco = (width + Math.max(0, Math.min(24, innerWidth - width - 12))) / (328 * escala);
    const medir = seletor => {
      const r = jogo.querySelector(seletor).getBoundingClientRect();
      return [(r.left + (r.width - width) / 2 - left) / escala, (centro - r.top - r.height / 2) / escala, r.width / escala, r.height / escala];
    };
    const [,cy,w,h] = medir('#lcd');
    const controles = ['#sLiga','#sSom','#lcd','#bA','#bB','.cruz',el('sFalar').hidden?'#micInfo':'#sFalar','#sRes','.logo'];
    caixas = controles.flatMap((seletor,i) => {
      const [x,y] = medir(seletor); return i === 2 ? [x,y,w/241,h/215] : [x,y+([1,6,7].includes(i)?6:0),1,1];
    });
    for (const [nome,n] of Object.entries({lateral:casco,largura:w,altura:h,base:h/2-cy})) jogo.style.setProperty('--'+nome,n*escala+'px');
    jogo.classList.add('modelo');
    caber(); agendar();
  }
  function dimensionar(livre) {
    const d = escala * Math.max(1.6, devicePixelRatio);
    // Na inspeção o recorte é o visor, não a caixa do modelo em repouso.
    const larguraCena = livre ? Math.min(innerWidth/escala, 1540) : Math.max(540, 364 * casco);
    const alturaCena = livre ? Math.min(innerHeight/escala, 1610) : 580;
    jogo.style.setProperty('--cena', larguraCena * escala + 'px');
    canvas.style.height = alturaCena * escala + 'px';
    const w = Math.ceil(larguraCena * d), h = Math.ceil(alturaCena * d);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return [larguraCena, alturaCena];
  }
  function agendar() { if (canvas.isConnected) quadro ||= requestAnimationFrame(pintar); }
  let encaixando = false;
  function pintar(tempo) {
    quadro = 0; if (!(escala > 0)) return;
    const livre = painel.open, sem = costas.classList.contains('sem-cartucho');
    const passo = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : Math.min(64, anterior && tempo - anterior < 100 ? tempo - anterior : 16) / 700;
    anterior = tempo;
    const alvo = sem ? 0 : livre ? (vistaAtual === 4 ? .5 : 0) : +costas.classList.contains('solto');
    const inicial = costas.classList.contains('cartucho-inicial');
    if (inicial !== encaixando) curso = inicial ? 1 : 0;
    encaixando = inicial;
    curso += Math.sign(alvo - curso) * Math.min(passo, Math.abs(alvo - curso));
    if (!livre) {
      const angulo = tem('verso') ? -Math.PI : 0;
      x = 0; y = tem('girando') ? y + Math.sign(angulo-y) * Math.min(passo*2.6, Math.abs(y-angulo)) : angulo;
      if (y !== angulo) agendar();
    }
    const recuo = Math.sin(Math.PI * curso);
    const livreAltura = innerHeight - barra.offsetHeight - 20;
    const area = dimensionar(livre);
    const zoom = (livre ? fator * Math.min(.85, livreAltura / (580 * escala), (innerWidth-10)/(casco*335*escala)) : 1) / (1 + (livre ? .39 : .53) * recuo);
    const dy = -140 * recuo, deslocamento = livre ? livreAltura / 2 + 16 - jogo.getBoundingClientRect().top - jogo.clientHeight / 2 : 0;
    canvas.style.marginTop = deslocamento + 'px';
    const pressionado = jogo.querySelector('.ctrl button:active') || jogo.querySelector('.ctrl button:is(.press,.flash,.gravando,.sintonizando)');
    const tecla = { bA: 5, bB: 6, bU: 7, bD: 7, bL: 7, bR: 7, sFalar: 8, micInfo: 8, sRes: 9 }[pressionado?.id];
    pressionada = tecla || pressionada; if (tecla === 7) inclinacao = {bU:[0,1],bD:[0,-1],bL:[-1,0],bR:[1,0]}[pressionado.id];
    const deslizar = (de, ate) => de == null ? ate : de + Math.sign(ate - de) * Math.min(passo * 8, Math.abs(ate - de));
    liga = deslizar(liga, +tem('desligado')); som = deslizar(som, +el('sSom').classList.contains('off'));
    pressao = passo === 1 ? +!!tecla : Math.max(0, Math.min(1, pressao + passo * (tecla ? 12 : -6)));
    if (curso !== alvo || pressao !== +!!tecla || liga % 1 || som % 1) agendar();
    try { desenhar(x, y, zoom, dy, [sem ? -1 : curso, liga, som, pressionada], caixas, pressao, inclinacao, casco, area); }
    catch { desmontar(); return; }
    // A mesma projeção ortográfica no LCD vivo. De frente, a escala do pixel continua inteira.
    const a = Math.cos(y), b = Math.sin(y), c = Math.cos(x), d = Math.sin(x);
    const dx = zoom * 32 * b, topo = zoom * (32 * a * d - caixas[9] * c - dy);
    jogo.style.setProperty('--projecao', 'matrix(' + [a * zoom, -b * d * zoom, 0, c * zoom, dx * escala, topo * escala + deslocamento] + ')');
    costas.style.setProperty('--verso', 'matrix(' + [zoom,0,0,zoom,0,-zoom*dy*escala] + ')');
    costas.toggleAttribute('data-na-mao', curso === 1);
    jogo.classList.toggle('ocultar-lcd', a <= .01);
  }
  const eventos = new AbortController(), tamanho = new ResizeObserver(() => requestAnimationFrame(() => canvas.isConnected && ajustar())), estado = new MutationObserver(agendar);
  const voz = new MutationObserver(ajustar);
  function desmontar() {
    eventos.abort(); cancelAnimationFrame(quadro);
    for (const observador of [tamanho, estado, voz]) observador.disconnect();
    jogo.classList.remove('modelo', 'ocultar-lcd');
    abrir.onclick = iniciar; canvas.remove(); painel.remove(); liberar(); caber();
  }
  try {
    abrir.onclick = inspecionar; jogo.prepend(canvas); abrir.after(painel); ajustar(); inspecionar();
    tamanho.observe(jogo); voz.observe(el('sFalar'), {attributes:true, attributeFilter:['hidden']});
    estado.observe(jogo.querySelector('.rotulo'), { childList: true });
    for (const item of [jogo, costas, el('sSom'), el('sFalar'), el('sRes'), ...jogo.querySelectorAll('.btn')])
      estado.observe(item, { attributes: true, attributeFilter: ['class', 'hidden'] });
    for (const tipo of ['pointerdown', 'pointerup', 'pointercancel']) window.addEventListener(tipo, agendar, { signal: eventos.signal });
    canvas.addEventListener('webglcontextlost', desmontar, { signal:eventos.signal });
  } catch (erro) { desmontar(); throw erro; }
}
