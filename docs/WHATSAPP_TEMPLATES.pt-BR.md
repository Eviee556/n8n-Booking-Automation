[English](WHATSAPP_TEMPLATES.md) | **Português (Brasil)**

# Templates de mensagem do WhatsApp

Estes são os onze templates que os workflows chamam. Crie-os em **WhatsApp Manager → Message templates → Create template** com:

- categoria **Utility** (Marketing custa várias vezes mais)
- idioma **Portuguese (BR)**, porque os workflows enviam com o código `pt_BR`
- o nome exatamente como escrito abaixo, tudo em minúsculas

A Meta rejeita templates que começam ou terminam com variável, têm duas variáveis lado a lado ou parecem uma promoção. Ao criar cada um, a Meta pede um valor de exemplo para cada variável. Use os exemplos da tabela.

O nome do template é montado como `agenda_` + destinatário + `_` + tipo de aviso, então o prefixo pode ser alterado em um só lugar (`CONFIG.prefixo_modelos` no nó **Montar mensagens**).

O novo editor de templates começa o corpo com a palavra "Hello". Apague-a antes de colar o texto.

## Variáveis por destinatário

| Destinatário | {{1}} | {{2}} | {{3}} | {{4}} | {{5}} |
| --- | --- | --- | --- | --- | --- |
| aluno | nome do aluno | profissional | data | hora | link da aula |
| profissional | profissional | nome do aluno | data | hora | link da aula |
| suporte | nome do aluno | profissional | data | hora | telefone do aluno |

Os dois templates de cancelamento (aluno e profissional) não têm {{5}}, pois não faz sentido enviar o link de uma aula que não vai acontecer.

Exemplos: João Lima · Ana Souza · 01/12/2026 · 10:00 · https://meet.google.com/abc-defg-hij · +5511987654321

## Aluno

**agenda_aluno_nova_reserva**
> Olá, {{1}}! Sua videoaula com {{2}} está confirmada para {{3}} às {{4}} (horário de Brasília). Link da aula: {{5}} Até lá!

**agenda_aluno_reagendamento**
> Olá, {{1}}! Sua videoaula com {{2}} foi reagendada para {{3}} às {{4}} (horário de Brasília). Link da aula: {{5}} Qualquer dúvida, é só responder.

**agenda_aluno_cancelamento** (4 variáveis, sem link)
> Olá, {{1}}. Sua videoaula com {{2}} de {{3}} às {{4}} foi cancelada. Se quiser, é só marcar outro horário pela página de agendamento.

**agenda_aluno_lembrete_24h**
> Oi, {{1}}! Lembrete: amanhã você tem videoaula com {{2}}, dia {{3}} às {{4}}. Link da aula: {{5}} Até amanhã!

**agenda_aluno_lembrete_1h**
> Oi, {{1}}! Sua videoaula com {{2}} começa daqui a pouco, hoje ({{3}}) às {{4}}. Link da aula: {{5}} Te esperamos lá!

## Profissional

**agenda_profissional_nova_reserva**
> Olá, {{1}}! {{2}} marcou uma videoaula com você em {{3}} às {{4}}. Link da aula: {{5}} Já está na sua agenda.

**agenda_profissional_reagendamento**
> Olá, {{1}}! {{2}} reagendou a aula com você. Novo horário: {{3}} às {{4}}. Link da aula: {{5}} Sua agenda já foi atualizada.

**agenda_profissional_cancelamento** (4 variáveis, sem link)
> Olá, {{1}}. {{2}} cancelou a aula de {{3}} às {{4}}. O horário já está livre na sua agenda.

## Suporte

**agenda_suporte_nova_reserva**
> Nova reserva. Aluno: {{1}}. Profissional: {{2}}. Data: {{3}} às {{4}}. Telefone do aluno: {{5}}. Aviso automático.

**agenda_suporte_reagendamento**
> Reagendamento. Aluno: {{1}}. Profissional: {{2}}. Novo horário: {{3}} às {{4}}. Telefone do aluno: {{5}}. Aviso automático.

**agenda_suporte_cancelamento**
> Cancelamento. Aluno: {{1}}. Profissional: {{2}}. Aula de {{3}} às {{4}}. Telefone do aluno: {{5}}. Aviso automático.

## Adicionando um novo template depois

1. WhatsApp Manager → Message templates → Create template.
2. Utility, Portuguese (BR), nome começando com `agenda_`.
3. Escreva o texto com as variáveis e preencha os exemplos.
4. Envie e aguarde a aprovação (geralmente minutos, às vezes até 48 h).
5. No n8n, atualize `TEXTOS` (e-mail), `PUBLICOS_POR_TIPO` e, se a ordem das variáveis for diferente, `VARIAVEIS_WHATS` no nó **Montar mensagens** do workflow 02.
