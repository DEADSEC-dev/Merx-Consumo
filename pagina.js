const formatoConsumo = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
const formatoMes = new Intl.DateTimeFormat('pt-BR', {
  month: 'long', year: 'numeric', timeZone: 'UTC',
});
const caracteresHtml = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapar = (texto = '') => texto.replace(/[&<>"']/g, caractere => caracteresHtml[caractere]);
const kwh = milesimos => formatoConsumo.format(milesimos / 1000) + ' kWh';
const mesLegivel = mes => formatoMes.format(new Date(mes + '-01T00:00:00Z'));

export function pagina({ leituras, totais, erro, salvo, campos }) {
  const linhas = leituras.map(leitura => `
    <tr><td>${escapar(leitura.cliente)}</td><td>${mesLegivel(leitura.mes)}</td>
    <td>${kwh(leitura.consumo_milesimos)}</td></tr>`).join('');
  const clientes = totais.map(total => `
    <li><span>${escapar(total.cliente)}</span><strong>${kwh(total.consumo_milesimos)}</strong></li>`).join('');

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Consumo de energia | Merx</title>
  <link rel="stylesheet" href="/estilos.css">
</head>
<body>
  <header><div class="limite marca">Merx<span>.</span></div></header>
  <main class="limite">
    <h1>Consumo de energia</h1>
    <p class="introducao">Registre as leituras mensais e acompanhe o consumo dos clientes.</p>
    <section class="painel" aria-labelledby="titulo-form">
      <h2 id="titulo-form">Nova leitura</h2>
      ${erro ? `<p class="erro" role="alert">${escapar(erro)}</p>` : ''}
      ${salvo ? '<p class="sucesso" role="status">Leitura cadastrada com sucesso.</p>' : ''}
      <form method="post" action="/leituras">
        <label>Nome do cliente
          <input name="cliente" required maxlength="120" placeholder="Ex. Hotel Boa Vista"
                 value="${escapar(campos?.get('cliente') ?? '')}">
        </label>
        <label>Mês de referência
          <input name="mes" type="month" required value="${escapar(campos?.get('mes') ?? '')}">
        </label>
        <label>Consumo (kWh)
          <input name="consumo" inputmode="decimal" required maxlength="13" placeholder="Ex. 150,5"
                 value="${escapar(campos?.get('consumo') ?? '')}">
        </label>
        <button type="submit">Cadastrar leitura</button>
      </form>
    </section>
    <div class="resultados">
      <section class="painel" aria-labelledby="titulo-historico">
        <h2 id="titulo-historico">Histórico de leituras</h2>
        ${linhas ? `<div class="tabela"><table aria-labelledby="titulo-historico">
          <thead><tr><th scope="col">Cliente</th><th scope="col">Mês</th><th scope="col">Consumo</th></tr></thead>
          <tbody>${linhas}</tbody>
        </table></div>` : '<p class="vazio">Nenhuma leitura cadastrada.</p>'}
      </section>
      <section class="painel" aria-labelledby="titulo-totais">
        <h2 id="titulo-totais">Total por cliente</h2>
        ${clientes ? `<ul class="totais">${clientes}</ul>` : '<p class="vazio">Os totais aparecem após o primeiro cadastro.</p>'}
      </section>
    </div>
  </main>
</body>
</html>`;
}
