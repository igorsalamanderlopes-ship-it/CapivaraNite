# CapivaraNite

Guerra de água online entre capivaras, vista de cima, para celular e computador. A última capivara (ou time) seca vence. Jogo, mapas, personagens, sons e desenhos são originais.

## Publicar no GitHub Pages
1. Crie um repositório público novo e envie todos os arquivos desta pasta para a raiz. Não há subpastas.
2. Em Settings > Pages, escolha a branch `main` e a pasta raiz.

## Como funciona
- Até 12 pessoas por sala; bots completam até 20 capivaras, nos níveis Fácil, Médio, Difícil ou Misturado.
- Modos sozinho, dupla e trio. Mapas Lagoa, Praia, Cidade ou Sorteio.
- O aparelho de quem cria a sala conduz a partida: ele precisa ficar com o jogo aberto na tela.
- Quem está atrás de casa, muro ou esquina, ou escondido em moita, não é enviado para o aparelho dos adversários.

## Controles
| Ação | Computador | Celular |
|---|---|---|
| Andar | WASD ou setas | Direcional à esquerda |
| Mirar e molhar | Mouse e clique | Molhar (arraste para mirar) |
| Rolar | Espaço ou botão direito | Rolar |
| Abaixar | Shift ou C | Abaixar |
| Abrir baú ou trocar | E | Abrir |
| Trocar brinquedo | 1 a 6 ou roda do mouse | Toque no espaço |
| Toalha | Q e segure o clique | Toque na toalha e segure Molhar |
| Chat do time | Enter | Balão |

## Arquivos
`jogo.js` regras e bots, `mapa.js` mapas, `arte.js` desenhos, `cena.js` partida na tela, `rede.js` sala online, `app.js` telas e controles, `config.js` servidores. Bibliotecas: MQTT.js e qrcode-generator (MIT). Fonte: Grandstander (SIL OFL).
