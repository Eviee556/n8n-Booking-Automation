// Guarda o id da mensagem da Meta para cruzar com avisos de falha de entrega.
const original = $('Montar mensagens').item.json;
const r = $json;
return {
  json: {
    wamid: (r.messages && r.messages[0] && r.messages[0].id) || '',
    uid: original.uid,
    tipo: original.tipo,
    publico: original.publico,
    destino: original.destino,
    modelo: original.modelo,
    aluno: original.aluno,
    profissional: original.profissional,
    aula: original.data + ' ' + original.hora,
    enviado_em: DateTime.now().toISO(),
  },
};
