# Setup guide

This walks through a full installation, from an empty n8n to a tested booking. A Portuguese version is in [SETUP.pt-BR.md](SETUP.pt-BR.md).

Everything that has to be filled in by hand is marked with a placeholder that starts with `COLE_AQUI_` ("paste here"), so you can search for it in each workflow.

## What you need

- An n8n instance (n8n Cloud or self-hosted) with a public URL
- A Google account for the company (Sheets, Calendar and Gmail)
- A Cal.com account, Teams plan if there's more than one professional
- A Meta Business portfolio with a WhatsApp Business Account

## 1. Spreadsheet

1. Upload `templates/agendamentos.xlsx` to Google Drive and save it as a Google Sheet (**File → Save as Google Sheets**).
2. In the `profissionais` tab, add one row per professional: name, the email they use in Cal.com, and their WhatsApp number with country and area code, digits only (for example `5521999999999`).
3. Leave `agendamentos` and `envios_whatsapp` empty. The workflows fill them.
4. Copy the spreadsheet ID from the URL: the part between `/d/` and `/edit`.

The email in `profissionais` must match the organizer email Cal.com sends, because that's how a class is matched to its professional.

## 2. Credentials in n8n

Create these under **Credentials**, all signed in with the company Google account:

| Credential | Used by |
| --- | --- |
| Google Sheets OAuth2 | every spreadsheet node |
| Google Calendar OAuth2 | the company calendar nodes in workflow 01 |
| Gmail OAuth2 | every email node |
| Header Auth | the WhatsApp node: name `Authorization`, value `Bearer <token>` |

On n8n Cloud, the "Sign in with Google" button is enough. Self-hosted instances need their own Google OAuth client.

## 3. Import the workflows

Import in this order (**Create workflow → ⋯ → Import from File**):

1. `99-erros.json`
2. `02-enviar-avisos.json`
3. `01-eventos-calcom.json`
4. `03-lembretes.json`
5. `04-status-whatsapp.json`

Then open each node with a red warning and select the matching credential.

## 4. Replace the placeholders

| Placeholder | Where | Value |
| --- | --- | --- |
| `COLE_AQUI_ID_DA_PLANILHA` | spreadsheet nodes in 01, 02, 03 and 04 | spreadsheet ID from step 1 (or pick it with **From list**) |
| `COLE_AQUI_ID_DA_AGENDA_DA_EMPRESA` | the three calendar nodes in 01 | company calendar ID (Calendar settings → Integrate calendar) |
| `COLE_AQUI_ID_DO_FLUXO_02_ENVIAR_AVISOS` | the "Enviar avisos" nodes in 01 and "Enviar lembretes" in 03 | ID of workflow 02 (from its URL) |
| `COLE_AQUI_ID_DO_FLUXO_99_ERROS` | each workflow's **Settings → Error workflow** | pick "Agenda \| 99 Erros" |
| `COLE_AQUI_UM_CODIGO_SECRETO_LONGO` | webhook path in 01 | a long random string |
| `COLE_AQUI_UM_CODIGO_SECRETO` | both webhook paths in 04 (same value) | another random string |
| `COLE_AQUI_TOKEN_DE_VERIFICACAO_META` | "Conferir token" in 04 | any string, also typed in Meta's webhook settings |
| `COLE_AQUI_PHONE_NUMBER_ID` | URL of "Enviar WhatsApp" in 02 | Phone Number ID from Meta |
| `COLE_AQUI_EMAIL_DO_SUPORTE` | "Montar mensagens" (02), "Montar alerta" (04), "Montar aviso" (99) | support email |
| `COLE_AQUI_WHATSAPP_DO_SUPORTE` | "Montar mensagens" (02) | support WhatsApp, digits only |

In the spreadsheet nodes that write data, check after picking the document that:

- **Mapping Column Mode** is *Map Automatically*
- **Column to match on** is `uid` (not needed for the append node in 02)
- **Options** include *Cell Format: Let n8n format* and *Handling extra fields: Ignore Them*

"Let n8n format" matters. Without it, Google turns dates into spreadsheet dates and phone numbers into numbers, and the reminders can't read them.

The WhatsApp URL uses version `v25.0` of the Graph API. If Meta has retired it by the time you set this up, change it to the current version.

## 5. Publish

Publish (activate) all five workflows. On recent n8n versions, sub-workflows (02) and the error workflow (99) also need to be published.

## 6. Cal.com

1. For each professional's event:
   - **Location:** Google Meet
   - **Booking form:** turn on the Phone field and make it required. The default field (`attendeePhoneNumber`) works, and so does a custom one with the identifier `telefone`.
   - **Calendars:** check conflicts only against the professional's personal calendar, not the company one. Otherwise one professional's class blocks everyone else's time.
2. **Settings → Developer → Webhooks → New:**
   - Subscriber URL: the **Production URL** of the "Aviso do Cal.com" node
   - Triggers: *Booking created*, *Booking rescheduled*, *Booking cancelled*
   - Custom payload template: **off**
   - Run **Ping test**. A 200 response means it's connected.

## 7. Meta (WhatsApp)

1. Create an app at developers.facebook.com with the **Connect with customers through WhatsApp** use case.
2. Under **Business settings → System users**, create a system user with the Admin role. Give it the app and the WhatsApp account with full control, then generate a token that never expires, with `whatsapp_business_messaging` and `whatsapp_business_management`.
3. Put the token in the Header Auth credential as `Bearer <token>`.
4. Create the templates listed in [WHATSAPP_TEMPLATES.md](WHATSAPP_TEMPLATES.md), category **Utility**, language **Portuguese (BR)**.
5. For delivery status (workflow 04), go to **App → WhatsApp → Configuration → Webhook**:
   - Callback URL: Production URL of workflow 04
   - Verify token: the same value as in "Conferir token"
   - Subscribe to the `messages` field

Sending to customers requires business verification of the Meta portfolio with the company's documents.

## 8. Test checklist

1. Book a real class on each professional's page and check:
   - a new row in `agendamentos` with the phone filled in
   - the event in the professional's calendar and in the company calendar, with the Meet link
   - email and WhatsApp for student, professional and support
2. Reschedule it. The old row should become `reagendada`, a new row should appear, and the messages should show the old and new time.
3. Cancel it. The row should become `cancelada`, the event should disappear, and the cancellation notices should arrive.
4. Book a class 1 h 10 min ahead and wait for the 1 h reminder. It can arrive up to 5 minutes early.
5. Book with a number that has no WhatsApp. Support should get an alert.
6. Try to book a slot that's already taken. Cal.com blocks it.

If something fails, open **Executions** in the workflow and look for the red node. Workflow 99 also emails support with a link to that execution.
