// Roda para cada envio que falhou (e-mail ou WhatsApp) e monta o aviso ao suporte.
// Erros comuns da Meta: 132001 modelo não existe ou não aprovado,
// 131026 número sem WhatsApp, 131047 janela de 24 h, 190 token vencido.
const original = $('Montar mensagens').item.json;
const e = $json.error;
let detalhe = typeof e === 'string' ? e : (e && (e.message || e.description)) || JSON.stringify($json);
try {
  const m = String(detalhe).match(/\{[\s\S]*\}/);
  if (m) {
    const meta = JSON.parse(m[0]).error;
    if (meta) detalhe = `Meta ${meta.code}: ${meta.message}${meta.error_data && meta.error_data.details ? ' (' + meta.error_data.details + ')' : ''}`;
  }
} catch (x) {}

return {
  json: {
    destino: original.suporte_email,
    assunto: `Falha no envio por ${original.canal}: ${original.aluno} (${original.tipo})`,
    corpo: `Não foi possível enviar uma mensagem.\n\nCanal: ${original.canal}\nPara: ${original.publico} (${original.destino})\nTipo: ${original.tipo}\nModelo: ${original.modelo || '-'}\nAluno: ${original.aluno}\nProfissional: ${original.profissional}\nAula: ${original.data} ${original.hora}\n\nErro: ${detalhe}`,
  },
};
