const { DateTime } = require('luxon');
const fs = require('fs'), path = require('path'), assert = require('assert');
const src = n => fs.readFileSync(path.join(__dirname, '..', 'src', 'code-nodes', n + '.js'), 'utf8');
// Roda um Code node. nodes = { 'Nome do nó': [itens] }, input = [itens]
function run(name, input, nodes = {}, each = false) {
  const wrap = arr => arr.map(j => ({ json: j }));
  const mk = (i) => (n) => {
    if (!(n in nodes)) throw new Error('nó não executou: ' + n);
    const its = wrap(nodes[n]);
    return { first: () => its[0], all: () => its, item: its[i] ?? its[0] };
  };
  const f = new Function('$input', '$', '$json', 'DateTime', src(name));
  if (!each) return f({ all: () => wrap(input), first: () => wrap(input)[0] }, mk(0), input[0], DateTime);
  return input.map((j, i) => f({ item: { json: j } }, mk(i), j, DateTime).json);
}
const h = (n) => DateTime.now().plus({ hours: n }).toUTC().toISO();

// --- Cal.com BOOKING_CREATED (formato do webhook do Cal.com) ---
const calcom = (ev, start, extra = {}) => ({ body: { triggerEvent: ev, createdAt: h(0), payload: {
  type: 'videoaula-ana', title: 'Videoaula com Ana', startTime: start, endTime: DateTime.fromISO(start).plus({ minutes: 60 }).toUTC().toISO(),
  organizer: { name: 'Ana Souza', email: 'ana@example.com', timeZone: 'America/Sao_Paulo' },
  attendees: [{ name: 'João Lima', email: 'joao@example.com', timeZone: 'America/Sao_Paulo' }],
  responses: { name: { label: 'Nome', value: 'João Lima' }, email: { value: 'joao@example.com' }, telefone: { value: '(11) 98765-4321' } },
  uid: 'uid-novo', metadata: { videoCallUrl: 'https://meet.google.com/abc-defg-hij' }, ...extra } } });

let n = run('normalizar', [calcom('BOOKING_CREATED', '2026-12-01T13:00:00.000Z')])[0].json;
assert.equal(n.evento, 'criada'); assert.equal(n.aluno_telefone, '5511987654321');
assert.equal(n.data, '01/12/2026'); assert.equal(n.hora, '10:00'); assert.equal(n.link_meet, 'https://meet.google.com/abc-defg-hij');
console.log('normalizar ok:', n.aluno_nome, n.data, n.hora, n.aluno_telefone);

const r = run('normalizar', [calcom('BOOKING_RESCHEDULED', h(30), { rescheduleUid: 'uid-velho', uid: 'uid-novo2' })])[0].json;
assert.equal(r.evento, 'reagendada'); assert.equal(r.uid_anterior, 'uid-velho');
assert.equal(run('normalizar', [calcom('MEETING_ENDED', h(1))])[0].json.evento, 'ignorar');

// --- montar linha: aula daqui 3 dias / daqui 5 h ---
const nf = run('normalizar', [calcom('BOOKING_CREATED', h(72))])[0].json;
let l = run('montar_linha', [{ id: 'evt123' }], { 'Normalizar dados': [nf] })[0].json;
assert.equal(l.evento_empresa_id, 'evt123'); assert.equal(l.lembrete_24h, 'nao'); assert.equal(l.lembrete_1h, 'nao');
const n5 = run('normalizar', [calcom('BOOKING_CREATED', h(5))])[0].json;
l = run('montar_linha', [{ id: 'e' }], { 'Normalizar dados': [n5] })[0].json;
assert.equal(l.lembrete_24h, 'nao_se_aplica'); assert.equal(l.lembrete_1h, 'nao');
console.log('montar_linha ok');

// --- reagendamento: dados para aviso trazem data anterior ---
const ant = run('preparar_anterior', [{ uid: 'uid-velho', evento_empresa_id: 'evtV', data: '01/12/2026', hora: '10:00' }], { 'Normalizar dados': [r] })[0].json;
assert.equal(ant.uid, 'uid-velho'); assert.equal(ant.status, 'reagendada');
const linha = run('montar_linha', [{ id: 'evtN' }], { 'Normalizar dados': [r] })[0].json;
const av = run('aviso_nova_ou_reagendada', [], { 'Normalizar dados': [r], 'Montar linha da planilha': [linha], 'Preparar aula anterior': [ant] })[0].json;
assert.equal(av.tipo, 'reagendamento'); assert.equal(av.data_anterior, '01/12/2026');
// anterior não encontrada na planilha (item vazio)
assert.equal(run('preparar_anterior', [{}], { 'Normalizar dados': [r] })[0].json.uid, 'uid-velho');
console.log('reagendamento ok');

