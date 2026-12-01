# Merx | Consumo de energia

Case que registra leituras mensais de clientes, exibe o histórico e soma o consumo em kWh por cliente.

## Como rodar

1. Instale o Node.js 24 ou superior.
2. Abra o terminal na pasta que contém o `package.json`.
3. Execute `npm start` e abra [http://127.0.0.1:3000](http://127.0.0.1:3000).

O projeto usa os módulos nativos do Node.js. O SQLite cria o arquivo `data/leituras.db` no primeiro uso. Cada envio válido adiciona uma leitura, inclusive quando já existe uma para o mesmo mês. Os totais agrupam os nomes ignorando maiúsculas, minúsculas e espaços extras. Use nomes distintos para clientes diferentes.

## Como o fluxo funciona

- `server.js` recebe o formulário e registra no terminal o método HTTP, a rota e o status. Após salvar, redireciona para evitar um envio duplicado ao atualizar a página.
- `leituras.js` valida os valores, grava no SQLite e calcula os totais com `SUM` e `GROUP BY`. O banco armazena o consumo em milésimos de kWh para somar valores decimais como inteiros.
- `pagina.js` monta o HTML do histórico e dos totais. `public/estilos.css` adapta a página a telas menores.

Use `git log --reverse --stat` para ver o que foi criado em cada etapa e `git log --reverse -p` para percorrer todas as alterações. Pressione `q` para sair da visualização.
