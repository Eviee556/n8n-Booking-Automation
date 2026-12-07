# Social posts, pitch and demo script

Author: Charlize Pauli. Every claim below comes from the project README.

---

## 1. LinkedIn post (English)

I was preparing a proposal for an online fitness and nutrition consultancy, and I kept coming back to one detail of their day.

Four coaches teach live video classes. Every day, someone on the team chases students to confirm they are still coming, copies each booking into a calendar by hand, pastes in a Meet link, and tells each coach who booked, who moved and who cancelled. And sometimes a reminder never goes out, or goes out twice, and a slot is lost to a no-show.

Nobody on the team is doing anything wrong; there are simply a lot of small things to remember.

So instead of only describing how I would fix it, I built the whole flow and tested it end to end on n8n Cloud, with real Cal.com bookings:

- A student books with the coach they like.
- The class lands in the company calendar with a Google Meet link, and the booking log is updated.
- The student, the coach and support get a confirmation by email and WhatsApp.
- The student gets a reminder 24 hours and 1 hour before class, once.
- If the class is rescheduled, the old event and the old reminders go away and everyone is told the new time.
- If a message can't be delivered, support gets a plain-language note saying who, which message and why.

The part I like most: reminders read from the booking log instead of waiting in the background. So a reschedule or a cancellation needs no special handling. The old row simply stops being active.

A note on honesty: the Meta app, token, test number and all eleven WhatsApp templates are set up, but template approval and sending at scale need Meta business verification, which happens with the client's own company documents in a real deployment. The client's name is replaced with a neutral brand in the repository.

The workflows, the code and a setup guide are all on GitHub (MIT license).

If your business loses time or bookings to manual scheduling and follow-ups, I would be glad to talk.

Charlize Pauli

#n8n #automation #WhatsApp #CalCom #workflow

---

## 1b. Post no LinkedIn (PT-BR)

Eu estava preparando uma proposta para uma consultoria online de fitness e nutrição e não parava de pensar em um detalhe da rotina deles.

Quatro coaches dão aulas ao vivo por vídeo. Todo dia, alguém da equipe corre atrás dos alunos para confirmar presença, copia cada agendamento para a agenda na mão, cola o link do Meet e avisa cada coach sobre quem agendou, quem remarcou e quem cancelou. E, às vezes, o lembrete não sai, ou sai duas vezes, e o horário se perde numa falta.

Ninguém na equipe está fazendo nada errado; há muitas coisas pequenas para lembrar.

Então, em vez de só descrever como eu resolveria, construí o fluxo inteiro e testei de ponta a ponta no n8n Cloud, com agendamentos reais do Cal.com:

- O aluno agenda com o coach que preferir.
- A aula entra na agenda da empresa com link do Google Meet, e a planilha de agendamentos é atualizada.
- Aluno, coach e suporte recebem a confirmação por e-mail e WhatsApp.
- O aluno recebe um lembrete 24 horas e 1 hora antes da aula, uma única vez.
- Se a aula é remarcada, o evento antigo e os lembretes antigos somem, e todos são avisados do novo horário.
- Se uma mensagem não é entregue, o suporte recebe um aviso em linguagem simples dizendo quem, qual mensagem e por quê.

O que mais gosto: os lembretes leem a planilha de agendamentos em vez de ficarem esperando em segundo plano. Assim, remarcar ou cancelar não exige tratamento especial. A linha antiga simplesmente deixa de estar ativa.

Um ponto de transparência: o app da Meta, o token, o número de teste e os onze modelos de mensagem do WhatsApp estão configurados, mas a aprovação dos modelos e o envio em escala dependem da verificação de empresa na Meta, feita com os documentos da própria empresa do cliente em uma implantação real. O nome do cliente foi trocado por uma marca neutra no repositório.

Os fluxos, o código e um guia de configuração estão no GitHub (licença MIT).

Se o seu negócio perde tempo ou agendamentos com marcação e acompanhamento manuais, vou adorar conversar.

Charlize Pauli

#n8n #automação #WhatsApp #CalCom #workflow

---

## 2. Elevator pitch (3 sentences)

**English**

I build booking automations that take the chasing out of scheduling: a student books a live class, and the company calendar, the Meet link, the confirmations and the 24-hour and 1-hour reminders by email and WhatsApp all happen on their own. Reschedules and cancellations update everything, and if a message can't be delivered, support gets a plain-language note instead of finding out when someone doesn't show up. I built and tested the full flow with n8n, Cal.com and Google Workspace, and it can be adapted to your business.

**PT-BR**

Eu construo automações de agendamento que tiram a cobrança manual da rotina: o aluno agenda uma aula ao vivo, e a agenda da empresa, o link do Meet, as confirmações e os lembretes de 24 horas e 1 hora por e-mail e WhatsApp acontecem sozinhos. Remarcações e cancelamentos atualizam tudo, e, se uma mensagem não for entregue, o suporte recebe um aviso em linguagem simples, em vez de descobrir quando alguém não aparece. Construí e testei o fluxo completo com n8n, Cal.com e Google Workspace, e ele pode ser adaptado ao seu negócio.

---

## 3. Demo video script (English, about 75 seconds)

Format: screen recording with voiceover. Use test data only. Keep the client brand neutral, as in the repository.

| Time | On screen | Voiceover |
| --- | --- | --- |
| 0:00 - 0:08 | Title card, then the architecture image from the README | "Meet the problem: a coaching team that spends its day chasing students, copying bookings and sending reminders by hand. Here is the flow I built to remove that." |
| 0:08 - 0:22 | Cal.com booking page for one coach. Fill in name, email and the required phone field, then confirm | "A student picks a coach and a time. The phone number is required, so WhatsApp always has somewhere to go. One click, and nothing else is done by hand." |
| 0:22 - 0:34 | Company Google Calendar showing the new event with the Meet link. Cut to the booking log spreadsheet with the new row | "Seconds later the class is in the company calendar with its Google Meet link, and a row is added to the booking log." |
| 0:34 - 0:46 | Email inbox and a WhatsApp chat showing the confirmation. Briefly show the coach and support copies | "The student gets a friendly confirmation by email and WhatsApp. The coach and support are told too." |
| 0:46 - 0:56 | Reminder message on WhatsApp and email. Show the n8n reminders workflow (runs every 5 minutes) and the row flagged as sent | "Twenty-four hours and one hour before class, the student gets a reminder, once. The workflow marks the row after sending, so it never goes out twice." |
| 0:56 - 1:11 | Cal.com: reschedule the booking. Show the calendar: old event gone, new event in place. Spreadsheet: old row marked rescheduled, new row added. Notification with old and new time | "Now the student reschedules. The old event is removed, the old row is marked as rescheduled, the new class is saved and added to the calendar, and everyone is told both times. The old reminders simply stop, because that row is no longer active." |
| 1:11 - 1:18 | Support email with a plain-language delivery alert (for example, a number with no WhatsApp). Then the closing card with name and repository link | "And if a message can't be delivered, support gets a note saying who, which message and why. I am Charlize Pauli. The workflows, code and setup guide are on GitHub." |

Notes for recording:

- Show the real flow on screen; do not speed up or fake any step.
- Say plainly that WhatsApp template approval and sending at scale need Meta business verification, if asked.
- Do not quote prices or results in the video; the README gives costs only as reference, and they change.
