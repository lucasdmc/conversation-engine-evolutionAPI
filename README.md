# Integração Evolution API - Motor de Conversação

Este repositório contém a implementação completa da integração entre o Motor de Conversação e a Evolution API (WhatsApp Web/Baileys).

## 📋 Visão Geral

A Evolution API permite conectar instâncias do WhatsApp via WhatsApp Web, fornecendo uma alternativa ao WhatsApp Business API oficial da Meta. Esta integração adiciona suporte completo para:

- ✅ Criar e gerenciar instâncias WhatsApp
- ✅ Conectar via QR Code
- ✅ Enviar mensagens (texto e mídia)
- ✅ Listar contatos
- ✅ Receber mensagens via webhook
- ✅ Integração com conversation engine para respostas automáticas

## 🗂️ Estrutura de Arquivos

```
conversation-engine-evolutionAPI/
├── evolutionApiService.js      # Serviço para comunicação com Evolution API
├── evolution.js                # Rotas REST para gerenciar instâncias
├── webhook-evolution.js        # Webhook para receber mensagens
├── .env.example                # Exemplo de configuração
├── EVOLUTION_API_INTEGRATION.md # Documentação completa de uso
└── README.md                   # Este arquivo
```

## 🚀 Como Integrar ao Seu Projeto

### 1. Copiar Arquivos

Copie os arquivos para o seu projeto:

```bash
# Serviço
cp evolutionApiService.js seu-projeto/services/

# Rotas
cp evolution.js seu-projeto/routes/
cp webhook-evolution.js seu-projeto/routes/
```

### 2. Configurar Variáveis de Ambiente

Adicione ao seu `.env`:

```bash
# Evolution API
EVOLUTION_API_URL=http://localhost:8080
EVOLUTION_API_KEY=sua-chave-api-aqui
```

### 3. Registrar Rotas no Server

No seu `server.js`:

```javascript
import evolutionRoutes from './routes/evolution.js';
import createEvolutionWebhookRouter from './routes/webhook-evolution.js';

// Registrar rotas
app.use('/api/evolution', evolutionRoutes);
app.use('/webhook', createEvolutionWebhookRouter({ conversationEngine }));
```

### 4. Instalar Evolution API

Siga as instruções em: https://doc.evolution-api.com

Ou use Docker:

```bash
docker run -d \
  -p 8080:8080 \
  -e AUTHENTICATION_API_KEY=sua-chave \
  atendai/evolution-api:latest
```

## 📚 Documentação Completa

Consulte o arquivo [EVOLUTION_API_INTEGRATION.md](./EVOLUTION_API_INTEGRATION.md) para:
- Guia completo de uso
- Exemplos de todos os endpoints
- Troubleshooting
- Fluxo de integração passo a passo

## 🔧 Requisitos

- Node.js >= 18.0.0
- Evolution API rodando (local ou remoto)
- Axios (para requisições HTTP)
- Express (para rotas)

## 📝 Endpoints Disponíveis

### Gerenciamento de Instâncias

- `POST /api/evolution/instance/create` - Criar instância
- `GET /api/evolution/instance/:name/connect` - Obter QR code
- `GET /api/evolution/instance/:name/status` - Verificar status
- `GET /api/evolution/instances` - Listar todas
- `DELETE /api/evolution/instance/:name` - Deletar instância

### Mensagens

- `POST /api/evolution/message/send` - Enviar texto
- `POST /api/evolution/message/send-media` - Enviar mídia

### Contatos

- `GET /api/evolution/instance/:name/contacts` - Listar contatos

### Webhook

- `POST /webhook/evolution` - Receber eventos da Evolution API

## 🎯 Exemplo de Uso

```bash
# 1. Criar instância
curl -X POST http://localhost:3001/api/evolution/instance/create \
  -H "Content-Type: application/json" \
  -d '{"instanceName": "atendimento"}'

# 2. Obter QR code
curl http://localhost:3001/api/evolution/instance/atendimento/connect

# 3. Listar contatos
curl http://localhost:3001/api/evolution/instance/atendimento/contacts

# 4. Enviar mensagem
curl -X POST http://localhost:3001/api/evolution/message/send \
  -H "Content-Type: application/json" \
  -d '{
    "instanceName": "atendimento",
    "number": "5511999999999",
    "text": "Olá!"
  }'
```

## 🔐 Segurança

- Sempre use HTTPS em produção
- Mantenha a `EVOLUTION_API_KEY` segura
- Não exponha endpoints publicamente sem autenticação
- Implemente rate limiting

## 🤝 Contribuindo

Este é um projeto de referência. Sinta-se livre para:
- Fazer fork
- Sugerir melhorias
- Reportar issues
- Contribuir com PRs

## 📄 Licença

MIT License - Sinta-se livre para usar em seus projetos

## 🔗 Links Úteis

- [Evolution API - Documentação Oficial](https://doc.evolution-api.com)
- [Evolution API - GitHub](https://github.com/EvolutionAPI/evolution-api)
- [Baileys - WhatsApp Web Library](https://github.com/WhiskeySockets/Baileys)

---

**Data de criação:** Outubro 2025  
**Autor:** Motor de Conversação - Evolution API Integration
