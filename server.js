import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrirBanco, validarLeitura } from './leituras.js';
import { pagina } from './pagina.js';

const caminhoBanco = process.env.MERX_BANCO
  ?? fileURLToPath(new URL('./data/leituras.db', import.meta.url));
mkdirSync(dirname(caminhoBanco), { recursive: true });
const banco = abrirBanco(caminhoBanco);
const css = readFileSync(new URL('./public/estilos.css', import.meta.url));
const porta = Number(process.env.PORT ?? 3000);

function renderizar(resposta, status, dados = {}) {
  const html = pagina({ leituras: banco.listar(), totais: banco.totalizar(), ...dados });
  resposta.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' }).end(html);
}

const servidor = createServer(async (requisicao, resposta) => {
  const { pathname, searchParams } = new URL(requisicao.url, 'http://localhost');
  resposta.once('finish', () => console.log(`${requisicao.method} ${pathname} → ${resposta.statusCode}`));

  try {
    if (requisicao.method === 'GET' && pathname === '/') {
      return renderizar(resposta, 200, { salvo: searchParams.get('salvo') === '1' });
    }
    if (requisicao.method === 'GET' && pathname === '/estilos.css') {
      return resposta.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' }).end(css);
    }
    if (requisicao.method === 'POST' && pathname === '/leituras') {
      const partes = [];
      let bytes = 0;
      for await (const parte of requisicao) {
        bytes += parte.length;
        if (bytes <= 4096) partes.push(parte);
      }
      if (bytes > 4096) {
        return renderizar(resposta, 413, { erro: 'O formulário excedeu o tamanho permitido.' });
      }
      const campos = new URLSearchParams(Buffer.concat(partes).toString('utf8'));
      let leitura;
      try {
        leitura = validarLeitura(campos);
      } catch (erro) {
        return renderizar(resposta, 400, { erro: erro.message, campos });
      }

      banco.cadastrar(leitura);
      return resposta.writeHead(303, { Location: '/?salvo=1' }).end();
    }
    resposta.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Página não encontrada.');
  } catch (erro) {
    console.error('Falha ao processar leitura ou página:', erro);
    resposta.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Erro interno.');
  }
});

servidor.listen(porta, '127.0.0.1', () => {
  console.log(`Merx disponível em http://127.0.0.1:${servidor.address().port}`);
});
