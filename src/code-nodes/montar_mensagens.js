// ============================================================
// CONFIGURAÇÃO E TEXTOS. É aqui que se mexe no dia a dia.
// ============================================================
const CONFIG = {
  suporte_nome: 'Suporte',
  suporte_email: 'COLE_AQUI_EMAIL_DO_SUPORTE',
  suporte_whatsapp: 'COLE_AQUI_WHATSAPP_DO_SUPORTE', // só números, com 55 e DDD
  idioma_modelos: 'pt_BR',
  prefixo_modelos: 'agenda_', // nome do modelo na Meta = prefixo + publico + _ + tipo
};

// Textos de e-mail. Variáveis: {aluno} {profissional} {data} {hora} {link}
// {telefone} {data_anterior} {hora_anterior}
// RASCUNHO: substituir pelos textos enviados pela cliente.
const TEXTOS = {
  aluno_nova_reserva: {
    assunto: 'Tudo certo! Sua videoaula com {profissional} está confirmada',
    corpo: 'Oi, {aluno}! Tudo bem?\n\nSua videoaula com {profissional} está confirmada para {data} às {hora} (horário de Brasília). Estamos te esperando!\n\nÉ só entrar por aqui na hora da aula: {link}\n\nQualquer dúvida, é só responder esta mensagem.\n\nUm abraço,\nMinha Empresa',
  },
  aluno_reagendamento: {
    assunto: 'Sua videoaula mudou de horário',
    corpo: 'Oi, {aluno}!\n\nSua videoaula com {profissional} foi remarcada e o novo horário é {data} às {hora} (horário de Brasília). O link continua o mesmo: {link}\n\nAté lá!\nMinha Empresa',
  },
  aluno_cancelamento: {
    assunto: 'Sua videoaula foi cancelada',
    corpo: 'Oi, {aluno}.\n\nSua videoaula com {profissional} de {data} às {hora} foi cancelada.\n\nQuando quiser voltar, é só escolher um novo horário pelo mesmo link de agendamento. Vamos adorar te ver por aqui!\n\nUm abraço,\nMinha Empresa',
  },
  aluno_lembrete_24h: {
    assunto: 'Amanhã tem videoaula com {profissional}',
    corpo: 'Oi, {aluno}!\n\nPassando para lembrar: sua videoaula com {profissional} é amanhã, {data} às {hora}.\n\nO link já está aqui para você: {link}\n\nAté amanhã!\nMinha Empresa',
  },
  aluno_lembrete_1h: {
    assunto: 'Sua videoaula começa em 1 hora',
    corpo: 'Oi, {aluno}!\n\nFaltando pouco: sua videoaula com {profissional} começa às {hora}.\n\nÉ só entrar por aqui: {link}\n\nAté já!\nMinha Empresa',
  },
  profissional_nova_reserva: {
    assunto: 'Nova aula: {aluno} em {data} às {hora}',
    corpo: 'Oi, {profissional}!\n\n{aluno} acabou de marcar uma videoaula com você em {data} às {hora}.\n\nLink da aula: {link}\n\nBoa aula!',
  },
  profissional_reagendamento: {
    assunto: 'Aula reagendada: {aluno}, agora em {data} às {hora}',
    corpo: 'Oi, {profissional}!\n\n{aluno} remarcou a aula de {data_anterior} às {hora_anterior} para {data} às {hora}. Já ajustamos a sua agenda.\n\nLink da aula: {link}',
  },
  profissional_cancelamento: {
    assunto: 'Aula cancelada: {aluno} em {data} às {hora}',
    corpo: 'Oi, {profissional}.\n\n{aluno} cancelou a aula de {data} às {hora}. O horário já está livre na sua agenda.',
  },
  suporte_nova_reserva: {
    assunto: 'Nova reserva: {aluno} com {profissional}, {data} {hora}',
    corpo: 'Nova reserva\n\nAluno: {aluno}\nTelefone: {telefone}\nProfissional: {profissional}\nData: {data}\nHora: {hora}\nLink: {link}',
  },
  suporte_reagendamento: {
    assunto: 'Reagendamento: {aluno} com {profissional}, agora {data} {hora}',
    corpo: 'Reagendamento\n\nAluno: {aluno}\nTelefone: {telefone}\nProfissional: {profissional}\nAntes: {data_anterior} {hora_anterior}\nAgora: {data} {hora}\nLink: {link}',
  },
  suporte_cancelamento: {
    assunto: 'Cancelamento: {aluno} com {profissional}, {data} {hora}',
    corpo: 'Cancelamento\n\nAluno: {aluno}\nTelefone: {telefone}\nProfissional: {profissional}\nData: {data}\nHora: {hora}',
  },
};

