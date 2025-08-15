# Jogo Educativo

Jogo interativo para associar descrições aos seus respectivos alvos, com:

- Sons
- Temporizador
- Animações leves
- Acessibilidade
- Modo Alto Contraste

## Como rodar

Abra a pasta do jogo no seu VSCode e use a extensão "Live Server" para iniciar o servidor, acessando:

```
http://localhost:5500/index.html
```

## Estrutura

```
raiz/
├── index.html
├── style.css
├── script.js
├── jogo.json
└── README.md
```

## Acessibilidade (teclado)

- `Tab` navega entre descrições (cartas) e alvos.
- `Enter` em uma **descrição** seleciona/deseleciona.
- `Enter` em um **alvo** tenta soltar a descrição selecionada.
- `Esc` cancela a seleção atual.
- Botão de **Alto contraste** alterna o tema

## Escalabilidade / Automação

O jogo inicia lendo o arquivo: `jogo.json`.
Para criar novos jogos:

1. Mantenha o mesmo formato de JSON, mude `titulo` e a lista `etapas`.
2. Se quiser múltiplos capítulos, gere diferentes JSONs e troque o arquivo referenciado no `fetch`.
3. Em um cenário com CMS, basta a página receber a URL do JSON por querystring (ex.: `index.html?data=capitulo4.json`) e fazer o `fetch` dessa URL. O resto do código permanece idêntico.

## Tecnologias

- HTML5
- CSS3
- JavaScript (ES6+)
- WebAudio API
