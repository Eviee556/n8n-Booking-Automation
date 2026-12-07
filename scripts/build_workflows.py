import json, uuid, os, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = ROOT / 'src' / 'code-nodes'
OUT = ROOT / 'workflows'
def js(n): return (JS / f'{n}.js').read_text()
def nid(): return str(uuid.uuid4())

PLANILHA = {"__rl": True, "mode": "id", "value": "COLE_AQUI_ID_DA_PLANILHA"}
def aba(n): return {"__rl": True, "mode": "name", "value": n}
AGENDA_EMPRESA = {"__rl": True, "mode": "id", "value": "COLE_AQUI_ID_DA_AGENDA_DA_EMPRESA"}
CRED_SHEETS = {"googleSheetsOAuth2Api": {"id": "COLE_AQUI", "name": "Google Sheets (empresa)"}}
CRED_CAL = {"googleCalendarOAuth2Api": {"id": "COLE_AQUI", "name": "Google Agenda (empresa)"}}
CRED_GMAIL = {"gmailOAuth2": {"id": "COLE_AQUI", "name": "Gmail (empresa)"}}
CRED_META = {"httpHeaderAuth": {"id": "COLE_AQUI", "name": "Meta WhatsApp (token)"}}

COLS_AG = ["uid","status","aluno_nome","aluno_email","aluno_telefone","prof_nome","prof_email","inicio_iso","fim_iso","data","hora","link_meet","evento_empresa_id","lembrete_24h","lembrete_1h","uid_anterior","atualizado_em"]
COLS_ENV = ["wamid","uid","tipo","publico","destino","modelo","aluno","profissional","aula","enviado_em"]

def schema(cols): return [{"id": c, "displayName": c, "required": False, "defaultMatch": False, "display": True, "type": "string", "canBeUsedToMatch": True} for c in cols]

class WF:
    def __init__(self, name):
        self.name, self.nodes, self.conn, self.x = name, [], {}, {}
    def add(self, name, type_, ver, params, pos, **extra):
        n = {"parameters": params, "id": nid(), "name": name, "type": type_, "typeVersion": ver, "position": pos}
        n.update(extra); self.nodes.append(n); return name
    def link(self, a, b, out=0, inp=0):
        c = self.conn.setdefault(a, {"main": []})["main"]
        while len(c) <= out: c.append([])
        c[out].append({"node": b, "type": "main", "index": inp})
    def chain(self, *names):
        for a, b in zip(names, names[1:]): self.link(a, b)
    def save(self, fname, errwf=True):
        settings = {"executionOrder": "v1", "timezone": "America/Sao_Paulo"}
        if errwf: settings["errorWorkflow"] = "COLE_AQUI_ID_DO_FLUXO_99_ERROS"
        d = {"name": self.name, "nodes": self.nodes, "connections": self.conn, "settings": settings, "active": False, "versionId": nid(), "pinData": {}, "meta": {"templateCredsSetupCompleted": False}, "tags": []}
        (OUT / fname).write_text(json.dumps(d, ensure_ascii=False, indent=2))

def code(wf, name, src, pos, each=False, **extra):
    p = {"jsCode": js(src)}
    if each: p["mode"] = "runOnceForEachItem"
    return wf.add(name, "n8n-nodes-base.code", 2, p, pos, **extra)

def sheets_upsert(wf, name, tab, cols, pos):
    return wf.add(name, "n8n-nodes-base.googleSheets", 4.7, {
        "operation": "appendOrUpdate", "documentId": PLANILHA, "sheetName": aba(tab),
        "columns": {"mappingMode": "autoMapInputData", "value": {}, "matchingColumns": [cols[0]], "schema": schema(cols), "attemptToConvertTypes": False, "convertFieldsToString": True},
        "options": {"cellFormat": "RAW", "handlingExtraData": "ignoreIt"}}, pos, credentials=CRED_SHEETS)

def sheets_append(wf, name, tab, cols, pos):
    return wf.add(name, "n8n-nodes-base.googleSheets", 4.7, {
        "operation": "append", "documentId": PLANILHA, "sheetName": aba(tab),
        "columns": {"mappingMode": "autoMapInputData", "value": {}, "matchingColumns": [], "schema": schema(cols), "attemptToConvertTypes": False, "convertFieldsToString": True},
        "options": {"cellFormat": "RAW", "handlingExtraData": "ignoreIt"}}, pos, credentials=CRED_SHEETS)

