# Automação de agendamento (n8n)

Agendamento pelo Cal.com, cópia na agenda da empresa e avisos por e-mail e WhatsApp (API oficial da Meta) para aluno, profissional e suporte.

## O que tem aqui

| Arquivo | O que faz |
| --- | --- |
| `workflows/01-eventos-calcom.json` | Recebe cada reserva, reagendamento e cancelamento do Cal.com. Atualiza a planilha, cria ou apaga o evento na agenda da empresa e chama o fluxo 02. |
| `workflows/02-enviar-avisos.json` | Monta e envia os e-mails e WhatsApps. Se algo falhar (número inválido, modelo não aprovado, token vencido), avisa o suporte por e-mail. Os textos ficam no nó "Montar mensagens". |
| `workflows/03-lembretes.json` | A cada 5 minutos, procura aulas ativas a 24 h ou a 1 h do início e manda o lembrete uma vez só. |
| `workflows/04-status-whatsapp.json` | Recebe da Meta o status de cada mensagem. Quando uma não é entregue (ex.: número sem WhatsApp), avisa o suporte. |
| `workflows/99-erros.json` | Se qualquer fluxo parar com erro, manda um e-mail ao suporte com o link da execução. |
| `templates/agendamentos.xlsx` | Planilha com as abas `agendamentos`, `profissionais` e `envios_whatsapp`. |
| `docs/WHATSAPP_TEMPLATES.md` | Os 11 modelos para cadastrar na Meta, com nome, variáveis e exemplos. |

## Como funciona o reagendamento e o cancelamento

Cada aula é uma linha na aba `agendamentos`, com `status` = `ativa`.

- **Reagendou:** a linha antiga vira `reagendada`, o evento antigo sai da agenda da empresa e entra uma linha nova com o horário novo. Os lembretes passam a valer para o horário novo.
- **Cancelou:** a linha vira `cancelada` e o evento sai da agenda da empresa. Nenhum lembrete sai, porque o fluxo 03 só olha aulas `ativa`.
- **Marcou em cima da hora** (menos de 24 h antes): o lembrete de 24 h fica como `nao_se_aplica` e só sai o de 1 h.

## Montagem, na ordem

### 1. Planilha
1. Suba `templates/agendamentos.xlsx` no Google Drive da empresa e abra como Planilha Google.
2. Preencha a aba `profissionais`: nome, o Gmail que o profissional usa no Cal.com e o WhatsApp (só números, com 55 e DDD).
3. Copie o ID da planilha, que é o trecho da URL entre `/d/` e `/edit`.

### 2. Credenciais no n8n
Crie em Credentials, todas com a conta Google da empresa:
- **Google Sheets OAuth2**
- **Google Calendar OAuth2**
- **Gmail OAuth2**
- **Header Auth** para a Meta: Name `Authorization`, Value `Bearer <token permanente do usuário do sistema>`

### 3. Importar os fluxos
Importe nesta ordem (Workflows > Import from File): `99`, `02`, `01`, `03`, `04`. Depois de importar o 99 e o 02, anote o ID de cada um (aparece na URL do fluxo), porque os outros precisam deles.

Em cada nó do Google e no "Enviar WhatsApp", selecione a credencial certa. O n8n mostra um aviso vermelho onde falta.

### 4. Trocar os placeholders
Procure `COLE_AQUI` em cada fluxo:

