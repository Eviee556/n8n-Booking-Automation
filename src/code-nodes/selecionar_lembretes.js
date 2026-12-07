// Roda a cada 5 minutos. Escolhe as aulas ativas que entraram na janela
// de 24 h ou de 1 h e ainda não receberam aquele lembrete.
// Reagendou: a linha antiga vira "reagendada" e a nova tem o horário novo.
// Cancelou: a linha vira "cancelada". Nos dois casos nada sai para a antiga.
const agora = DateTime.now();
const saida = [];
for (const it of $input.all()) {
  const a = it.json;
  if (a.status !== 'ativa' || !a.inicio_iso) continue;
  const minutos = DateTime.fromISO(String(a.inicio_iso)).diff(agora, 'minutes').minutes;
  if (minutos <= 0) continue;
  let tipo = '';
  if (minutos <= 60 && a.lembrete_1h === 'nao') tipo = 'lembrete_1h';
  else if (minutos <= 24 * 60 && minutos > 60 && a.lembrete_24h === 'nao') tipo = 'lembrete_24h';
  if (!tipo) continue;
  saida.push({ json: { ...a, tipo } });
}
return saida;
