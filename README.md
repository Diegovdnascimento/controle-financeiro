# Controle Financeiro

Aplicação web simples para organizar receitas, despesas e investimentos. O projeto usa apenas HTML, CSS e JavaScript, com dados salvos no `localStorage` do navegador.

## Funcionalidades

- Cadastro de receitas, despesas e investimentos
- Resumo de saldo, receitas, despesas, aportes e patrimônio
- Filtro por mês
- Gráfico de distribuição financeira com Chart.js
- Modo claro e modo escuro
- Layout responsivo para desktop e celular

## Como executar

Abra o arquivo `index.html` no navegador.

Como o projeto é estático, não é necessário instalar dependências ou rodar servidor local. Para o gráfico funcionar, o navegador precisa conseguir carregar o Chart.js via CDN.

## Estrutura

```text
controle-financeiro/
├── index.html
├── style.css
├── script.js
├── README.md
└── .gitignore
```

## Tecnologias

- HTML5
- CSS3
- JavaScript
- Chart.js

## Observação

Os dados ficam salvos somente no navegador em que o app foi usado. Limpar os dados do site ou trocar de navegador remove o histórico salvo localmente.
