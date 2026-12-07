// A Meta avisa o status de cada mensagem (enviada, entregue, lida, falhou).
// Aqui só interessam as falhas. Ex.: número sem WhatsApp (131026).
const falhas = [];
for (const it of $input.all()) {
  const corpo = it.json.body || it.json;
  for (const entry of corpo.entry || []) {
    for (const ch of entry.changes || []) {
      for (const s of (ch.value && ch.value.statuses) || []) {
        if (s.status !== 'failed') continue;
        const e = (s.errors || [])[0] || {};
        falhas.push({ json: { wamid: s.id, destino: s.recipient_id, erro: `${e.code || ''} ${e.title || ''} ${(e.error_data && e.error_data.details) || ''}`.trim() } });
      }
    }
  }
}
return falhas;