def sheets_read(wf, name, tab, pos, filtro=None):
    p = {"documentId": PLANILHA, "sheetName": aba(tab), "options": {}}
    if filtro: p["filtersUI"] = {"values": [{"lookupColumn": filtro[0], "lookupValue": filtro[1]}]}
    return wf.add(name, "n8n-nodes-base.googleSheets", 4.7, p, pos, credentials=CRED_SHEETS, alwaysOutputData=True)

def cal_delete(wf, name, expr, pos):
    return wf.add(name, "n8n-nodes-base.googleCalendar", 1.3, {"operation": "delete", "calendar": AGENDA_EMPRESA, "eventId": expr, "options": {}}, pos, credentials=CAL_CRED(), onError="continueRegularOutput", alwaysOutputData=True)
def CAL_CRED(): return CRED_CAL

def gmail(wf, name, pos, onError=None):
    extra = {"credentials": CRED_GMAIL, "webhookId": nid()}
    if onError: extra["onError"] = onError
    return wf.add(name, "n8n-nodes-base.gmail", 2.1, {"sendTo": "={{ $json.destino }}", "subject": "={{ $json.assunto }}", "emailType": "text", "message": "={{ $json.corpo }}", "options": {"appendAttribution": False, "senderName": "Minha Empresa"}}, pos, **extra)

def chamar_avisos(wf, name, pos):
    return wf.add(name, "n8n-nodes-base.executeWorkflow", 1.1, {"source": "database", "workflowId": {"__rl": True, "mode": "id", "value": "COLE_AQUI_ID_DO_FLUXO_02_ENVIAR_AVISOS"}, "mode": "once", "options": {"waitForSubWorkflow": True}}, pos)

def switch_rules(field, keys):
    vals = []
    for k in keys:
        vals.append({"conditions": {"options": {"caseSensitive": True, "leftValue": "", "typeValidation": "strict", "version": 2},
            "conditions": [{"id": nid(), "leftValue": "={{ $json.%s }}" % field, "rightValue": k, "operator": {"type": "string", "operation": "equals"}}], "combinator": "and"},
            "renameOutput": True, "outputKey": k})
    return {"rules": {"values": vals}, "options": {}}

# ---------------- 01 Eventos do Cal.com ----------------
w = WF("Agenda | 01 Eventos do Cal.com")
w.add("Aviso do Cal.com", "n8n-nodes-base.webhook", 2.1, {"httpMethod": "POST", "path": "calcom-COLE_AQUI_UM_CODIGO_SECRETO_LONGO", "options": {}}, [0, 300], webhookId=nid())
code(w, "Normalizar dados", "normalizar", [220, 300])
w.add("Tipo de evento", "n8n-nodes-base.switch", 3.2, switch_rules("evento", ["criada", "reagendada", "cancelada"]), [440, 300])
w.chain("Aviso do Cal.com", "Normalizar dados", "Tipo de evento")
# reagendada
sheets_read(w, "Buscar aula anterior", "agendamentos", [680, 300], ("uid", "={{ $json.uid_anterior }}"))
code(w, "Preparar aula anterior", "preparar_anterior", [900, 300])
sheets_upsert(w, "Marcar anterior como reagendada", "agendamentos", ["uid","status","atualizado_em"], [1120, 300])
cal_delete(w, "Apagar evento anterior da agenda da empresa", "={{ $('Preparar aula anterior').first().json.evento_empresa_id || 'sem-evento' }}", [1340, 300])
w.link("Tipo de evento", "Buscar aula anterior", out=1)
w.chain("Buscar aula anterior", "Preparar aula anterior", "Marcar anterior como reagendada", "Apagar evento anterior da agenda da empresa")
# criada (e continuação do reagendamento)
w.add("Criar evento na agenda da empresa", "n8n-nodes-base.googleCalendar", 1.3, {
    "calendar": AGENDA_EMPRESA,
    "start": "={{ $('Normalizar dados').first().json.inicio_iso }}",
    "end": "={{ $('Normalizar dados').first().json.fim_iso }}",
    "useDefaultReminders": False,
    "additionalFields": {
        "summary": "=Videoaula: {{ $('Normalizar dados').first().json.aluno_nome }} com {{ $('Normalizar dados').first().json.prof_nome }}",
        "description": "=Aluno: {{ $('Normalizar dados').first().json.aluno_nome }}\nE-mail: {{ $('Normalizar dados').first().json.aluno_email }}\nTelefone: +{{ $('Normalizar dados').first().json.aluno_telefone }}\nProfissional: {{ $('Normalizar dados').first().json.prof_nome }}\n\nGoogle Meet: {{ $('Normalizar dados').first().json.link_meet }}\n\nCriado automaticamente pelo n8n (reserva {{ $('Normalizar dados').first().json.uid }}).",
        "location": "={{ $('Normalizar dados').first().json.link_meet }}",
    }}, [1560, 100], credentials=CRED_CAL)