// --- cancelamento ---
const c = run('normalizar', [calcom('BOOKING_CANCELLED', h(30))])[0].json;
const pc = run('preparar_cancelamento', [{ evento_empresa_id: 'evt9' }], { 'Normalizar dados': [c] })[0].json;
assert.equal(pc.status, 'cancelada'); assert.equal(pc.evento_empresa_id, 'evt9');
assert.equal(run('aviso_cancelamento', [], { 'Normalizar dados': [c] })[0].json.tipo, 'cancelamento');
console.log('cancelamento ok');

// --- montar mensagens ---
const profs = [{ nome: 'Ana Souza', email: 'ana@example.com', whatsapp: '55 11 91111-2222' }];
let msgs = run('montar_mensagens', [], { 'Recebe dados': [{ ...linha, tipo: 'nova_reserva' }], 'Ler profissionais': profs }).map(x => x.json);
const resumo = msgs.map(m => m.canal + ':' + m.publico).join(' ');
console.log('nova_reserva ->', resumo);
assert.equal(msgs.filter(m => m.canal === 'email').length, 3);
assert.equal(msgs.filter(m => m.canal === 'whatsapp').length, 2); // suporte sem número (placeholder) vira alerta
assert.equal(msgs.filter(m => m.canal === 'alerta').length, 1);
const wa = msgs.find(m => m.canal === 'whatsapp' && m.publico === 'profissional');
assert.equal(wa.payload.to, '5511911112222'); assert.equal(wa.modelo, 'agenda_profissional_nova_reserva');
assert.deepEqual(wa.payload.template.components[0].parameters.map(p => p.text), ['Ana Souza', 'João Lima', linha.data, linha.hora, 'https://meet.google.com/abc-defg-hij']);
console.log('email aluno:\n' + msgs.find(m => m.canal === 'email' && m.publico === 'aluno').corpo);
msgs = run('montar_mensagens', [], { 'Recebe dados': [{ ...av }], 'Ler profissionais': profs }).map(x => x.json);
assert.ok(msgs.find(m => m.publico === 'profissional' && m.canal === 'email').corpo.includes('01/12/2026 às 10:00'));
msgs = run('montar_mensagens', [], { 'Recebe dados': [{ ...linha, tipo: 'lembrete_1h' }], 'Ler profissionais': profs }).map(x => x.json);
assert.deepEqual(msgs.map(m => m.canal + ':' + m.publico), ['email:aluno', 'whatsapp:aluno']);
msgs = run('montar_mensagens', [], { 'Recebe dados': [{ ...linha, aluno_telefone: '123', tipo: 'lembrete_1h' }], 'Ler profissionais': profs }).map(x => x.json);
assert.equal(msgs[1].canal, 'alerta'); console.log('telefone inválido -> alerta:', msgs[1].assunto);

msgs = run('montar_mensagens', [], { 'Recebe dados': [{ ...linha, tipo: 'cancelamento' }], 'Ler profissionais': profs }).map(x => x.json);
assert.equal(msgs.find(m => m.canal === 'whatsapp' && m.publico === 'aluno').payload.template.components[0].parameters.length, 4);
console.log('cancelamento sem link ok');
// número dos EUA (professor) e aluno estrangeiro com +
const profsUS = [{ nome: 'Mike Dean', email: 'ana@example.com', whatsapp: 12025550147 }];
msgs = run('montar_mensagens', [], { 'Recebe dados': [{ ...linha, tipo: 'nova_reserva' }], 'Ler profissionais': profsUS }).map(x => x.json);
assert.equal(msgs.find(m => m.canal === 'whatsapp' && m.publico === 'profissional').destino, '12025550147');
const us = run('normalizar', [calcom('BOOKING_CREATED', h(30), { responses: { name: { value: 'Joe' }, email: { value: 'joe@example.com' }, telefone: { value: '+12025550147' } } })])[0].json;
assert.equal(us.aluno_telefone, '12025550147');
const br = run('normalizar', [calcom('BOOKING_CREATED', h(30), { responses: { name: { value: 'Ana' }, email: { value: 'ana.b@example.com' }, telefone: { value: '+5521912345678' } } })])[0].json;
assert.equal(br.aluno_telefone, '5521912345678');
console.log('numeros internacionais ok');
// --- alerta de falha da Meta (formato do erro do nó HTTP) ---
const orig = { canal: 'whatsapp', publico: 'aluno', destino: '5511987654321', tipo: 'nova_reserva', modelo: 'agenda_aluno_nova_reserva', aluno: 'João Lima', profissional: 'Ana', data: '01/12/2026', hora: '10:00', suporte_email: 's@x.com' };
const al = run('montar_alerta', [{ error: { message: '400 - {"error":{"message":"(#132001) Template name does not exist in the translation","type":"OAuthException","code":132001,"error_data":{"messaging_product":"whatsapp","details":"template name (agenda_aluno_nova_reserva) does not exist in pt_BR"}}}' } }], { 'Montar mensagens': [orig] }, true)[0];
assert.ok(al.corpo.includes('Meta 132001')); console.log('alerta:', al.assunto, '|', al.corpo.split('Erro: ')[1]);
const reg = run('registrar_envio', [{ messaging_product: 'whatsapp', contacts: [{ wa_id: '5511987654321' }], messages: [{ id: 'wamid.ABC' }] }], { 'Montar mensagens': [orig] }, true)[0];
assert.equal(reg.wamid, 'wamid.ABC');

