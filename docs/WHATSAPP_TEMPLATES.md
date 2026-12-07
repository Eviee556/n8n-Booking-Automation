**English** | [Português (Brasil)](WHATSAPP_TEMPLATES.pt-BR.md)

# WhatsApp message templates

These are the eleven templates the workflows call. Create them in **WhatsApp Manager → Message templates → Create template** with:

- category **Utility** (Marketing costs several times more)
- language **Portuguese (BR)**, because the workflows send with the code `pt_BR`
- the name exactly as written below, all lowercase

Meta rejects templates that start or end with a variable, have two variables side by side, or read like a promotion. When creating each one, Meta asks for a sample value per variable. Use the samples in the table.

The template name is built as `agenda_` + recipient + `_` + notice type, so the prefix can be changed in one place (`CONFIG.prefixo_modelos` in the **Montar mensagens** node).

The new template editor starts the body with the word "Hello". Delete it before pasting the text.

## Variables by recipient

| Recipient | {{1}} | {{2}} | {{3}} | {{4}} | {{5}} |
| --- | --- | --- | --- | --- | --- |
| aluno | nome do aluno | profissional | data | hora | link da aula |
| profissional | profissional | nome do aluno | data | hora | link da aula |
| suporte | nome do aluno | profissional | data | hora | telefone do aluno |

The two cancellation templates (student and professional) have no {{5}}, since there is no point sending the link to a class that won't happen.

Samples: João Lima · Ana Souza · 01/12/2026 · 10:00 · https://meet.google.com/abc-defg-hij · +5511987654321

## Student

**agenda_aluno_nova_reserva**
> Olá, {{1}}! Sua videoaula com {{2}} está confirmada para {{3}} às {{4}} (horário de Brasília). Link da aula: {{5}} Até lá!

**agenda_aluno_reagendamento**
> Olá, {{1}}! Sua videoaula com {{2}} foi reagendada para {{3}} às {{4}} (horário de Brasília). Link da aula: {{5}} Qualquer dúvida, é só responder.

**agenda_aluno_cancelamento** (4 variables, no link)
> Olá, {{1}}. Sua videoaula com {{2}} de {{3}} às {{4}} foi cancelada. Se quiser, é só marcar outro horário pela página de agendamento.

**agenda_aluno_lembrete_24h**
> Oi, {{1}}! Lembrete: amanhã você tem videoaula com {{2}}, dia {{3}} às {{4}}. Link da aula: {{5}} Até amanhã!

**agenda_aluno_lembrete_1h**
> Oi, {{1}}! Sua videoaula com {{2}} começa daqui a pouco, hoje ({{3}}) às {{4}}. Link da aula: {{5}} Te esperamos lá!

## Professional

**agenda_profissional_nova_reserva**
> Olá, {{1}}! {{2}} marcou uma videoaula com você em {{3}} às {{4}}. Link da aula: {{5}} Já está na sua agenda.

**agenda_profissional_reagendamento**
> Olá, {{1}}! {{2}} reagendou a aula com você. Novo horário: {{3}} às {{4}}. Link da aula: {{5}} Sua agenda já foi atualizada.

**agenda_profissional_cancelamento** (4 variables, no link)
> Olá, {{1}}. {{2}} cancelou a aula de {{3}} às {{4}}. O horário já está livre na sua agenda.

## Support

**agenda_suporte_nova_reserva**
> Nova reserva. Aluno: {{1}}. Profissional: {{2}}. Data: {{3}} às {{4}}. Telefone do aluno: {{5}}. Aviso automático.

**agenda_suporte_reagendamento**
> Reagendamento. Aluno: {{1}}. Profissional: {{2}}. Novo horário: {{3}} às {{4}}. Telefone do aluno: {{5}}. Aviso automático.

**agenda_suporte_cancelamento**
> Cancelamento. Aluno: {{1}}. Profissional: {{2}}. Aula de {{3}} às {{4}}. Telefone do aluno: {{5}}. Aviso automático.

## Adding a new template later

1. WhatsApp Manager → Message templates → Create template.
2. Utility, Portuguese (BR), name starting with `agenda_`.
3. Write the text with the variables and fill in the samples.
4. Submit and wait for approval (usually minutes, sometimes up to 48 h).
5. In n8n, update `TEXTOS` (email), `PUBLICOS_POR_TIPO` and, if the variable order is different, `VARIAVEIS_WHATS` in the **Montar mensagens** node of workflow 02.
