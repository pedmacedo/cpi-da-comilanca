/* Uma frase que compara a comida marcada com a certa, só com os números que pesaram na nota. */
(function (raiz) {
  'use strict';
  // na ordem dos vetores: sal, açúcar, gordura saturada, calorias (que contam em dobro)
  const PESO = [1, 1, 1, 2];
  const DE = ['do sal', 'do açúcar', 'da gordura saturada', 'das calorias'];
  const O = ['o sal', 'o açúcar', 'a gordura saturada', 'as calorias'];
  const NOME = ['sal', 'açúcar', 'gordura saturada', 'calorias'];

  const baixa = c => (c.art === 'o' ? 'o ' : 'a ') + c.nome[0].toLowerCase() + c.nome.slice(1);
  const alta = c => { const t = baixa(c); return t[0].toUpperCase() + t.slice(1); };

  // quantas vezes mais: [começo, usa "do sal" ou "o sal"]
  function vezes(r) {
    if (r < 1.35) return ['mais', NOME];
    if (r < 1.75) return ['uma vez e meia', O];
    if (r < 1.95) return ['quase o dobro', DE];
    if (r < 2.3) return ['o dobro', DE];
    if (r < 2.75) return ['mais que o dobro', DE];
    if (r < 2.95) return ['quase o triplo', DE];
    if (r < 3.45) return ['o triplo', DE];
    if (r > 15) return ['muito mais', NOME];
    return [Math.round(r) + ' vezes', O];
  }
  function compara(c, e, v) {
    const p = v.map(i => vezes(c.cem[i] / Math.max(e.cem[i], 0.01)));
    const frase = p.map((x, k) => (k && x[0] === p[0][0] ? '' : x[0] + ' ') + x[1][v[k]]);
    return [frase.join(' e '), p[p.length - 1][1] === NOME ? ' que ' : ' d'];
  }

  const BOM = ['da proteína', 'da fibra', 'do cálcio', 'do ferro', 'da vitamina A', 'da vitamina C'];
  const junta = v => v.join(' e ');
  const maiuscula = t => t[0].toUpperCase() + t.slice(1);
  const curto = c => (c.art === 'o' ? 'o ' : 'a ') + (c.curto || c.nome[0].toLowerCase() + c.nome.slice(1));

  // c é a certa, e é a que a pessoa marcou. dia = % do limite do dia na porção; cem = % do limite em 100 g
  function explica(c, e) {
    const C = curto(c), E = curto(e);
    const ganho = i => PESO[i] * (c.conta[i] - e.conta[i]) / 5;
    const ordem = [0, 1, 2, 3].filter(i => ganho(i) > 0.3).sort((x, y) => ganho(y) - ganho(x));
    const claro = lado => i => c[lado][i] >= 5 && c[lado][i] >= e[lado][i] * 1.25 && c[lado][i] - e[lado][i] >= 4;
    const alimento = (e.conta[4] - c.conta[4]) / 2;

    // prefere a porção, que é o que se come; contra um prato de almoço, ou se a porção
    // não mostra a diferença, compara o mesmo peso
    const lado = e.almoco && !c.almoco && ordem.slice(0, 2).some(claro('cem')) ? 'cem' : ordem.slice(0, 2).some(claro('dia')) ? 'dia' : ordem.some(claro('cem')) ? 'cem' : ordem.some(claro('dia')) ? 'dia' : '';
    const v = lado ? ordem.filter(claro(lado)).filter((i, k, t) => k === 0 || ganho(i) >= 0.35 * ganho(t[0])).slice(0, 2) : [];
    const mostra = v.reduce((t, i) => t + ganho(i), 0);

    if (!v.length || (alimento > 2 * mostra && mostra < 4)) return defende(c, e, C, E);

    // onde a marcada é mesmo pior, a frase reconhece
    const razao = [0, 1, 2, 3].filter(i => !v.includes(i) && e.dia[i] - c.dia[i] >= 10 && e.dia[i] >= c.dia[i] * 1.3)
      .sort((x, y) => (e.dia[y] - c.dia[y]) - (e.dia[x] - c.dia[x]))[0];
    // refeição que gasta mais no prato inteiro: a frase lembra o desconto
    const desconto = e.almoco && !c.almoco && lado === 'cem' && razao !== undefined;
    const antes = desconto ? `no prato, ${E} tem mais ${NOME[razao]}, mas refeição vale metade. ` : razao === undefined ? '' : `${E} até tem mais ${NOME[razao]}, mas` + (lado === 'cem' ? ', ' : ' ');
    let t;
    if (lado === 'dia') {
      const dela = v.map(i => Math.round(e.dia[i]));
      t = `${C} gasta ${junta(v.map(i => Math.round(c.dia[i]) + '% ' + DE[i]))} do dia`;
      t += dela.every(n => n === 0) ? ', contra quase nada' + (antes ? '' : ` d${E}`)
        : `, contra ${junta(dela.map(n => n + '%'))}` + (antes ? '' : ` d${E}`);
    } else {
      const [texto, liga] = compara(c, e, v);
      t = `${desconto ? 'No' : 'no'} mesmo peso, ${C} tem ${texto}` + (antes ? '' : liga + E);
    }
    // e, se a refeição inteira gasta mais em tudo, o desconto também aparece
    const inteira = !desconto && e.almoco && !c.almoco && [0, 1, 2, 3].every(i => c.dia[i] <= e.dia[i] + 0.5);
    return maiuscula(antes + t) + '.' + (inteira ? ' Na porção, refeição vale metade.' : '');
  }

  // quando os gastos empatam, quem decide é o que cada uma devolve
  function defende(c, e, C, E) {
    const b = [0, 1, 2, 3, 4, 5].filter(i => Math.min(100, e.bom[i]) - Math.min(100, c.bom[i]) >= 8)
      .sort((x, y) => (Math.min(100, e.bom[y]) - Math.min(100, c.bom[y])) - (Math.min(100, e.bom[x]) - Math.min(100, c.bom[x]))).slice(0, 2);
    if (b.length) return maiuscula(`a diferença está no que alimenta: ${E} traz ${junta(b.map(i => (e.bom[i] > 100 ? 'mais de 100' : e.bom[i]) + '% ' + BOM[i]))} do dia, contra ${junta(b.map(i => c.bom[i] + '%'))} d${C}.`);
    if (e.planta && !c.planta) return maiuscula(`${C} gasta mais do que devolve, e ${E} ganha ponto por ser fruta, verdura ou castanha.`);
    return maiuscula(`${C} gasta um pouco mais de tudo e alimenta menos que ${E}.`);
  }

  // modo fácil: só o que a certa tem a mais, sem peso nem porção
  function explicaFacil(c, e) {
    const C = curto(c), E = curto(e);
    const vez = i => Math.min(c.dia[i] / Math.max(e.dia[i], 0.01), c.conta[i] / Math.max(e.conta[i], 0.01));
    const ganho = i => PESO[i] * (c.conta[i] - e.conta[i]);
    const acha = serve => [0, 1, 2, 3].filter(serve).sort((x, y) => ganho(y) - ganho(x)).slice(0, 2);
    let v = acha(i => vez(i) >= 1.25 && c.dia[i] - e.dia[i] >= 3);
    if (!v.length) v = acha(i => c.conta[i] >= e.conta[i] * 1.1 && ganho(i) >= 2 && c.dia[i] >= e.dia[i] - 1).slice(0, 1);
    if (!v.length && e.conta[4] >= c.conta[4] * 1.3) return maiuscula(`${C} alimenta menos que ${E}.`);
    if (!v.length) return maiuscula(`no conjunto, ${C} faz mais estrago que ${E}.`);
    return maiuscula(`${C} tem ${v.every(i => vez(i) >= 3) ? 'muito mais' : 'mais'} ${junta(v.map(i => NOME[i]))} que ${E}.`);
  }

  const api = { explica, explicaFacil, baixa, alta };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Explica = api;
})(typeof window !== 'undefined' ? window : globalThis);