| Placeholder | Onde | O que colocar |
| --- | --- | --- |
| `COLE_AQUI_ID_DA_PLANILHA` | nós de planilha dos fluxos 01, 02, 03 e 04 | ID do passo 1 |
| `COLE_AQUI_ID_DA_AGENDA_DA_EMPRESA` | fluxo 01: "Criar evento..." e os dois "Apagar evento..." | ID da agenda (Google Agenda > Configurações da agenda > Integrar agenda). Na agenda principal é o próprio e-mail. |
| `COLE_AQUI_ID_DO_FLUXO_02_ENVIAR_AVISOS` | fluxo 01 (dois nós "Enviar avisos") e fluxo 03 ("Enviar lembretes") | ID do fluxo 02 |
| `COLE_AQUI_ID_DO_FLUXO_99_ERROS` | Settings de cada fluxo > Error workflow | É mais fácil escolher "Agenda \| 99 Erros" na lista |
| `COLE_AQUI_UM_CODIGO_SECRETO_LONGO` | fluxo 01: path do webhook | Um código aleatório longo, para ninguém adivinhar o endereço |
| `COLE_AQUI_UM_CODIGO_SECRETO` | fluxo 04: path dos dois webhooks (o mesmo nos dois) | Outro código aleatório |
| `COLE_AQUI_TOKEN_DE_VERIFICACAO_META` | fluxo 04: "Conferir token" | Uma senha qualquer, a mesma que vai no painel da Meta |
| `COLE_AQUI_PHONE_NUMBER_ID` | fluxo 02: URL do "Enviar WhatsApp" | Phone number ID (Meta > WhatsApp > Configuração da API) |
| `COLE_AQUI_EMAIL_DO_SUPORTE` | fluxo 02 "Montar mensagens", fluxo 04 "Montar alerta", fluxo 99 "Montar aviso" | E-mail do suporte |
| `COLE_AQUI_WHATSAPP_DO_SUPORTE` | fluxo 02 "Montar mensagens" | WhatsApp do suporte, só números com 55 e DDD |

A URL do "Enviar WhatsApp" usa a versão `v25.0` da API da Meta. Se a Meta já tiver desativado essa versão, troque pela atual.

### 5. Ativar
Ative os fluxos 01, 03 e 04 (o 02 e o 99 são chamados pelos outros e não precisam estar ativos).

### 6. Cal.com
1. Em cada evento "Videoaula com [Nome]": Avançado > Perguntas da reserva > adicionar **Telefone**, marcar como obrigatório e usar `telefone` como identificador. Se usar o campo de telefone padrão do Cal.com, também funciona, porque o fluxo procura os dois.
2. Configurações > Desenvolvedor > Webhooks > Novo:
   - URL: a **Production URL** do nó "Aviso do Cal.com" (fluxo 01)
   - Eventos: Reserva criada, Reserva reagendada, Reserva cancelada
   - Formato do payload: o padrão

### 7. Meta (status de entrega)
App da Meta > WhatsApp > Configuração > Webhook:
- URL de retorno: a **Production URL** do fluxo 04
- Token de verificação: o mesmo de `COLE_AQUI_TOKEN_DE_VERIFICACAO_META`
- Assinar o campo `messages`

## Testes antes de entregar

1. Fazer uma reserva real em cada link de profissional e conferir:
   - a linha na aba `agendamentos`;
   - o evento na agenda do profissional e na da empresa, com o link do Meet;
   - os e-mails e WhatsApps do aluno, do profissional e do suporte.
2. Reagendar e ver a linha antiga virar `reagendada`, o evento mudar e os avisos de reagendamento chegarem.
3. Cancelar e ver a linha virar `cancelada`, o evento sumir e os avisos de cancelamento chegarem.
4. Lembretes: marcar uma aula para daqui a 1 h e 10 min e esperar o de 1 h. Para o de 24 h, marcar para o dia seguinte. O fluxo roda a cada 5 minutos, então o lembrete pode chegar até 5 minutos antes do horário exato.
5. Falha: reservar com um número que não tem WhatsApp e ver o e-mail de alerta chegar ao suporte.
6. Tentar reservar o mesmo horário duas vezes. O próprio Cal.com bloqueia.

## Dados de aluno

Ficam só no Cal.com, na planilha da empresa, na agenda da empresa e no histórico de execuções do n8n. Para guardar menos histórico, ajuste em Settings > Execution data de cada fluxo.
