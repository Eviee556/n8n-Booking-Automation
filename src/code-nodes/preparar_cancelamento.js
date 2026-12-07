// Marca a aula como cancelada. Os lembretes deixam de sair porque o fluxo
// de lembretes só olha aulas com status "ativa".
const b = $('Normalizar dados').first().json;
const antiga = $input.first().json || {};
return [{
  json: {
    uid: b.uid,
    status: 'cancelada',
    atualizado_em: DateTime.now().toISO(),
    evento_empresa_id: antiga.evento_empresa_id || '',
  },
}];
