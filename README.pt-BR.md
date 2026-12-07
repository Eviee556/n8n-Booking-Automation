# Menos faltas, zero cobrança manual: automação de agendamentos com n8n, Cal.com e WhatsApp

![License: MIT](https://img.shields.io/badge/license-MIT-14b8a6) ![n8n](https://img.shields.io/badge/n8n-workflows-ea4b71) ![WhatsApp Cloud API](https://img.shields.io/badge/WhatsApp-Cloud%20API-25d366) ![Cal.com](https://img.shields.io/badge/Cal.com-webhooks-111827)

[English](README.md) | **Português (Brasil)**

> Prefer reading in English? This page has a full version in [English](README.md).

> Uma aluna agenda uma aula ao vivo. Todo mundo que precisa saber é avisado, no canal certo, na hora certa, sem que ninguém precise lembrar de mandar nada.

## O problema

Imagine uma consultoria online de fitness e nutrição com quatro coaches dando aulas ao vivo por vídeo. Todos os dias, a equipe:

- cobra os alunos para confirmar que ainda vão participar
- copia os agendamentos para uma agenda manualmente e cola o link do Meet
- avisa cada coach sobre quem agendou, quem remarcou e quem cancelou
- perde horários com faltas porque o lembrete não saiu, ou saiu duas vezes

Isso é lento e fácil de errar, e quem paga a conta são os alunos e os coaches.

## O resultado

Os alunos agendam com o coach de que gostam, e o resto acontece sozinho:

- eles recebem uma confirmação amigável e um lembrete 24 horas e 1 hora antes da aula, por e-mail **e** WhatsApp
- coaches e suporte são avisados de cada agendamento, mudança e cancelamento
- a agenda da empresa e o registro de agendamentos sempre refletem a realidade, mesmo depois de uma remarcação
- se uma mensagem não puder ser entregue, o suporte recebe um aviso em linguagem simples dizendo quem, qual mensagem e por quê, em vez de descobrir quando o aluno não aparece

![Arquitetura](docs/images/pt-BR/architecture.png)

## Por que eu criei

Montei este projeto enquanto preparava uma proposta para essa consultoria. Em vez de só descrever como eu faria, construí e testei o fluxo inteiro, de ponta a ponta. O nome do cliente foi trocado por uma marca neutra neste repositório.

O briefing pedia:

- uma página de agendamento por coach, sincronizada com o Google Agenda pessoal dele
- toda aula copiada para a agenda da empresa, com link do Google Meet
- confirmações e lembretes por e-mail e WhatsApp, usando a API oficial da Meta
- avisos para o aluno, o coach e a equipe de suporte
- lembretes que mudam de horário ou somem quando uma aula é remarcada ou cancelada
- falhas (número inválido, template não aprovado) informadas ao suporte

## O que ele faz

| Quando | O que acontece |
| --- | --- |
| Um aluno agenda | Evento criado na agenda da empresa com o link do Meet, linha adicionada ao registro de agendamentos, confirmação enviada ao aluno, ao coach e ao suporte |
| Um aluno remarca | Aula antiga marcada como remarcada e seu evento removido, nova aula salva e adicionada à agenda, todos avisados do horário antigo e do novo |
| Um aluno cancela | Aula marcada como cancelada, evento removido, todos notificados |
| 24 h e 1 h antes da aula | Lembrete enviado ao aluno, uma única vez, por e-mail e WhatsApp |
| Uma mensagem não pode ser enviada | O suporte recebe um e-mail dizendo quem, qual mensagem e por quê |
| Qualquer workflow falha | O suporte recebe um e-mail com o workflow, a etapa e um link para a execução |

![Ciclo de vida](docs/images/pt-BR/lifecycle.png)

## O que as pessoas recebem

Todo aviso sai por e-mail e WhatsApp. No WhatsApp, são usados templates de mensagem pré-aprovados em português do Brasil.

![Notificações](docs/images/pt-BR/notifications.png)

## Por dentro

Um passeio rápido para quem quer ver a parte técnica. O sistema é dividido em cinco workflows do n8n, cada um com uma função. Os nomes dos nós estão em português, já que o cliente é brasileiro.

### 01 · Cal.com events

Recebe o webhook do Cal.com, normaliza os dados (nome, e-mail, telefone, horário em America/Sao_Paulo, link do Meet) e direciona conforme o tipo de evento. Nas remarcações, a aula original é localizada primeiro no registro, de modo que a linha antiga e o evento antigo da agenda são limpos antes de os novos serem criados.

![Workflow 01](docs/images/pt-BR/workflow-01.png)

### 02 · Send notifications

Um sub-workflow chamado pelos workflows 01 e 03. Ele consulta o coach na planilha, monta um e-mail e uma mensagem de WhatsApp para cada destinatário e faz os envios. Os envios de WhatsApp bem-sucedidos são registrados com o ID da mensagem. Qualquer falha, de qualquer um dos canais, vira um alerta legível para o suporte. Códigos de erro da Meta, como o 132001 (template ausente), são traduzidos para texto simples.

![Workflow 02](docs/images/pt-BR/workflow-02.png)

### 03 · Reminders

Roda a cada 5 minutos, lê as aulas ativas e escolhe as que acabaram de entrar na janela de 24 h ou de 1 h. Depois do envio, marca a linha para que o mesmo lembrete nunca saia duas vezes. Aulas agendadas com menos de 24 horas de antecedência vão direto para o lembrete de 1 h.

Como os lembretes são guiados pelo registro de agendamentos, e não por esperas longas, remarcar e cancelar não exigem nenhum tratamento especial: a linha antiga simplesmente deixa de estar "ativa".

![Workflow 03](docs/images/pt-BR/workflow-03.png)

### 04 · WhatsApp delivery status

A Meta informa os problemas de entrega depois que a chamada da API já deu certo, por exemplo quando um número não tem conta de WhatsApp (erro 131026). Este workflow recebe esses webhooks de status, compara o ID da mensagem com o registro de envios e avisa o suporte. Ele também responde ao desafio de verificação do webhook da Meta.

![Workflow 04](docs/images/pt-BR/workflow-04.png)

### 99 · Errors

Configurado como workflow de erro de todos os outros. Se qualquer coisa parar com erro, o suporte recebe um e-mail com o nome do workflow, a etapa e um link para a execução.

![Workflow 99](docs/images/pt-BR/workflow-99.png)

## Stack

- **n8n** para orquestração (triggers de Webhook, Switch, Code, Google Sheets, Google Calendar, Gmail, HTTP Request, Schedule e Error)
- **Cal.com** para páginas de agendamento, checagem de conflitos e links do Google Meet
- **WhatsApp Cloud API** (Meta) com token de usuário do sistema e templates de utilidade aprovados
- **Google Workspace**: Sheets como registro de agendamentos, Calendar como agenda da empresa, Gmail para e-mail
- **JavaScript** nos nós Code, com **Luxon** para datas e fusos horários

## Estrutura do repositório

```
.
├── README.md / README.pt-BR.md   esta página em inglês e em português
├── workflows/              workflows do n8n, prontos para importar
├── src/code-nodes/         JavaScript de cada nó Code, como arquivos legíveis
├── scripts/
│   └── build_workflows.py  recria workflows/ a partir de src/code-nodes/
├── tests/
│   └── code-nodes.test.js  roda a lógica dos nós Code com payloads de exemplo
├── templates/              planilha de agendamentos (xlsx e csv)
└── docs/
    ├── SETUP.md            passo a passo de configuração (inglês)
    ├── SETUP.pt-BR.md      o mesmo guia em português
    ├── WHATSAPP_TEMPLATES.md
    ├── WHATSAPP_TEMPLATES.pt-BR.md
    └── images/
        └── pt-BR/          imagens desta versão em português
```

O JavaScript dos nós Code fica em `src/code-nodes/` para poder ser lido, comparado e testado como código comum. O `scripts/build_workflows.py` o injeta no JSON dos workflows, então os arquivos em `workflows/` nunca ficam diferentes da fonte.

## Rodando os testes

Os testes carregam o script de cada nó Code, dão a ele as mesmas globais que o n8n oferece (`$input`, `$json`, `$('Node name')`, `DateTime`) e conferem a saída com payloads realistas do Cal.com e da Meta.

```bash
npm install
npm test
```

Eles cobrem novos agendamentos, remarcações (inclusive quando a linha original não existe), cancelamentos, as janelas de lembrete, telefones brasileiros e internacionais, contatos ausentes, erros da API da Meta e relatórios de entrega com falha.

Para recriar os arquivos dos workflows depois de editar o JavaScript:

```bash
npm run build
```

## Como configurar

Versão resumida:

1. Envie a planilha de `templates/` para o Google Drive e preencha os coaches.
2. Importe os cinco workflows no n8n e conecte Google Sheets, Google Calendar, Gmail e uma credencial Header Auth com o token da Meta.
3. Troque os placeholders que começam com `COLE_AQUI_` (ID da planilha, ID da agenda, Phone Number ID, contatos do suporte e assim por diante).
4. Aponte um webhook do Cal.com para o workflow 01 nos eventos *Booking created*, *Booking rescheduled* e *Booking cancelled*, e torne o campo de telefone obrigatório.
5. Crie os templates do WhatsApp a partir de [docs/WHATSAPP_TEMPLATES.pt-BR.md](docs/WHATSAPP_TEMPLATES.pt-BR.md).

O passo a passo completo está em [docs/SETUP.pt-BR.md](docs/SETUP.pt-BR.md).

## Personalização

Quase tudo o que uma empresa gostaria de mudar fica no topo do nó **Montar mensagens**, no workflow 02:

- `CONFIG`: e-mail e WhatsApp do suporte, idioma dos templates e prefixo do nome
- `TEXTOS`: assunto e corpo de cada e-mail, com placeholders como `{aluno}`, `{data}` e `{link}`
- `VARIAVEIS_WHATS`: a ordem das variáveis em cada template do WhatsApp
- `PUBLICOS_POR_TIPO`: quem recebe cada aviso

Os coaches e seus números de WhatsApp ficam na planilha, então adicionar um novo coach não exige nenhuma mudança no n8n.

## O que eu testei

Rodei tudo no n8n Cloud, com agendamentos reais no Cal.com e a minha própria conta Google:

- agendar, remarcar e cancelar, cada ação atualizando a agenda da empresa, a planilha e os e-mails
- o campo de telefone obrigatório chegando do Cal.com
- números de WhatsApp ausentes ou inválidos detectados e informados
- envios com falha transformados em alertas para o suporte
- o workflow de erro capturando uma etapa quebrada

Do lado do WhatsApp, o app da Meta, o usuário do sistema, o token permanente, o número de teste e todos os onze templates estão configurados. A aprovação dos templates e o envio em escala exigem a verificação de empresa da Meta, que é feita com os documentos da própria empresa do cliente em uma implantação real.

## Custos de operação (referência)

- Cal.com Teams: cerca de US$ 12 a 15 por usuário por mês
- Mensagens de utilidade do WhatsApp no Brasil: cerca de R$ 0,035 cada, ou seja, aproximadamente R$ 70 por mês para 400 aulas com cinco mensagens por aula
- n8n: gratuito se hospedado por conta própria, ou um plano do n8n Cloud

Os preços mudam, então confira com os fornecedores antes de orçar.

## Autora

**Charlize Pauli**

Se o seu negócio perde tempo ou agendamentos com agendamentos e retornos feitos à mão, vou ficar feliz em conversar sobre como construir algo assim para você.

## Licença

MIT