// --- lembretes ---
const rows = [
  { uid: 'a', status: 'ativa', inicio_iso: h(23.5), lembrete_24h: 'nao', lembrete_1h: 'nao' },   // 24h
  { uid: 'b', status: 'ativa', inicio_iso: h(0.9), lembrete_24h: 'sim', lembrete_1h: 'nao' },    // 1h
  { uid: 'c', status: 'ativa', inicio_iso: h(30), lembrete_24h: 'nao', lembrete_1h: 'nao' },     // nada ainda
  { uid: 'd', status: 'cancelada', inicio_iso: h(0.5), lembrete_24h: 'sim', lembrete_1h: 'nao' },// cancelada
  { uid: 'e', status: 'ativa', inicio_iso: h(23), lembrete_24h: 'sim', lembrete_1h: 'nao' },     // já enviado
  { uid: 'f', status: 'ativa', inicio_iso: h(0.8), lembrete_24h: 'nao', lembrete_1h: 'nao' },    // pulou o 24h
  { uid: 'g', status: 'ativa', inicio_iso: h(-1), lembrete_24h: 'nao', lembrete_1h: 'nao' },     // já passou
  {},                                                                                            // planilha vazia
];
const sel = run('selecionar_lembretes', rows).map(x => x.json);
assert.deepEqual(sel.map(s => s.uid + ':' + s.tipo), ['a:lembrete_24h', 'b:lembrete_1h', 'f:lembrete_1h']);
const marc = run('colunas_lembrete', [], { 'Selecionar lembretes': sel }).map(x => x.json);
assert.equal(marc[0].lembrete_24h, 'sim'); assert.equal(marc[2].lembrete_24h, 'pulado'); assert.equal(marc[2].lembrete_1h, 'sim');
console.log('lembretes ok:', sel.map(s => s.uid + ':' + s.tipo).join(', '));

// --- Meta webhook ---
const ver = run('meta_verificar', [{ query: { 'hub.mode': 'subscribe', 'hub.verify_token': 'COLE_AQUI_TOKEN_DE_VERIFICACAO_META', 'hub.challenge': '1158201444' } }])[0].json;
assert.deepEqual(ver, { codigo: 200, resposta: '1158201444' });
assert.equal(run('meta_verificar', [{ query: { 'hub.mode': 'subscribe', 'hub.verify_token': 'errado' } }])[0].json.codigo, 403);
const status = { body: { object: 'whatsapp_business_account', entry: [{ id: '1', changes: [{ field: 'messages', value: { messaging_product: 'whatsapp', statuses: [
  { id: 'wamid.ABC', status: 'failed', recipient_id: '5511987654321', errors: [{ code: 131026, title: 'Message undeliverable', error_data: { details: 'Unable to deliver' } }] },
  { id: 'wamid.DEF', status: 'delivered', recipient_id: '5511' }] } }] }] } };
const fal = run('meta_falhas', [status]).map(x => x.json);
assert.equal(fal.length, 1);
const ma = run('meta_alerta', [], { 'Ler envios': [reg], 'Falhas de entrega': fal })[0].json;
assert.ok(ma.corpo.includes('João Lima') && ma.corpo.includes('131026')); console.log('falha entrega:', ma.assunto);
assert.equal(run('meta_falhas', [{ body: { entry: [{ changes: [{ value: { messages: [{}] } }] }] } }]).length, 0);

// --- erros ---
const er = run('erros', [{ execution: { id: '1', url: 'https://n8n/x', error: { message: 'boom' }, lastNodeExecuted: 'Enviar e-mail' }, workflow: { name: 'Agenda | 02' } }])[0].json;
assert.ok(er.corpo.includes('boom'));
console.log('\nall tests passed');
