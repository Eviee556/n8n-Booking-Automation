// Aula antiga (antes do reagendamento): marca como reagendada.
const b = $('Normalizar dados').first().json;
const antiga = $input.first().json || {};
return [{
  json: {
    uid: b.uid_anterior || antiga.uid || 'sem_uid_anterior',
    status: 'reagendada',
    atualizado_em: DateTime.now().toISO(),
    evento_empresa_id: antiga.evento_empresa_id || '',
    data: antiga.data || '',
    hora: antiga.hora || '',
  },
}];
