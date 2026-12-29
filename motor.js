/* Regras da CPI da Comilança. Sem tela aqui: só sorteio, contas e placar. */
(function (raiz) {
  'use strict';

  const REGRAS = {
    fatias: 8,          // pizza inteira
    erro: 1,            // fatias por erro
    insistir: 2,        // fatias quando o erro é marcar de novo a suspeita antiga
    garcom: 4,          // acertos seguidos para o garçom recolher uma fatia
    margem: 3.5,        // distância mínima, na nota, entre a pior e as outras no fim da partida
    folga: 25           // a mesma distância na primeira rodada: contraste que todo mundo vê
  };

  // troca: distância entre a suspeita nova e a antiga no começo (no fim, vale a margem)
  const MODOS = {
    normal: { nome: 'Sessão normal', topo: 12, inicio: [24, 52], minimo: 13, varia: 4, trocas: [5, 5], troca: 3.5, espera: 4 },
    facil: { nome: 'Modo fácil', topo: 7, inicio: [21, 52], minimo: 13, varia: 3, trocas: [5, 5], margem: 13.5, folga: 20, margemTroca: 4.5, troca: 4.5, espera: 4, fama: 3 },
    completa: { nome: 'Sessão extraordinária', topo: 2, inicio: [24, 45], minimo: 20, varia: 4, trocas: [6, 7], troca: 5, espera: 4, volta: 6 }
  };

  // Uma comida só é "a pior" se perder nas duas contas: no mesmo peso (p) e na
  // porção (q). E a nota final (s) tem de ficar longe o bastante.
  const pior = (a, b, distancia) => a.s - b.s >= distancia && a.p > b.p && a.q > b.q;
  // No modo fácil, a certa também perde no prato inteiro (i), não gasta menos que
  // a outra em tudo e tem fama de pior: basta olhar a comida. A nota é a mesma.
  const gastaMenos = (a, b) => a.dia.every((v, k) => v <= b.dia[k] + 0.5) && a.dia.some((v, k) => v < b.dia[k] - 3);
  const piorFacil = (a, b, distancia) => pior(a, b, distancia) && a.i > b.i && a.fama >= b.fama && !gastaMenos(a, b);
  const inocenteFacil = (a, b, distancia) => piorFacil(a, b, distancia) && a.fama > b.fama;
  const juiz = modo => (modo === MODOS.facil ? piorFacil : pior);             // suspeita contra suspeita
  const juizInocente = modo => (modo === MODOS.facil ? inocenteFacil : pior);  // suspeita contra as convocadas
  const margemDe = modo => modo.margem || REGRAS.margem;
  const margemTroca = modo => modo.margemTroca || REGRAS.margem;
  // t vai de 0 (primeira rodada) a 1 (última): a disputa só aperta no fim
  const exige = (t, modo) => margemDe(modo) + ((modo.folga || REGRAS.folga) - margemDe(modo)) * (1 - Math.pow(t, 2));
  const exigeTroca = (t, modo) => margemTroca(modo) + (modo.troca - margemTroca(modo)) * (1 - t);

  // Sorteio com semente, para poder repetir uma partida nos testes
  function sorteador(semente) {
    let a = semente >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const um = (rng, v) => v[Math.floor(rng() * v.length)];
  function embaralha(rng, v) {
    v = v.slice();
    for (let i = v.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [v[i], v[j]] = [v[j], v[i]];
    }
    return v;
  }

  // Escolhe a fila de suspeitas, cada uma pior que a anterior nas duas contas.
  // Primeiro marca, de trás para a frente, quem consegue chegar à culpada; depois
  // sorteia só entre essas, da primeira suspeita em diante.
  function caminho(rng, ordem, culpada, modo, quedas, n, exigente, abriram) {
    const ultima = quedas.length - 1, pior = juiz(modo);
    const d = quedas.map(r => exigeTroca(r / (n - 1), modo));
    const chega = [];
    chega[ultima] = [culpada];
    for (let i = ultima - 1; i >= 0; i--) {
      chega[i] = ordem.filter(c => c.s >= modo.inicio[0] && chega[i + 1].some(x => pior(x, c, d[i + 1])));
    }
    // a primeira precisa pesar nas duas contas, para ninguém começar na dúvida
    const comeco = chega[0].filter(c => Math.min(c.p, c.q) >= modo.inicio[0] && c.s <= modo.inicio[1] && c.fama >= (modo.fama || 0));
    if (!comeco.length) return null;
    // e, sempre que der, já ser vilã conhecida
    const vilas = comeco.filter(c => Math.min(c.p, c.q) >= modo.inicio[0] + 3 && !abriram.includes(c.id));
    if (!vilas.length && exigente) return null;
    const v = [um(rng, vilas.length ? vilas : comeco)];
    for (let i = 1; i <= ultima; i++) {
      const alvo = v[i - 1].s + (culpada.s - v[i - 1].s) / (ultima - i + 1);  // degraus parecidos até o topo
      const op = chega[i].filter(c => pior(c, v[i - 1], d[i]))
        .sort((x, y) => Math.abs(x.s - alvo) - Math.abs(y.s - alvo)).slice(0, 10);
      v.push(um(rng, op));
    }
    return v;
  }

  // Quem pode ser a culpada: as piores do jogo, desde que haja degraus até elas.
  // Uma comida muito pior numa conta só (a carne-seca, pelo sal) fica fora daqui,
  // porque não daria para montar a escada de suspeitas até ela.
  function culpaveis(comidas, modo) {
    const ordem = comidas.slice().sort((a, b) => b.s - a.s), pior = juiz(modo);
    const serve = c => {
      let degrau = [c];
      for (let i = 1; i < modo.trocas[0]; i++) {
        degrau = ordem.filter(y => y.s >= modo.inicio[0] && degrau.some(x => pior(x, y, margemTroca(modo))));
      }
      return degrau.some(y => Math.min(y.p, y.q) >= modo.inicio[0] && y.s <= modo.inicio[1] && y.fama >= (modo.fama || 0));
    };
    return ordem.filter(serve).slice(0, modo.topo);
  }

  // Em que rodadas a suspeita cai: a primeira, a última e outras no meio, sem
  // deixar a mesma comida sentada por tempo demais
  function trocasDaPartida(rng, n, trocas, espera) {
    const passos = Array(trocas - 1).fill(1);
    for (let falta = n - trocas; falta > 0; falta--) {
      const cabe = passos.map((p, i) => i).filter(i => passos[i] < (i === passos.length - 1 ? 3 : espera));
      passos[um(rng, cabe)]++;
    }
    const v = [0];
    passos.forEach(p => v.push(v[v.length - 1] + p));
    return v;
  }

  // Monta a partida inteira. Como a comida certa sempre fica para a rodada
  // seguinte, a ordem não depende dos erros de quem joga.
  function planeja(comidas, opc) {
    opc = opc || {};
    const rng = opc.rng || Math.random;
    const modo = MODOS[opc.modo || 'normal'], pior = juizInocente(modo);
    const ordem = comidas.slice().sort((a, b) => b.s - a.s);
    const evitar = opc.evitar || [];
    let topo = culpaveis(comidas, modo);
    const novas = topo.filter(c => !evitar.includes(c.id));
    if (novas.length) topo = novas;

    let culpada = null;
    for (let tent = 0; tent < 2400; tent++) {
      if (tent % 40 === 0) culpada = um(rng, topo);
      const n = modo.minimo + Math.floor(rng() * modo.varia);
      const trocas = modo.trocas[0] + Math.floor(rng() * (modo.trocas[1] - modo.trocas[0] + 1));
      const quedas = trocasDaPartida(rng, n, trocas, modo.espera);
      const fila = caminho(rng, ordem, culpada, modo, quedas, n, tent % 40 < 30, opc.abriram || []);
      if (!fila) continue;

      const usadas = new Set(fila.map(c => c.id)), vista = {};
      const rodadas = [];
      let k = -1, falhou = false;
      for (let r = 0; r < n && !falhou; r++) {
        const cai = quedas.includes(r);
        const antes = k >= 0 ? fila[k] : null;
        if (cai) k++;
        const certa = fila[k], t = r / (n - 1), d = exige(t, modo);
        const quantas = 4 - (cai ? 1 : 0);
        const livres = ordem.filter(c => !usadas.has(c.id) && pior(certa, c, d));
        // na sessão longa, quem já foi liberada há muito tempo pode ser chamada de novo
        const voltam = modo.volta ? ordem.filter(c => r - vista[c.id] >= modo.volta && pior(certa, c, d)) : [];
        const escolhidas = [];
        const pega = lista => {
          lista = lista.filter(c => !escolhidas.includes(c));
          if (!lista.length) return false;
          escolhidas.push(um(rng, lista));
          return true;
        };
        const obvia = r > 0 && rng() < 0.22;        // de vez em quando, uma inocente óbvia
        for (let q = 0; q < quantas; q++) {
          const ok = (obvia && q === 0 && pega(livres.filter(c => c.s < 8)))
            || pega(livres.filter(c => c.s >= certa.s - d - 22 + 8 * t)) || pega(livres.slice(0, 10)) || pega(voltam);
          if (!ok) falhou = true;
        }
        if (falhou) break;
        escolhidas.forEach(c => { usadas.add(c.id); vista[c.id] = r; });
        const convocadas = embaralha(rng, cai ? escolhidas.concat(certa) : escolhidas);
        rodadas.push({ suspeita: antes, convocadas, certa, mudou: cai });
      }
      if (falhou) continue;
      const cardapio = ordem.filter(c => usadas.has(c.id));
      const reserva = embaralha(rng, ordem.filter(c => !usadas.has(c.id) && pior(culpada, c, margemDe(modo))));
      return { modo: opc.modo || 'normal', culpada, rodadas, cardapio, reserva, tentativas: tent + 1 };
    }
    throw new Error('não consegui montar a partida');
  }

  class Partida {
    constructor(comidas, opc) {
      this.opc = opc || {};
      this.rng = this.opc.rng || Math.random;
      this.plano = planeja(comidas, this.opc);
      this.r = 0;
      this.fatias = 0;
      this.seguidos = 0;
      this.maiorSequencia = 0;
      this.acertos = 0;
      this.erros = 0;
      this.jogadas = 0;
      this.ajudas = { delacao: 1, sigilo: 1 };
      this.fora = [];
      this.aberto = false;
      this.estado = 'jogando';
      this.vistas = [];
      this.rodada = this.plano.rodadas[0];
    }
    get opcoes() {
      return (this.rodada.suspeita ? [this.rodada.suspeita] : []).concat(this.rodada.convocadas);
    }
    get ultima() { return this.r >= this.plano.rodadas.length - 1; }
    // quantas comidas do cardápio ainda são piores que a suspeita atual
    get soltas() {
      const s = this.rodada.suspeita;
      return s ? this.plano.cardapio.filter(c => c.s > s.s).length : this.plano.cardapio.length;
    }
    delacao() {
      if (!this.ajudas.delacao || this.estado !== 'jogando') return [];
      this.ajudas.delacao--;
      const inocentes = this.opcoes.filter(c => c !== this.rodada.certa && c !== this.rodada.suspeita);
      this.fora = embaralha(this.rng, inocentes).slice(0, 2).map(c => c.id);
      return this.fora;
    }
    sigilo() {
      if (!this.ajudas.sigilo || this.estado !== 'jogando') return false;
      this.ajudas.sigilo--;
      this.aberto = true;
      return true;
    }
    marca(id) {
      if (this.estado !== 'jogando') return null;
      const ops = this.opcoes, certa = this.rodada.certa;
      const escolha = ops.find(c => c.id === id);
      if (!escolha || this.fora.includes(id)) return null;
      const ordem = ops.slice().sort((a, b) => b.s - a.s);
      const res = { escolha, certa, ordem, acertou: escolha === certa, quase: false, insistiu: false, garcom: false, fatias: 0, mudou: certa !== this.rodada.suspeita };
      this.jogadas++;
      ops.forEach(c => { if (!this.vistas.includes(c)) this.vistas.push(c); });
      if (res.acertou) {
        this.acertos++;
        this.seguidos++;
        this.maiorSequencia = Math.max(this.maiorSequencia, this.seguidos);
        if (this.seguidos % REGRAS.garcom === 0 && this.fatias > 0) { this.fatias--; res.garcom = true; }
      } else {
        this.erros++;
        this.seguidos = 0;
        res.quase = escolha === ordem[1];
        res.insistiu = escolha === this.rodada.suspeita;
        res.fatias = Math.min(res.insistiu ? REGRAS.insistir : REGRAS.erro, REGRAS.fatias - this.fatias);
        this.fatias += res.fatias;
      }
      if (res.acertou && certa === this.plano.culpada) this.estado = 'venceu';
      else if (this.fatias >= REGRAS.fatias) this.estado = 'pizza';
      else this.estado = 'revelado';
      res.estado = this.estado;
      return res;
    }
    proxima() {
      if (this.estado !== 'revelado') return false;
      const certa = this.rodada.certa, modo = MODOS[this.plano.modo], pior = juizInocente(modo);
      this.r++;
      this.fora = [];
      this.aberto = false;
      if (this.r < this.plano.rodadas.length) this.rodada = this.plano.rodadas[this.r];
      else {
        // errou justo na culpada: ela volta à mesa até ser marcada ou a pizza fechar
        const res = this.plano.reserva;
        let quatro = res.splice(0, 4);
        if (quatro.length < 4) {
          quatro = quatro.concat(embaralha(this.rng, this.plano.cardapio.filter(c => pior(certa, c, margemDe(modo)) && !quatro.includes(c))).slice(0, 4 - quatro.length));
        }
        this.rodada = { suspeita: certa, convocadas: quatro, certa, mudou: false };
      }
      this.estado = 'jogando';
      return true;
    }
  }

  const api = { REGRAS, MODOS, pior, juiz, juizInocente, sorteador, embaralha, culpaveis, planeja, Partida };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Motor = api;
})(typeof window !== 'undefined' ? window : globalThis);
