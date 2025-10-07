# Integração Evolution API - Guia Completo

Este documento explica como usar a integração da Evolution API no motor de conversação.

## 📋 Pré-requisitos

1. Evolution API rodando em `http://localhost:8080`
2. Motor de conversação rodando em `http://localhost:3001`
3. Variáveis de ambiente configuradas no `.env`:
   ```
   EVOLUTION_API_URL=http://localhost:8080
   EVOLUTION_API_KEY=EvolutionAPI-SecureToken-2025-ChangeMePlease
   ```

## 🚀 Endpoints Disponíveis

### 1. Verificar Saúde da API

```bash
curl http://localhost:3001/api/evolution/health
```

### 2. Criar Instância WhatsApp

```bash
curl -X POST http://localhost:3001/api/evolution/instance/create \
  -H "Content-Type: application/json" \
  -d '{
    "instanceName": "minha-instancia",
    "qrcode": true
  }'
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "instance": {
      "instanceName": "minha-instancia",
      "instanceId": "uuid-aqui",
      "status": "connecting"
    }
  }
}
```

### 3. Obter QR Code para Conectar

```bash
curl http://localhost:3001/api/evolution/instance/minha-instancia/connect
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "qrcode": {
      "base64": "data:image/png;base64,...",
      "pairingCode": "ABCD-EFGH"
    }
  }
}
```

**Como usar o QR Code:**
- Abra o WhatsApp no celular
- Vá em Menu > Aparelhos conectados
- Toque em "Conectar um aparelho"
- Escaneie o QR code ou use o código de pareamento

### 4. Verificar Status da Conexão

```bash
curl http://localhost:3001/api/evolution/instance/minha-instancia/status
```

**Possíveis status:**
- `connecting`: Aguardando escaneamento do QR code
- `open`: Conectado e pronto para enviar mensagens
- `close`: Desconectado

### 5. Listar Todas as Instâncias

```bash
curl http://localhost:3001/api/evolution/instances
```

### 6. Listar Contatos do WhatsApp

```bash
curl http://localhost:3001/api/evolution/instance/minha-instancia/contacts
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "contacts": [
      {
        "id": "5511999999999@s.whatsapp.net",
        "name": "Nome do Contato",
        "notify": "Nome Exibido"
      }
    ],
    "count": 1
  }
}
```

### 7. Enviar Mensagem de Texto

```bash
curl -X POST http://localhost:3001/api/evolution/message/send \
  -H "Content-Type: application/json" \
  -d '{
    "instanceName": "minha-instancia",
    "number": "5511999999999",
    "text": "Olá! Esta é uma mensagem de teste."
  }'
```

### 8. Enviar Mensagem com Mídia

```bash
curl -X POST http://localhost:3001/api/evolution/message/send-media \
  -H "Content-Type: application/json" \
  -d '{
    "instanceName": "minha-instancia",
    "number": "5511999999999",
    "mediatype": "image",
    "media": "https://exemplo.com/imagem.jpg",
    "caption": "Legenda da imagem"
  }'
```

**Tipos de mídia suportados:**
- `image`: Imagens (JPG, PNG, GIF)
- `video`: Vídeos (MP4, AVI, etc)
- `audio`: Áudios (MP3, OGG, etc)
- `document`: Documentos (PDF, DOCX, etc)

### 9. Desconectar Instância (Logout)

```bash
curl -X POST http://localhost:3001/api/evolution/instance/minha-instancia/logout
```

### 10. Deletar Instância

```bash
curl -X DELETE http://localhost:3001/api/evolution/instance/minha-instancia
```

## 🔗 Webhook para Receber Mensagens

O motor de conversação possui um webhook configurado em:
```
POST http://localhost:3001/webhook/evolution
```

Para configurar na Evolution API, acesse o Manager Web em `http://localhost:8080/manager` ou configure via API.

**Formato do webhook:**
```json
{
  "event": "messages.upsert",
  "instance": "minha-instancia",
  "data": {
    "messages": [
      {
        "key": {
          "remoteJid": "5511999999999@s.whatsapp.net",
          "fromMe": false,
          "id": "message-id"
        },
        "message": {
          "conversation": "Texto da mensagem"
        }
      }
    ]
  }
}
```

Quando uma mensagem é recebida:
1. O webhook processa a mensagem
2. Envia para o conversation engine
3. Gera uma resposta automática
4. Envia a resposta de volta via WhatsApp

## 🎯 Fluxo Completo de Uso

### Passo 1: Criar e Conectar Instância

```bash
# 1. Criar instância
curl -X POST http://localhost:3001/api/evolution/instance/create \
  -H "Content-Type: application/json" \
  -d '{"instanceName": "atendimento", "qrcode": true}'

# 2. Obter QR code
curl http://localhost:3001/api/evolution/instance/atendimento/connect

# 3. Escanear QR code no WhatsApp

# 4. Verificar conexão
curl http://localhost:3001/api/evolution/instance/atendimento/status
```

### Passo 2: Listar Contatos

```bash
curl http://localhost:3001/api/evolution/instance/atendimento/contacts
```

### Passo 3: Enviar Mensagem

```bash
curl -X POST http://localhost:3001/api/evolution/message/send \
  -H "Content-Type: application/json" \
  -d '{
    "instanceName": "atendimento",
    "number": "5511999999999",
    "text": "Olá! Como posso ajudar?"
  }'
```

## 🔧 Troubleshooting

### Erro: "Invalid integration"

A instância precisa especificar o tipo de integração. O serviço já faz isso automaticamente, mas se criar manualmente:

```bash
curl -X POST http://localhost:8080/instance/create \
  -H "apikey: EvolutionAPI-SecureToken-2025-ChangeMePlease" \
  -d '{
    "instanceName": "teste",
    "integration": "WHATSAPP-BAILEYS"
  }'
```

### Erro: "API not available"

Verifique se a Evolution API está rodando:
```bash
curl http://localhost:8080/
```

### QR Code não aparece

O QR code é gerado após alguns segundos. Aguarde e tente novamente:
```bash
sleep 5 && curl http://localhost:3001/api/evolution/instance/nome/connect
```

### Instância desconecta constantemente

Isso pode ocorrer se o WhatsApp detectar comportamento suspeito. Use delays entre mensagens e não envie spam.

## 📚 Documentação Adicional

- Evolution API: https://doc.evolution-api.com
- Baileys (biblioteca base): https://github.com/WhiskeySockets/Baileys

## 🔐 Segurança

⚠️ **IMPORTANTE:**
- Sempre altere a `EVOLUTION_API_KEY` em produção
- Não exponha os endpoints publicamente sem autenticação
- Use HTTPS em produção
- Implemente rate limiting para prevenir abuso

---

**Última atualização:** Outubro 2025
