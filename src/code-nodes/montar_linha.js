// Junta os dados da aula com o id do evento criado na agenda da empresa
// e decide se cada lembrete ainda faz sentido (aula marcada em cima da hora).
const b = $('Normalizar dados').first().json;
const agora = DateTime.now();
const inicio = DateTime.fromISO(b.inicio_iso);
const minutos = inicio.diff(agora, 'minutes').minutes;

return [{
  json: {
    uid: b.uid,
    status: 'ativa',
    aluno_nome: b.aluno_nome,
    aluno_email: b.aluno_email,
    aluno_telefone: b.aluno_telefone,
    prof_nome: b.prof_nome,
    prof_email: b.prof_email,
    inicio_iso: b.inicio_iso,
    fim_iso: b.fim_iso,
    data: b.data,
    hora: b.hora,
    link_meet: b.link_meet,
    evento_empresa_id: $json.id || '',
    lembrete_24h: minutos <= 24 * 60 + 5 ? 'nao_se_aplica' : 'nao',
    lembrete_1h: minutos <= 60 + 5 ? 'nao_se_aplica' : 'nao',
    uid_anterior: b.uid_anterior,
    atualizado_em: agora.toISO(),
  },
}];
