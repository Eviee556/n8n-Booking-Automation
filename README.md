# Fewer no-shows, zero chasing: booking automation with n8n, Cal.com and WhatsApp

![License: MIT](https://img.shields.io/badge/license-MIT-14b8a6) ![n8n](https://img.shields.io/badge/n8n-workflows-ea4b71) ![WhatsApp Cloud API](https://img.shields.io/badge/WhatsApp-Cloud%20API-25d366) ![Cal.com](https://img.shields.io/badge/Cal.com-webhooks-111827)

**English** | [Português (Brasil)](README.pt-BR.md)

> Prefere ler em português? Esta página tem uma versão completa em [Português (Brasil)](README.pt-BR.md).

> A student books a live class. Everyone who needs to know is told, on the right channel, at the right time, with nobody having to remember to send anything.

## The problem

Picture an online fitness and nutrition consultancy with four coaches teaching live video classes. Every day the team:

- chases students to confirm they are still coming
- copies bookings into a calendar by hand and pastes in a Meet link
- tells each coach who booked, who moved and who cancelled
- loses slots to no-shows because the reminder never went out, or went out twice

That is slow and easy to get wrong, and the students and coaches pay for it.

## The result

Students book with the coach they like, and the rest happens on its own:

- they get a friendly confirmation and a reminder 24 hours and 1 hour before class, by email **and** WhatsApp
- coaches and support are told about every booking, change and cancellation
- the company calendar and booking log always match reality, even after a reschedule
- if a message can't be delivered, support gets a plain-language note saying who, which message and why, instead of finding out when a student doesn't show up

![Architecture](docs/images/architecture.png)

## Why I built it

I put this together while preparing a proposal for that consultancy. Instead of only describing how I would do it, I built and tested the whole flow end to end. The client's name has been replaced with a neutral brand in this repository.

The brief asked for:

- one booking page per coach, synced with that coach's personal Google Calendar
- every class copied to the company calendar, with a Google Meet link
- confirmations and reminders by email and WhatsApp, using Meta's official API
- notices for the student, the coach and the support team
- reminders that move or disappear when a class is rescheduled or cancelled
- failures (invalid number, unapproved template) reported to support

## What it does

| When | What happens |
| --- | --- |
| A student books | Event created in the company calendar with the Meet link, row added to the booking log, confirmation sent to student, coach and support |
| A student reschedules | Old class marked as rescheduled and its event removed, new class saved and added to the calendar, everyone told the old and new time |
| A student cancels | Class marked as cancelled, event removed, everyone notified |
| 24 h and 1 h before a class | Reminder sent to the student, once, by email and WhatsApp |
| A message can't be sent | Support gets an email saying who, which message and why |
| Any workflow breaks | Support gets an email with the workflow, the step and a link to the execution |

![Lifecycle](docs/images/lifecycle.png)

## What people receive

Every notice goes out by email and WhatsApp. The WhatsApp side uses pre-approved message templates in Brazilian Portuguese.

![Notifications](docs/images/notifications.png)

## Under the hood

A quick tour for the technical reader. The system is split into five n8n workflows, each with one job. Node names are in Portuguese, since the client is Brazilian.

### 01 · Cal.com events

Receives the Cal.com webhook, normalises the payload (name, email, phone, time in America/Sao_Paulo, Meet link) and routes it by event type. Reschedules find the original class in the log first, so the old row and the old calendar event are cleaned up before the new ones are created.

![Workflow 01](docs/images/workflow-01.png)

### 02 · Send notifications

A sub-workflow called by 01 and 03. It looks up the coach in the spreadsheet, builds one email and one WhatsApp message per recipient, and sends them. Successful WhatsApp sends are logged with their message ID. Any failure, from either channel, is turned into a readable alert for support. Meta error codes such as 132001 (template missing) are translated into plain text.

![Workflow 02](docs/images/workflow-02.png)

### 03 · Reminders

Runs every 5 minutes, reads the active classes and picks the ones that just entered the 24 h or 1 h window. After sending, it flags the row so the same reminder never goes out twice. Classes booked less than 24 hours ahead skip straight to the 1 h reminder.

Because reminders are driven by the booking log rather than by long-running waits, rescheduling and cancelling need no special handling: the old row simply stops being "active".

![Workflow 03](docs/images/workflow-03.png)

### 04 · WhatsApp delivery status

Meta reports delivery problems after the API call has already succeeded, for example when a number has no WhatsApp account (error 131026). This workflow receives those status webhooks, matches the message ID against the send log and alerts support. It also answers Meta's webhook verification challenge.

![Workflow 04](docs/images/workflow-04.png)

### 99 · Errors

Set as the error workflow for all the others. If anything stops with an error, support gets an email with the workflow name, the step and a link to the execution.

![Workflow 99](docs/images/workflow-99.png)

## Stack

- **n8n** for orchestration (Webhook, Switch, Code, Google Sheets, Google Calendar, Gmail, HTTP Request, Schedule and Error triggers)
- **Cal.com** for booking pages, conflict checking and Google Meet links
- **WhatsApp Cloud API** (Meta) with a system user token and approved utility templates
- **Google Workspace**: Sheets as the booking log, Calendar as the company calendar, Gmail for email
- **JavaScript** in the Code nodes, with **Luxon** for dates and time zones

## Repository layout

```
.
├── README.md / README.pt-BR.md   this page in English and Portuguese
├── workflows/              n8n workflows, ready to import
├── src/code-nodes/         JavaScript of every Code node, as readable files
├── scripts/
│   └── build_workflows.py  rebuilds workflows/ from src/code-nodes/
├── tests/
│   └── code-nodes.test.js  runs the Code node logic against sample payloads
├── templates/              booking spreadsheet (xlsx and csv)
└── docs/
    ├── SETUP.md            step-by-step setup
    ├── SETUP.pt-BR.md      the same guide in Portuguese
    ├── WHATSAPP_TEMPLATES.md
    ├── WHATSAPP_TEMPLATES.pt-BR.md
    └── images/
```

The Code node JavaScript lives in `src/code-nodes/` so it can be read, diffed and tested like normal code. `scripts/build_workflows.py` injects it into the workflow JSON, so the files in `workflows/` never drift from the source.

## Running the tests

The tests load each Code node's script, give it the same globals n8n provides (`$input`, `$json`, `$('Node name')`, `DateTime`) and check the output against realistic Cal.com and Meta payloads.

```bash
npm install
npm test
```

They cover new bookings, reschedules (including when the original row is missing), cancellations, the reminder windows, Brazilian and international phone numbers, missing contacts, Meta API errors and failed delivery reports.

To rebuild the workflow files after editing the JavaScript:

```bash
npm run build
```

## Setting it up

Short version:

1. Upload the spreadsheet from `templates/` to Google Drive and fill in the coaches.
2. Import the five workflows into n8n and connect Google Sheets, Google Calendar, Gmail and a Header Auth credential with the Meta token.
3. Replace the placeholders that start with `COLE_AQUI_` (spreadsheet ID, calendar ID, Phone Number ID, support contacts and so on).
4. Point a Cal.com webhook at workflow 01 for *Booking created*, *Booking rescheduled* and *Booking cancelled*, and make the phone field required.
5. Create the WhatsApp templates from [docs/WHATSAPP_TEMPLATES.md](docs/WHATSAPP_TEMPLATES.md).

The full walkthrough is in [docs/SETUP.md](docs/SETUP.md).

## Customising

Almost everything a business would want to change sits at the top of the **Montar mensagens** node in workflow 02:

- `CONFIG`: support email and WhatsApp, template language and name prefix
- `TEXTOS`: subject and body of every email, with placeholders like `{aluno}`, `{data}` and `{link}`
- `VARIAVEIS_WHATS`: the order of the variables in each WhatsApp template
- `PUBLICOS_POR_TIPO`: who receives which notice

Coaches and their WhatsApp numbers live in the spreadsheet, so adding a new coach doesn't need any change in n8n.

## What I tested

I ran the whole thing on n8n Cloud with real Cal.com bookings and my own Google account:

- booking, rescheduling and cancelling, each updating the company calendar, the spreadsheet and the emails
- the required phone field coming through from Cal.com
- missing or invalid WhatsApp numbers caught and reported
- failed sends turned into support alerts
- the error workflow catching a broken step

On the WhatsApp side, the Meta app, system user, permanent token, test number and all eleven templates are set up. Template approval and sending at scale require Meta business verification, which is done with the client's own company documents during a real deployment.

## Running costs (reference)

- Cal.com Teams: about US$ 12 to 15 per user per month
- WhatsApp utility messages in Brazil: about R$ 0,035 each, so roughly R$ 70 a month for 400 classes with five messages per class
- n8n: free self-hosted, or an n8n Cloud plan

Prices change, so check the providers before quoting.

## Author

**Charlize Pauli**

If your business loses time or bookings to manual scheduling and follow-ups, I would be glad to talk about building something like this for you.

## License

MIT
