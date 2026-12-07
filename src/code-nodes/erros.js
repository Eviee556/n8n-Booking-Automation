const SUPORTE = 'COLE_AQUI_EMAIL_DO_SUPORTE';
const x = $json.execution || {};
const w = $json.workflow || {};
const e = x.error || {};
return [{
  json: {
    destino: SUPORTE,
    assunto: `Erro no fluxo "${w.name || '?'}"`,
    corpo: `Um fluxo do n8n parou com erro.\n\nFluxo: ${w.name || '-'}\nEtapa: ${x.lastNodeExecuted || '-'}\nErro: ${e.message || '-'}\n\nVer execução: ${x.url || '-'}`,
  },
}];