code(w, "Montar linha da planilha", "montar_linha", [1780, 100])
sheets_upsert(w, "Salvar aula na planilha", "agendamentos", COLS_AG, [2000, 100])
code(w, "Dados para os avisos", "aviso_nova_ou_reagendada", [2220, 100])
chamar_avisos(w, "Enviar avisos (nova ou reagendada)", [2440, 100])
w.link("Tipo de evento", "Criar evento na agenda da empresa", out=0)
w.link("Apagar evento anterior da agenda da empresa", "Criar evento na agenda da empresa")
w.chain("Criar evento na agenda da empresa", "Montar linha da planilha", "Salvar aula na planilha", "Dados para os avisos", "Enviar avisos (nova ou reagendada)")
# cancelada
sheets_read(w, "Buscar aula cancelada", "agendamentos", [680, 520], ("uid", "={{ $json.uid }}"))
code(w, "Preparar cancelamento", "preparar_cancelamento", [900, 520])
sheets_upsert(w, "Marcar como cancelada", "agendamentos", ["uid","status","atualizado_em"], [1120, 520])
cal_delete(w, "Apagar evento da agenda da empresa", "={{ $('Preparar cancelamento').first().json.evento_empresa_id || 'sem-evento' }}", [1340, 520])
code(w, "Dados do cancelamento", "aviso_cancelamento", [1560, 520])
chamar_avisos(w, "Enviar avisos (cancelamento)", [1780, 520])
w.link("Tipo de evento", "Buscar aula cancelada", out=2)
w.chain("Buscar aula cancelada", "Preparar cancelamento", "Marcar como cancelada", "Apagar evento da agenda da empresa", "Dados do cancelamento", "Enviar avisos (cancelamento)")
w.save("01-eventos-calcom.json")

# ---------------- 02 Enviar avisos ----------------
w = WF("Agenda | 02 Enviar avisos (e-mail e WhatsApp)")
w.add("Recebe dados", "n8n-nodes-base.executeWorkflowTrigger", 1.1, {"inputSource": "passthrough"}, [0, 300])
sheets_read(w, "Ler profissionais", "profissionais", [220, 300])
w.nodes[-1]["executeOnce"] = True
code(w, "Montar mensagens", "montar_mensagens", [440, 300])
w.add("Canal", "n8n-nodes-base.switch", 3.2, switch_rules("canal", ["email", "whatsapp", "alerta"]), [660, 300])
w.chain("Recebe dados", "Ler profissionais", "Montar mensagens", "Canal")
gmail(w, "Enviar e-mail", [900, 100], onError="continueErrorOutput")
w.add("Enviar WhatsApp", "n8n-nodes-base.httpRequest", 4.2, {
    "method": "POST", "url": "https://graph.facebook.com/v25.0/COLE_AQUI_PHONE_NUMBER_ID/messages",
    "authentication": "genericCredentialType", "genericAuthType": "httpHeaderAuth",
    "sendBody": True, "specifyBody": "json", "jsonBody": "={{ JSON.stringify($json.payload) }}",
    "options": {"timeout": 20000}}, [900, 320], credentials=CRED_META, onError="continueErrorOutput", retryOnFail=True, maxTries=2, waitBetweenTries=3000)
