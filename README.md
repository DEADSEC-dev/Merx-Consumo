# Merx | Consumo de energia

Página web para registrar o consumo mensal de energia dos clientes da Merx.

- Cadastra leituras (cliente, mês e consumo em kWh)
- Lista as leituras cadastradas
- Mostra o consumo total de cada cliente

## Como rodar

Requisito: [Node.js](https://nodejs.org) 24 ou superior. Não há dependências para instalar.

```bash
npm start
```

Depois, abra http://127.0.0.1:3000 no navegador.

O banco SQLite (`data/leituras.db`) é criado automaticamente no primeiro uso.

## Tecnologias

Node.js (módulos nativos `node:http` e `node:sqlite`), HTML e CSS.

## Arquivos

- `server.js`: servidor HTTP e rotas
- `leituras.js`: validação, gravação e totais no SQLite
- `pagina.js`: monta o HTML da página
- `public/estilos.css`: estilos

## Observações

- O consumo é guardado em milésimos de kWh (inteiros), para somar decimais sem erro de arredondamento.
- Os totais agrupam nomes iguais, ignorando maiúsculas e espaços extras.
- Uma nova leitura para o mesmo cliente e mês é somada às anteriores.
