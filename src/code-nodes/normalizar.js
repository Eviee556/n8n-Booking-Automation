// Converte o aviso do Cal.com num formato único usado em todos os fluxos.
// Se o identificador do campo de telefone no Cal.com for outro, troque aqui.
const CAMPO_TELEFONE = 'telefone';
const FUSO = 'America/Sao_Paulo';

const TIPOS = {
  BOOKING_CREATED: 'criada',
  BOOKING_RESCHEDULED: 'reagendada',
  BOOKING_CANCELLED: 'cancelada',
};

function valor(respostas, chave) {
  const v = respostas[chave];
  if (v && typeof v === 'object' && 'value' in v) return v.value;
  return v;
}

function nomeTexto(n) {
  if (!n) return '';
  if (typeof n === 'string') return n.trim();
  return [n.firstName, n.lastName].filter(Boolean).join(' ').trim();
}

function telefoneWhats(t) {
  const bruto = String(t || '').trim();
  let d = bruto.replace(/\D/g, '');
  // Sem "+" e com 10 ou 11 dígitos: número brasileiro sem o 55.
  if (!bruto.startsWith('+') && (d.length === 10 || d.length === 11)) d = '55' + d;
  return d;
}

const saida = [];
for (const item of $input.all()) {
  const corpo = item.json.body || item.json;
  const p = corpo.payload || {};
  const resp = p.responses || {};
  const conv = (p.attendees || [])[0] || {};
  const inicio = DateTime.fromISO(p.startTime, { zone: 'utc' }).setZone(FUSO);
  const fim = DateTime.fromISO(p.endTime, { zone: 'utc' }).setZone(FUSO);
  const loc = typeof p.location === 'string' && p.location.startsWith('http') ? p.location : '';

  saida.push({
    json: {
      evento: TIPOS[corpo.triggerEvent] || 'ignorar',
      uid: p.uid || '',
      uid_anterior: p.rescheduleUid || p.fromReschedule || '',
      aluno_nome: nomeTexto(valor(resp, 'name')) || conv.name || '',
      aluno_email: valor(resp, 'email') || conv.email || '',
      aluno_telefone: telefoneWhats(valor(resp, CAMPO_TELEFONE) || valor(resp, 'attendeePhoneNumber') || conv.phoneNumber),
      prof_nome: (p.organizer && p.organizer.name) || '',
      prof_email: (p.organizer && p.organizer.email) || '',
      inicio_iso: inicio.isValid ? inicio.toISO() : '',
      fim_iso: fim.isValid ? fim.toISO() : '',
      data: inicio.isValid ? inicio.toFormat('dd/MM/yyyy') : '',
      hora: inicio.isValid ? inicio.toFormat('HH:mm') : '',
      link_meet: (p.metadata && p.metadata.videoCallUrl) || (p.videoCallData && p.videoCallData.url) || loc,
      motivo_cancelamento: p.cancellationReason || '',
    },
  });
}
return saida;