code(w, "Registrar envio", "registrar_envio", [1120, 240], each=True)
sheets_append(w, "Salvar envio na planilha", "envios_whatsapp", COLS_ENV, [1340, 240])
code(w, "Montar alerta de falha", "montar_alerta", [1120, 480], each=True)
gmail(w, "Avisar suporte", [1340, 560])
w.link("Canal", "Enviar e-mail", out=0)
w.link("Canal", "Enviar WhatsApp", out=1)
w.link("Canal", "Avisar suporte", out=2)
w.link("Enviar e-mail", "Montar alerta de falha", out=1)
w.link("Enviar WhatsApp", "Registrar envio", out=0)
w.link("Enviar WhatsApp", "Montar alerta de falha", out=1)
w.chain("Registrar envio", "Salvar envio na planilha")
w.link("Montar alerta de falha", "Avisar suporte")
w.save("02-enviar-avisos.json")

# ---------------- 03 Lembretes ----------------
w = WF("Agenda | 03 Lembretes 24 h e 1 h")
w.add("A cada 5 minutos", "n8n-nodes-base.scheduleTrigger", 1.2, {"rule": {"interval": [{"field": "minutes", "minutesInterval": 5}]}}, [0, 300])
sheets_read(w, "Ler aulas", "agendamentos", [220, 300], ("status", "ativa"))
code(w, "Selecionar lembretes", "selecionar_lembretes", [440, 300])
chamar_avisos(w, "Enviar lembretes", [660, 300])
code(w, "Marcar lembrete enviado", "colunas_lembrete", [880, 300])
sheets_upsert(w, "Atualizar planilha", "agendamentos", ["uid","lembrete_24h","lembrete_1h","atualizado_em"], [1100, 300])
w.chain("A cada 5 minutos", "Ler aulas", "Selecionar lembretes", "Enviar lembretes", "Marcar lembrete enviado", "Atualizar planilha")
w.save("03-lembretes.json")

# ---------------- 04 Status do WhatsApp ----------------
w = WF("Agenda | 04 Status do WhatsApp (falhas de entrega)")
w.add("Verificação da Meta (GET)", "n8n-nodes-base.webhook", 2.1, {"httpMethod": "GET", "path": "meta-whatsapp-COLE_AQUI_UM_CODIGO_SECRETO", "responseMode": "responseNode", "options": {}}, [0, 100], webhookId=nid())
code(w, "Conferir token", "meta_verificar", [220, 100])
w.add("Responder à Meta", "n8n-nodes-base.respondToWebhook", 1.1, {"respondWith": "text", "responseBody": "={{ $json.resposta }}", "options": {"responseCode": "={{ $json.codigo }}"}}, [440, 100])
w.chain("Verificação da Meta (GET)", "Conferir token", "Responder à Meta")
w.add("Status das mensagens (POST)", "n8n-nodes-base.webhook", 2.1, {"httpMethod": "POST", "path": "meta-whatsapp-COLE_AQUI_UM_CODIGO_SECRETO", "options": {}}, [0, 400], webhookId=nid())
code(w, "Falhas de entrega", "meta_falhas", [220, 400])
sheets_read(w, "Ler envios", "envios_whatsapp", [440, 400])
w.nodes[-1]["executeOnce"] = True
code(w, "Montar alerta", "meta_alerta", [660, 400])
gmail(w, "Avisar suporte", [880, 400])
w.chain("Status das mensagens (POST)", "Falhas de entrega", "Ler envios", "Montar alerta", "Avisar suporte")
w.save("04-status-whatsapp.json")

# ---------------- 99 Erros ----------------
w = WF("Agenda | 99 Erros (avisa o suporte)")
w.add("Quando um fluxo falhar", "n8n-nodes-base.errorTrigger", 1, {}, [0, 300])
code(w, "Montar aviso", "erros", [220, 300])
gmail(w, "Avisar suporte", [440, 300])
w.chain("Quando um fluxo falhar", "Montar aviso", "Avisar suporte")
w.save("99-erros.json", errwf=False)
print("ok", sorted(os.listdir(OUT)))
