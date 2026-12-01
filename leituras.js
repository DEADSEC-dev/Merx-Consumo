import { DatabaseSync } from 'node:sqlite';

export function validarLeitura(formulario) {
  const cliente = (formulario.get('cliente') ?? '').trim().replace(/\s+/gu, ' ');
  const mes = formulario.get('mes') ?? '';
  const consumo = (formulario.get('consumo') ?? '').trim().replace(',', '.');

  if (!cliente || cliente.length > 120) {
    throw new Error('Informe um nome de cliente com até 120 caracteres.');
  }
  if (!/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
    throw new Error('Selecione um mês válido.');
  }
  if (!/^\d{1,9}(\.\d{1,3})?$/.test(consumo)) {
    throw new Error('Informe um consumo de zero a 999.999.999,999 kWh, com até três casas decimais.');
  }

  return {
    cliente,
    chaveCliente: cliente.normalize('NFC').toLocaleLowerCase('pt-BR'),
    mes,
    consumoMilesimos: Math.round(Number(consumo) * 1000),
  };
}

export function abrirBanco(caminho) {
  const banco = new DatabaseSync(caminho);
  banco.exec(`
    CREATE TABLE IF NOT EXISTS leituras (
      id INTEGER PRIMARY KEY,
      cliente TEXT NOT NULL,
      chave_cliente TEXT NOT NULL,
      mes TEXT NOT NULL,
      consumo_milesimos INTEGER NOT NULL CHECK (consumo_milesimos >= 0)
    )
  `);

  const inserir = banco.prepare(
    'INSERT INTO leituras (cliente, chave_cliente, mes, consumo_milesimos) VALUES (?, ?, ?, ?)',
  );
  const listar = banco.prepare(
    'SELECT id, cliente, mes, consumo_milesimos FROM leituras ORDER BY mes DESC, id DESC',
  );
  const totalizar = banco.prepare(`
    SELECT primeira.cliente, totais.consumo_milesimos
    FROM (
      SELECT MIN(id) AS primeiro_id, SUM(consumo_milesimos) AS consumo_milesimos
      FROM leituras
      GROUP BY chave_cliente
    ) AS totais
    JOIN leituras AS primeira ON primeira.id = totais.primeiro_id
    ORDER BY primeira.cliente COLLATE NOCASE
  `);

  return {
    cadastrar(leitura) {
      inserir.run(leitura.cliente, leitura.chaveCliente, leitura.mes, leitura.consumoMilesimos);
    },
    listar: () => listar.all(),
    totalizar: () => totalizar.all(),
  };
}
