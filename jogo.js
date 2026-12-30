/* Tela da CPI da Comilança. As regras ficam em motor.js, as comidas em dados.js e a frase do erro em explica.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const { Partida, REGRAS } = Motor;
  const { explica, explicaFacil, baixa, alta } = Explica;
  const CHAVE = 'cpi-da-comilanca';
  const TOPO = Motor.culpaveis(COMIDAS, Motor.MODOS.normal);

  /* ---------- falas da comissão ---------- */
  const FRASES = {
    novaSuspeita: [
      'Na mosca. {C} vai para o banco das suspeitas.',
      '{C} caiu em contradição. Temos nova suspeita.',
      'Flagrante! {C} não soube explicar os números.',
      '{C} pediu um copo d’água. Sinal de culpa.',
      'Caiu o álibi. {C} não sai mais desta sala.',
      '{C} começou a suar. Está anotado.'
    ],
    segue: [
      'Ninguém da rodada superou {c}.',
      'As convocadas respiraram. {C} segue no banco.',
      '{C} tentou sair de fininho. Não deu.',
      'Boa. {C} ainda é a pior da mesa.',
      'Quatro depoimentos depois, o problema ainda é {c}.',
      '{C} pediu habeas corpus. Negado.'
    ],
    erro: [
      '{E} tinha álibi. A pior era {c}.',
      '{E} saiu da sala rindo. A pior era {c}.',
      'O advogado d{e} agradece. A pior era {c}.',
      'Testemunho comprado? A pior era {c}.',
      'Data vênia, não. A pior era {c}.'
    ],
    quase: [
      'Foi por pouco! {E} era a segunda pior. A pior era {c}.',
      'Bateu na trave: {e} vinha logo atrás d{c}.'
    ],
    insistiu: [
      'Apego a suspeita antiga custa caro. Agora a pior é {c}.',
      'Enquanto todos olhavam para {e}, {c} passou na sua frente.'
    ],
    titulos: ['Quem faz mais mal?', 'Qual é a pior?', 'E agora, qual?', 'Quem é a pior?', 'Qual faz mais estrago?']
  };
  const ultimas = {};
  function frase(tipo, c, e) {
    const v = FRASES[tipo];
    let i;
    do i = Math.floor(Math.random() * v.length); while (v.length > 1 && i === ultimas[tipo]);
    ultimas[tipo] = i;
    let t = v[i];
    if (c) t = t.replace(/\{C\}/g, alta(c)).replace(/\{c\}/g, baixa(c));
    if (e) t = t.replace(/\{E\}/g, alta(e)).replace(/\{e\}/g, baixa(e));
    return t;
  }

  /* ---------- arquivo guardado no aparelho ---------- */
  const vazio = () => ({ jogos: 0, vitorias: 0, melhor: null, condenadas: [], recentes: [], abriram: [] });
  function le() { try { return Object.assign(vazio(), JSON.parse(localStorage.getItem(CHAVE))); } catch (e) { return vazio(); } }
  function grava(a) { try { localStorage.setItem(CHAVE, JSON.stringify(a)); } catch (e) { /* sem armazenamento, segue o jogo */ } }

  /* ---------- desenho ---------- */
  const esc = t => String(t).replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
  const nota = c => String(Math.max(0, Math.round(c.s)));  // quem devolve mais do que gasta fica com zero
  const foto = c => 'imagens/' + c.id + '.webp';
  const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b);

  function pizza(n) {
    let s = '<circle cx="50" cy="50" r="47" fill="none" stroke="#8d6f5c" stroke-width="2" stroke-dasharray="5 5"/>';
    for (let i = 0; i < REGRAS.fatias; i++) {
      if (i >= n) break;
      const a = (i * 45 - 90) * Math.PI / 180, b = ((i + 1) * 45 - 90) * Math.PI / 180, m = (a + b) / 2;
      const p = (r, t) => (50 + r * Math.cos(t)).toFixed(1) + ' ' + (50 + r * Math.sin(t)).toFixed(1);
      s += `<path d="M50 50L${p(47, a)}A47 47 0 0 1 ${p(47, b)}Z" fill="#d99545"/><path d="M50 50L${p(40, a)}A40 40 0 0 1 ${p(40, b)}Z" fill="#ffd873" stroke="#b5722c" stroke-width="1.4"/>`;
      const q = p(27, m).split(' ');
      s += `<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="#c8321f"/>`;
    }
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
  }

  // cada barra é o que entrou na nota: a média entre o mesmo peso e a porção
  const LINHAS = [['Sal', 'sal'], ['Açúcar', 'acucar'], ['Gordura', 'gordura'], ['Calorias', 'calorias'], ['Alimenta', 'alimenta']];
  function barras(c, tudo) {
    return `<span class="barras">${LINHAS.slice(0, tudo ? 5 : 4).map(([n, cor], i) =>
      `<span>${n}</span><i style="--v:${Math.round(c.conta[i])};--c:var(--${cor})"></i>`).join('')}</span>`;
  }

  let jogo = null, res = null, modoAtual = 'normal';
  const facil = () => jogo.plano.modo === 'facil';  // sem peso, porção nem refeição na tela
  let desde = 0;  // evita que um toque duplo marque ou pule sem querer
  const cedo = () => Date.now() - desde < 350;

  function mostra(id) {
    for (const s of ['inicio', 'mesa', 'fim']) $(s).hidden = s !== id;
    $('placar').hidden = id !== 'mesa';
    if (id !== 'mesa') $('folha').hidden = true;
    document.body.style.paddingBottom = '';
    window.scrollTo(0, 0);
  }

  function inicio() {
    jogo = null;
    const a = le();
    a.condenadas = a.condenadas.filter(id => TOPO.some(c => c.id === id));
    const n = a.condenadas.length;
    $('arquivo').innerHTML = `<h2>Galeria das condenadas</h2><p>${a.jogos
      ? `${plural(a.vitorias, 'caso encerrado', 'casos encerrados')} em ${plural(a.jogos, 'sessão', 'sessões')}. ${n < TOPO.length ? `Faltam ${TOPO.length - n} culpadas para fechar a galeria.` : 'Galeria completa. A cozinha pode dormir em paz.'}`
      : `São ${TOPO.length} culpadas possíveis, e cada sessão esconde uma. Aqui fica o retrato de quem você pegar.`}</p>
      <ul class="galeria">${TOPO.map(c => a.condenadas.includes(c.id) ? `<li><img src="${foto(c)}" alt="${esc(c.nome)}" title="${esc(c.nome)}"></li>` : '<li aria-label="Ainda solta">?</li>').join('')}</ul>`;
    mostra('inicio');
  }

  function comeca(modo) {
    modoAtual = modo;
    const a = le();
    jogo = new Partida(COMIDAS, { modo, evitar: a.recentes, abriram: a.abriram });
    // as últimas que abriram a sessão dão a vez, para o começo não se repetir
    a.abriram = [jogo.rodada.certa.id].concat(a.abriram.filter(x => x !== jogo.rodada.certa.id)).slice(0, 4);
    grava(a);
    jogo.trilha = [];
    mostra('mesa');
    rodada();
  }

  function carta(c, i) {
    const s = c === jogo.rodada.suspeita;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'carta' + (s ? ' suspeita' : '') + (jogo.fora.includes(c.id) ? ' fora' : '');
    b.dataset.id = c.id;
    b.style.animationDelay = i * 45 + 'ms';
    b.innerHTML = `<img class="foto" src="${foto(c)}" alt="" width="400" height="300">
      <span class="tecla" aria-hidden="true">${i + 1}</span>
      <span class="texto">${c.almoco && !facil() ? '<span class="refeicao">Refeição vale ½</span>' : ''}${s ? '<span class="selo">Principal suspeita</span>' : ''}
      <span class="nome">${esc(c.nome)}</span>${facil() ? '' : `<span class="porcao">${esc(c.por)}, ${esc(c.qtd)}</span>`}
      <span class="miolo">${jogo.aberto ? barras(c) : `<span class="fala">${esc(c.fala)}</span>`}</span></span>`;
    b.addEventListener('click', () => toca(c));
    return b;
  }

  function rodada() {
    res = null;
    desde = Date.now();
    $('folha').hidden = true;
    document.body.style.paddingBottom = '';
    $('mesa').className = 'tela mesa-viva';
    $('num-rodada').textContent = 'Rodada ' + (jogo.r + 1);
    desenhaPizza();
    const prorroga = jogo.r >= jogo.plano.rodadas.length;
    $('titulo-rodada').textContent = jogo.r === 0 ? 'Qual faz mais mal?' : prorroga ? 'Última chance' : frase('titulos');
    const n = jogo.soltas;
    $('soltas').textContent = jogo.r === 0 ? (facil() ? 'Basta olhar a comida' : 'Contam o peso e a porção')
      : n === 0 ? 'Não há ninguém pior no cardápio'
      : n === 1 ? 'Ainda há 1 pior no cardápio' : `Ainda há ${n} piores no cardápio`;
    const v = jogo.opcoes.map(carta), n0 = jogo.rodada.suspeita ? 1 : 0;
    $('banco').replaceChildren(...v.slice(0, n0));
    $('cartas').replaceChildren(...v.slice(n0));
    ajudas();
    window.scrollTo(0, 0);
    const prox = jogo.plano.rodadas[jogo.r + 1];
    if (prox) prox.convocadas.forEach(c => { const im = new Image(); im.src = foto(c); });
  }

  function desenhaPizza() {
    $('pizza').innerHTML = pizza(jogo.fatias);
    $('pizza').setAttribute('aria-label', `Pizza: ${jogo.fatias} de ${REGRAS.fatias} fatias`);
    $('pizza').title = `${jogo.fatias} de ${REGRAS.fatias} fatias`;
  }

  function ajudas() {
    const viva = jogo.estado === 'jogando';
    $('ajudas').hidden = !viva;
    $('delacao').disabled = !jogo.ajudas.delacao;
    $('sigilo').disabled = !jogo.ajudas.sigilo;
  }

  function toca(c) {
    if (jogo.estado === 'jogando') return cedo() ? undefined : marca(c);
    if (res) autos(c, true);
  }

  function autos(c, tocada) {
    $('autos').innerHTML = `<strong>${esc(c.nome)}:</strong> ${esc(c.nota)}`;
    document.querySelectorAll('.carta').forEach(b => b.classList.toggle('lida', !!tocada && b.dataset.id === c.id));
  }

  function marca(c) {
    res = jogo.marca(c.id);
    if (!res) return;
    desde = Date.now();
    jogo.trilha.push(res.acertou ? 'v' : 'x');
    desenhaPizza();
    ajudas();
    $('mesa').className = 'tela revelada';
    document.querySelectorAll('.carta').forEach(b => {
      const x = jogo.opcoes.find(o => o.id === b.dataset.id);
      b.style.animation = 'none';
      b.classList.remove('fora');
      const certa = x === res.certa, errada = x === res.escolha && !res.acertou;
      b.classList.toggle('certa', certa);
      b.classList.toggle('errada', errada);
      b.querySelector('.miolo').innerHTML = barras(x, true) + `<span class="nota-s">Estrago <strong>${nota(x)}</strong></span>`;
      if (certa || errada) b.insertAdjacentHTML('beforeend', `<span class="batida${certa ? '' : ' inocente'}">${certa ? 'A pior' : 'Tinha álibi'}</span>`);
      if (facil()) b.setAttribute('aria-label', `${x.nome}: estrago ${nota(x)}.${certa ? ' Era a pior da mesa.' : ''}`);
      else b.setAttribute('aria-label', `${x.nome}: estrago ${nota(x)}. Na porção, sal ${Math.round(x.dia[0])}%, açúcar ${Math.round(x.dia[1])}%, gordura saturada ${Math.round(x.dia[2])}% e calorias ${Math.round(x.dia[3])}% do dia.${x.almoco ? ' É refeição, e a porção vale metade.' : ''}${certa ? ' Era a pior da mesa.' : ''}`);
    });
    // resultado
    const f = $('folha');
    f.className = 'folha ' + (res.acertou ? 'boa' : 'ma');
    const venceu = res.estado === 'venceu', perdeu = res.estado === 'pizza';
    $('manchete').textContent = venceu ? `É ${baixa(res.certa)}! Não há nada pior no cardápio.`
      : res.acertou ? frase(res.mudou ? 'novaSuspeita' : 'segue', res.certa)
      : frase(res.insistiu ? 'insistiu' : res.quase ? 'quase' : 'erro', res.certa, res.escolha);
    // no erro, a comparação entre a marcada e a certa; no acerto, a ficha de quem ainda não apareceu
    if (!res.acertou) $('autos').innerHTML = `<strong>Por quê:</strong> ${esc((facil() ? explicaFacil : explica)(res.certa, res.escolha))}`;
    else autos(res.mudou || venceu ? res.certa : res.ordem.find(x => x !== res.certa));
    const r = [];
    if (res.fatias) r.push(`Mais ${plural(res.fatias, 'fatia', 'fatias')} na mesa: ${jogo.fatias} de ${REGRAS.fatias}.`);
    if (res.garcom) r.push(`${jogo.seguidos} acertos seguidos: o garçom recolheu uma fatia.`);
    if (!res.acertou && !perdeu) {
      if (jogo.fatias === 4) r.push('Já é meia pizza.');
      if (jogo.fatias === 6) r.push('Já dá para sentir o orégano.');
      if (jogo.fatias === 7) r.push('Falta uma para acabar em pizza.');
    }
    if (!r.length && jogo.r === 0) r.push('O estrago vai de 0 a 100. Toque nas outras cartas para ler os autos.');
    $('recado').textContent = r.join(' ');
    $('proxima').textContent = venceu ? 'Ler o relatório final' : perdeu ? 'Pedir a conta' : 'Próxima rodada';
    $('menu').hidden = venceu || perdeu;  // o relatório final tem o seu próprio botão
    f.hidden = false;
    document.body.style.paddingBottom = f.offsetHeight + 14 + 'px';
    const alvoCarta = document.querySelector('.carta.certa');
    if (alvoCarta && alvoCarta.scrollIntoView) {
      const q = alvoCarta.getBoundingClientRect(), livre = window.innerHeight - f.offsetHeight;
      if (q.bottom > livre || q.top < 60) window.scrollBy({ top: q.bottom > livre ? q.bottom - livre + 14 : q.top - 72, behavior: 'smooth' });
    }
    $('proxima').focus({ preventScroll: true });
  }

  function segue() {
    if (!jogo || cedo()) return;
    if (jogo.estado === 'revelado') { jogo.proxima(); rodada(); }
    else if (jogo.estado === 'venceu' || jogo.estado === 'pizza') fim();
  }

  function laudo() {
    const e = jogo.erros;
    if (e === 0) return ['Relatoria impecável', 'Nenhum erro. O garçom foi dispensado sem abrir o forno.'];
    if (e <= 2) return ['Relatoria afiada', 'Quase nada escapou. A cozinha pede respeito.'];
    if (e <= 5) return ['Relatório aprovado', 'Houve pizza na sala, mas o caso foi encerrado.'];
    return ['Aprovado no último minuto', 'O relatório saiu com marca de gordura no papel.'];
  }

  function fim() {
    const venceu = jogo.estado === 'venceu', c = jogo.plano.culpada, a = le();
    if (!jogo.contada) {
      jogo.contada = true;
      a.jogos++;
      if (venceu) {
        a.vitorias++;
        if (!a.condenadas.includes(c.id)) a.condenadas.push(c.id);
        if (a.melhor === null || jogo.erros < a.melhor) a.melhor = jogo.erros;
      }
      a.recentes = [c.id].concat(a.recentes.filter(x => x !== c.id)).slice(0, 4);
      grava(a);
    }
    const [tit, sub] = venceu ? laudo() : ['Acabou em pizza', `${alta(c)} era a pior do cardápio e saiu pela porta dos fundos.`];
    const topo = jogo.plano.cardapio.slice(0, 8);
    $('fim').innerHTML = `<div class="final"><div class="laudo">
      ${venceu ? `<img class="foto-final" src="${foto(c)}" alt="${esc(c.nome)}"><span class="batida">Culpada</span>` : `<div class="pizzona">${pizza(8)}</div>`}
      <div class="corpo"><h2>${tit}</h2><p>${esc(sub)}</p>
      <ul class="numeros"><li><b>${jogo.jogadas}</b>rodadas</li><li><b>${jogo.acertos}</b>acertos</li><li><b>${jogo.maiorSequencia}</b>seguidos</li><li><b>${jogo.fatias}</b>de 8 fatias</li></ul>
      <p><strong>${esc(c.nome)}, estrago ${nota(c)}.</strong> ${esc(c.nota)}</p>
      <div class="acoes"><button class="botao" type="button" id="de-novo">Nova sessão</button><button class="botao claro" type="button" id="volta">Menu inicial</button><button class="botao claro" type="button" id="divulga">Divulgar</button></div>
      <p class="recado-fim" id="recado-fim" role="status"></p></div></div>
      <div class="quadro"><h3>As mais graves do cardápio do dia</h3><ol class="ordem">${topo.map((x, i) =>
        `<li><span class="pos">${i + 1}</span><img src="${foto(x)}" alt=""><span>${esc(x.nome)}</span><span class="val">${nota(x)}</span></li>`).join('')}</ol>
      <p class="aviso" style="margin-top:12px;text-align:left">Na próxima sessão, o cardápio e a culpada mudam${modoAtual === 'completa' ? ' se você escolher a sessão normal' : ''}.</p></div></div>`;
    mostra('fim');
    $('de-novo').addEventListener('click', () => comeca(modoAtual));
    $('volta').addEventListener('click', inicio);
    $('divulga').addEventListener('click', divulga);
    $('de-novo').focus({ preventScroll: true });
  }

  async function divulga() {
    const venceu = jogo.estado === 'venceu';
    const t = `CPI da Comilança${facil() ? ' (modo fácil)' : ''}: ${venceu ? `caso encerrado em ${jogo.jogadas} rodadas` : `acabou em pizza na rodada ${jogo.jogadas}`}\n${jogo.trilha.map(x => x === 'v' ? '🟩' : '🍕').join('')}`;
    const site = document.querySelector('link[rel=canonical]');
    const url = site && new URL(site.href).hostname === location.hostname ? site.href : '';
    const r = $('recado-fim');
    try {
      if (navigator.share) { await navigator.share(url ? { text: t, url } : { text: t }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url ? t + '\n' + url : t); r.textContent = 'Resultado copiado. É só colar na conversa.'; }
    catch (e) { r.textContent = t; }
  }

  /* ---------- janelas ---------- */
  const LIC = { 'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/' };
  function licenca(l) {
    if (LIC[l]) return LIC[l];
    const m = /^CC (BY(?:-SA)?) ([\d.]+)( BR)?$/.exec(l);
    return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/${m[3] ? 'br/' : ''}` : '';
  }
  function monta() {
    const az = COMIDAS.slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    $('creditos').innerHTML = az.map(c => {
      const [t, l, q] = c.foto, u = licenca(l);
      return `<li><strong>${esc(c.nome)}:</strong> <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(t.replace(/ /g, '_'))}" target="_blank" rel="noopener">${esc(t)}</a>, de ${esc(q)}. ${u ? `<a href="${u}" target="_blank" rel="noopener">${esc(l)}</a>` : esc(l)}</li>`;
    }).join('');
    const por = COMIDAS.slice().sort((a, b) => b.s - a.s);
    $('lista').innerHTML = `<ol class="tab">${por.map((c, i) => `<li><span>${i + 1}. <strong>${esc(c.nome)}</strong>, ${esc(c.por)}</span><strong>${nota(c)}</strong>
      <small>Na porção de ${esc(c.qtd)}: sal ${Math.round(c.dia[0])}%, açúcar ${Math.round(c.dia[1])}%, gordura saturada ${Math.round(c.dia[2])}% e calorias ${Math.round(c.dia[3])}% do dia. ${esc(c.fonte)}.</small></li>`).join('')}</ol>`;
  }
  document.querySelectorAll('[data-abre]').forEach(b => b.addEventListener('click', () => { const d = $(b.dataset.abre); d.showModal ? d.showModal() : d.setAttribute('open', ''); }));
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

  $('jogar').addEventListener('click', () => comeca('normal'));
  $('jogar-facil').addEventListener('click', () => comeca('facil'));
  $('jogar-longa').addEventListener('click', () => comeca('completa'));
  function sair() {
    const noMeio = jogo && !$('mesa').hidden && jogo.jogadas > 0;
    if (noMeio && $('d-sair').showModal) $('d-sair').showModal(); else inicio();
  }
  $('ir-inicio').addEventListener('click', sair);
  $('menu').addEventListener('click', sair);
  $('fica').addEventListener('click', () => $('d-sair').close());
  $('sai').addEventListener('click', () => { $('d-sair').close(); inicio(); });
  $('proxima').addEventListener('click', segue);
  $('delacao').addEventListener('click', () => {
    jogo.delacao().forEach(id => { const b = document.querySelector(`.carta[data-id="${id}"]`); b.classList.add('fora'); b.setAttribute('aria-disabled', 'true'); });
    ajudas();
  });
  $('sigilo').addEventListener('click', () => {
    if (jogo.sigilo()) document.querySelectorAll('.carta').forEach(b => { b.querySelector('.miolo').innerHTML = barras(jogo.opcoes.find(o => o.id === b.dataset.id)); });
    ajudas();
  });
  document.addEventListener('keydown', e => {
    if (!jogo || $('mesa').hidden || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = +e.key;
    if (jogo.estado === 'jogando' && n >= 1 && n <= jogo.opcoes.length) toca(jogo.opcoes[n - 1]);
  });

  monta();
  inicio();
  window.CPI = { get jogo() { return jogo; } };
})();