// Ordem das variáveis em cada modelo de WhatsApp ({{1}}, {{2}}, ...).
// Tem que bater com a ordem usada ao cadastrar o modelo na Meta.
// Vale a lista do modelo (ex.: aluno_cancelamento); se não houver, a do público.
const VARIAVEIS_WHATS = {
  aluno: ['aluno', 'profissional', 'data', 'hora', 'link'],
  profissional: ['profissional', 'aluno', 'data', 'hora', 'link'],
  suporte: ['aluno', 'profissional', 'data', 'hora', 'telefone'],
  aluno_cancelamento: ['aluno', 'profissional', 'data', 'hora'],
  profissional_cancelamento: ['profissional', 'aluno', 'data', 'hora'],
};

// Quem recebe o quê.
const PUBLICOS_POR_TIPO = {
  nova_reserva: ['aluno', 'profissional', 'suporte'],
  reagendamento: ['aluno', 'profissional', 'suporte'],
  cancelamento: ['aluno', 'profissional', 'suporte'],
  lembrete_24h: ['aluno'],
  lembrete_1h: ['aluno'],
};
// ============================================================

function preencher(texto, v) {
  return texto.replace(/\{(\w+)\}/g, (m, k) => (v[k] !== undefined && v[k] !== '' ? String(v[k]) : '-'));
}

// A Meta recusa variável com quebra de linha, tab ou mais de 4 espaços seguidos.
function limparParaWhats(t) {
  return String(t === undefined || t === '' ? '-' : t).replace(/[\n\r\t]+/g, ' ').replace(/ {4,}/g, '   ').trim();
}

const profissionais = {};
for (const it of $('Ler profissionais').all()) {
  const p = it.json;
  if (p.email) profissionais[String(p.email).trim().toLowerCase()] = p;
}

const saida = [];
for (const it of $('Recebe dados').all()) {
  const a = it.json;
  const prof = profissionais[String(a.prof_email || '').trim().toLowerCase()] || {};
  const v = {
    aluno: a.aluno_nome,
    profissional: prof.nome || a.prof_nome,
    data: a.data,
    hora: a.hora,
    link: a.link_meet,
    telefone: a.aluno_telefone ? '+' + a.aluno_telefone : '',
    data_anterior: a.data_anterior,
    hora_anterior: a.hora_anterior,
  };
  const destinos = {
    aluno: { email: a.aluno_email, whatsapp: a.aluno_telefone },
    profissional: { email: prof.email || a.prof_email, whatsapp: String(prof.whatsapp || '').replace(/\D/g, '') },
    suporte: { email: CONFIG.suporte_email, whatsapp: CONFIG.suporte_whatsapp },
  };

  for (const publico of PUBLICOS_POR_TIPO[a.tipo] || []) {
    const chave = publico + '_' + a.tipo;
    const texto = TEXTOS[chave];
    const base = { uid: a.uid, tipo: a.tipo, publico, aluno: v.aluno, profissional: v.profissional, data: v.data, hora: v.hora, suporte_email: CONFIG.suporte_email };

    if (!texto) {
      saida.push({ json: { ...base, canal: 'alerta', destino: CONFIG.suporte_email, assunto: 'Falta texto de e-mail: ' + chave, corpo: 'Não existe texto cadastrado para ' + chave + ' no nó "Montar mensagens".' } });
    } else if (!destinos[publico].email) {
      saida.push({ json: { ...base, canal: 'alerta', destino: CONFIG.suporte_email, assunto: 'Sem e-mail para ' + publico + ': ' + v.aluno, corpo: 'Não foi possível enviar o e-mail "' + chave + '" porque não há e-mail cadastrado para ' + publico + '.\nAula: ' + v.data + ' ' + v.hora + ' com ' + v.profissional + '.' } });
    } else {
      saida.push({ json: { ...base, canal: 'email', destino: destinos[publico].email, assunto: preencher(texto.assunto, v), corpo: preencher(texto.corpo, v) } });
    }

    const numero = destinos[publico].whatsapp;
    if (!numero || numero.length < 10 || numero.length > 15) {
      saida.push({ json: { ...base, canal: 'alerta', destino: CONFIG.suporte_email, assunto: 'WhatsApp inválido para ' + publico + ': ' + v.aluno, corpo: 'O WhatsApp de ' + publico + ' não foi enviado porque o número "' + (numero || 'vazio') + '" está faltando ou é inválido.\nAula: ' + v.data + ' ' + v.hora + ' com ' + v.profissional + '.\nTelefone do aluno: ' + (v.telefone || '-') } });
      continue;
    }
    const modelo = CONFIG.prefixo_modelos + chave;
    saida.push({
      json: {
        ...base,
        canal: 'whatsapp',
        destino: numero,
        modelo,
        payload: {
          messaging_product: 'whatsapp',
          to: numero,
          type: 'template',
          template: {
            name: modelo,
            language: { code: CONFIG.idioma_modelos },
            components: [{ type: 'body', parameters: (VARIAVEIS_WHATS[chave] || VARIAVEIS_WHATS[publico]).map(k => ({ type: 'text', text: limparParaWhats(v[k]) })) }],
          },
        },
      },
    });
  }
}
return saida;
