# CPI da Comilança

Jogo de navegador: em cada rodada, descubra qual comida do cardápio faz mais mal. A que você acerta vira a principal suspeita e volta à mesa contra quatro novas convocadas. Marque a pior do cardápio do dia para encerrar o caso. Oito fatias de erro e tudo acaba em pizza.

São 154 comidas conhecidas no Brasil, cada uma com foto, um depoimento em defesa própria e os números que a condenam ou absolvem. Funciona no PC e no celular, sem instalar nada e sem enviar dados: o placar fica guardado só no aparelho de quem joga.

É um jogo de humor. Não há partido, parlamentar nem marca nas cartas, e não é orientação de saúde.

## Como jogar

- Em cada rodada, marque a comida que faz mais mal. Contam o que ela tem em peso igual e o tamanho da porção.
- O começo é fácil, com contrastes que todo mundo vê. A disputa aperta no fim.
- Quem erra lê uma frase que compara a comida marcada com a certa.
- Cada erro põe uma fatia na mesa. Insistir na suspeita antiga, quando já há outra pior, custa duas.
- A cada quatro acertos seguidos, o garçom recolhe uma fatia.
- Há duas ajudas por partida: a **delação premiada** tira duas inocentes, e a **quebra de sigilo** mostra sal, açúcar, gordura e calorias.
- No PC, as teclas 1 a 5 também marcam as cartas.

O **modo fácil** mostra só a comida, sem peso, porção nem etiqueta de refeição. A nota é a mesma, mas só se enfrentam comidas com diferença grande, em que a certa é pior no mesmo peso, na porção e no prato inteiro, e já tem fama de pior. Essa fama (campo `fama`, de 0 a 4) é o senso comum anotado por nós e não entra em nenhuma nota.

A **sessão normal** sorteia um cardápio e uma culpada entre 12 possíveis: as piores do jogo, menos o wafer e a carne-seca, que pesam muito mais numa conta que na outra e não deixam montar uma escada de suspeitas até eles. A **sessão extraordinária** é mais longa, e a culpada é uma das duas piores do jogo.

## O que é "fazer mal" aqui

É gastar muito do limite do dia e devolver pouco. Cada comida passa pela mesma conta duas vezes:

```
conta = (2 × calorias + açúcar adicionado + gordura saturada + sódio) / 5
        − metade da média de (proteína, fibra, cálcio, ferro, vitamina A, vitamina C, planta)

1. no mesmo peso: 100 g de cada comida (bebida: 200 ml)
2. na porção do dia a dia: uma coxinha, uma fatia, uma lata (refeição vale metade: um almoço pode gastar mais do dia que um lanche)

estrago = média das duas, numa escala em que a pior comida do jogo tem 100
```

Tudo entra em porcentagem do valor diário da IN 75/2020 da Anvisa, o mesmo dos rótulos, e nada conta mais que 100%: 2.000 kcal, 50 g de açúcar adicionado, 20 g de gordura saturada, 2.000 mg de sódio, 50 g de proteína, 25 g de fibra, 1.000 mg de cálcio, 14 mg de ferro, 800 µg de vitamina A e 100 mg de vitamina C. "Planta" vale 100% para fruta, verdura, milho e castanha, e zero para o resto. Quem devolve mais do que gasta aparece com zero.

Por que assim:

- **Duas contas.** Só pelo peso, uma castanha pareceria pior que um refrigerante. Só pela porção, um prato de almoço pareceria pior que uma coxinha.
- **Bebida em dobro no peso.** Na mesma IN 75, os limites de "alto em" para líquidos são metade dos limites para sólidos.
- **Refeição vale metade.** O Programa de Alimentação do Trabalhador reserva 30% a 40% do dia para o almoço e o jantar, e 15% a 20% para o lanche.
- **Calorias em dobro.** É por elas que a fritura aparece na conta.

A ideia de descontar o que alimenta vem do índice Nutrient Rich Foods. Os pesos são uma escolha deste jogo, não um índice oficial.

**Regra de cada rodada:** a comida certa é pior que todas as outras da mesa **nas duas contas**, e tem pelo menos 3,5 pontos a mais. Se uma perde no peso e a outra na porção, elas não se enfrentam. Na primeira rodada, a distância mínima é de 25 pontos.

Limites da conta:

- não mede álcool (por isso não há bebida alcoólica), grau de processamento, aditivos nem frequência de consumo;
- receita de casa varia, tabela é média, e entre duas marcas o rótulo também muda;
- em refrigerante, mel, rapadura, suco, caldo de cana, gelatina e quindim, todo o carboidrato conta como açúcar livre;
- no açaí com xarope, na paçoca e no pé de moleque, o açúcar adicionado é estimado pela diferença para a versão sem açúcar (a polpa pura e o amendoim);
- no pudim, o açúcar adicionado é estimado em 79% do carboidrato, a proporção que o IBGE dá ao leite condensado;
- no pavê, o açúcar adicionado é estimado em 68% do carboidrato, a proporção que o IBGE dá ao pavê dele;
- a mousse de maracujá não está nas tabelas: calorias, proteína, gordura saturada, sódio e açúcar são a média de dois rótulos, e o resto vem da mousse de uva da TBCA;
- a vitamina A do dendê no acarajé frito não está medida em nenhuma das três tabelas e entra como zero.

