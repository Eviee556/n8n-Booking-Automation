// A Meta chama este endereço (GET) uma vez, ao configurar o webhook.
// O token tem que ser igual ao digitado no painel do app na Meta.
const TOKEN = 'COLE_AQUI_TOKEN_DE_VERIFICACAO_META';
const q = $json.query || {};
const ok = q['hub.mode'] === 'subscribe' && q['hub.verify_token'] === TOKEN;
return [{ json: { codigo: ok ? 200 : 403, resposta: ok ? String(q['hub.challenge'] || '') : 'token invalido' } }];
