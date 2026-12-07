const SUPORTE = 'COLE_AQUI_EMAIL_DO_SUPORTE';
const envios = {};
for (const it of $('Ler envios').all()) if (it.json.wamid) envios[it.json.wamid] = it.json;
return $('Falhas de entrega').all().map(it => {
  const f = it.json;
  const e = envios[f.wamid] || {};
  return {
    json: {
      destino: SUPORTE,
      assunto: `WhatsApp não entregue: ${e.aluno || f.destino}`,
      corpo: `A Meta avisou que uma mensagem não foi entregue.\n\nNúmero: +${f.destino}\nPara: ${e.publico || '-'}\nTipo: ${e.tipo || '-'}\nModelo: ${e.modelo || '-'}\nAluno: ${e.aluno || '-'}\nProfissional: ${e.profissional || '-'}\nAula: ${e.aula || '-'}\n\nErro: ${f.erro}`,
    },
  };
});
