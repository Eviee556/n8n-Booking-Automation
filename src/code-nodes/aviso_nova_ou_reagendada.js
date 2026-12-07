// Dados que seguem para o fluxo "Enviar avisos".
const b = $('Normalizar dados').first().json;
const linha = $('Montar linha da planilha').first().json;
let anterior = { data: '', hora: '' };
if (b.evento === 'reagendada') {
  try { anterior = $('Preparar aula anterior').first().json; } catch (e) {}
}
return [{
  json: {
    ...linha,
    tipo: b.evento === 'reagendada' ? 'reagendamento' : 'nova_reserva',
    data_anterior: anterior.data || '',
    hora_anterior: anterior.hora || '',
  },
}];
