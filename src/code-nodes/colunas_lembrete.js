// Marca na planilha que o lembrete já saiu, para não repetir.
// Se o lembrete de 24 h nem chegou a sair e já está na janela de 1 h,
// marca os dois.
return $('Selecionar lembretes').all().map(it => {
  const a = it.json;
  const linha = { uid: a.uid, atualizado_em: DateTime.now().toISO() };
  if (a.tipo === 'lembrete_24h') linha.lembrete_24h = 'sim';
  if (a.tipo === 'lembrete_1h') {
    linha.lembrete_1h = 'sim';
    if (a.lembrete_24h === 'nao') linha.lembrete_24h = 'pulado';
  }
  return { json: linha };
});