## Fontes dos números

- **TACO**, Tabela Brasileira de Composição de Alimentos, 4ª edição revisada e ampliada. NEPA/Unicamp, 2011.
- **IBGE**, Pesquisa de Orçamentos Familiares 2008-2009: Tabelas de Composição Nutricional dos Alimentos Consumidos no Brasil, e Tabela de Medidas Referidas para os Alimentos Consumidos no Brasil. Rio de Janeiro, 2011.
- **TBCA**, Tabela Brasileira de Composição de Alimentos. USP/FoRC. Usada em 33 comidas: almôndega, bisteca de porco, bolo de cenoura com chocolate, bolo de fubá, cachorro-quente, canja de galinha, canjica doce, cappuccino, carne moída refogada, churros, croissant, empada de frango, enroladinho de salsicha, escondidinho de carne, esfirra de carne, gelatina, jiló, lasanha à bolonhesa, macarrão à bolonhesa, misto-quente, moqueca baiana, mousse de maracujá, pão de queijo, pavê, pipoca salgada, pudim de leite, purê de batata, quiabo, sonho, suco de uva de caixinha, torta de limão, vitamina de banana e yakisoba. No cachorro-quente, no croissant e no misto-quente, o açúcar adicionado é o do IBGE, porque a TBCA não informa. Ela também dá a gordura saturada da cocada e a vitamina A ou a fibra que a TACO não mediu em outras comidas.
- **Rótulos**, lidos em 29/12/2026 no Open Food Facts e em loja on-line, para comida de pacote em que a tabela estava longe do que se vende hoje: macarrão instantâneo (Nissin Lámen), refrigerante (Coca-Cola), energético (Red Bull), panetone (Bauducco), biscoito recheado (Passatempo, Trakinas e Bono), wafer (Bauducco), bolo de chocolate (Bauducco, Pullman e Panco), sorvete (Kibon e Nestlé), cream cracker (Vitarella e Marilan), mousse (Matrika Comidas e Sabor e Delícias), o açúcar da goiabada (Predilecta e Pinduca), a gordura saturada do doce de leite (Aviação e Italac), o sódio do queijo minas (Qualitá, Quatá e Polenghi) e a fibra do quibe (Sadia e Dozza). Com mais de um rótulo, vale a média. As marcas estão aqui só para a conta poder ser refeita.
- **Pequi**: a proporção de gordura saturada é a do óleo da polpa em Quadros e outros, *Brazilian Journal of Biology*, 2025. https://doi.org/10.1590/1519-6984.299903
- **Porções**: Tabela de Medidas Referidas do IBGE; rótulos (o pacote de macarrão instantâneo, com 85 g, e a bola de sorvete, com 60 g); Medidas Caseiras da Faculdade de Nutrição da UFG (coxinha, quibe grande, pão de queijo grande e lasanha); Anexo V da IN 75/2020 (panetone). São estimativas deste jogo o pastel de feira (100 g), as porções de batata frita e de mandioca frita (100 g cada), o pacotinho de batata chips (40 g), a esfirra e o sonho (80 g cada), o prato de yakisoba (250 g), a porção de escondidinho (200 g), o filé de salmão (120 g), a bisteca (100 g), a caixinha de suco (200 ml), a xícara de cappuccino (200 ml) e o algodão-doce (20 g).
- **Refeição e lanche**: Programa de Alimentação do Trabalhador, Portaria Interministerial 5/1999, com as mudanças posteriores.
- **Índice**: Fulgoni VL, Keast DR, Drewnowski A. *Development and validation of the nutrient-rich foods index.* The Journal of Nutrition, 2009. https://doi.org/10.3945/jn.108.101360

O campo `fonte` de cada comida, em `dados.js`, diz o código usado em cada tabela.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `index.html`, `estilo.css`, `jogo.js` | a página, o visual e a tela |
| `motor.js` | as regras e o sorteio das rodadas |
| `explica.js` | a frase que compara a comida marcada com a certa |
| `dados.js` | as comidas, os números, os depoimentos e os créditos das fotos |
| `imagens/` | as fotos, já recortadas |
| `CREDITOS.md` | autor, licença e endereço de cada foto |
| `testes/simula.js` | joga milhares de partidas para conferir as regras: `node testes/simula.js` |

Para rodar no seu computador, abra `index.html` no navegador.

## Licenças

- Código e textos do jogo: MIT, em `LICENSE`.
- Fotos: cada uma segue a sua licença, em `CREDITOS.md`. As que são CC BY-SA continuam CC BY-SA depois de recortadas.
- Letra Lilita One: SIL Open Font License 1.1, em `fonte/LICENCA-OFL.txt`.
- Números: pertencem às tabelas citadas acima. Quem reutilizar deve citar a fonte.
