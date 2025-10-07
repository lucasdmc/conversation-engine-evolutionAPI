import express from 'express';
import { generateTraceId } from '../services/utils/trace.js';
import logger from '../services/utils/logger.js';
import * as evolutionService from '../services/evolutionApiService.js';

/**
 * Cria um router para webhooks da Evolution API
 * @param {Object} options
 * @param {Object} options.conversationEngine - Motor de conversação
 */
export default function createEvolutionWebhookRouter({ conversationEngine }) {
  const router = express.Router();

  /**
   * POST /webhook/evolution
   * Recebe eventos da Evolution API
   * 
   * Eventos suportados:
   * - messages.upsert: Nova mensagem recebida
   * - connection.update: Atualização de status de conexão
   * - qrcode.updated: QR code atualizado
   */
  router.post('/evolution', async (req, res) => {
    const traceId = req.traceId || generateTraceId();
    
    try {
      const { event, instance, data } = req.body;

      logger.info('[Evolution Webhook] Evento recebido', {
        traceId,
        event,
        instance,
        dataKeys: data ? Object.keys(data) : [],
      });

      // Responder imediatamente
      res.status(200).json({ success: true, traceId });

      // Processar evento de forma assíncrona
      processEvolutionEvent({
        event,
        instance,
        data,
        conversationEngine,
        traceId,
      }).catch((error) => {
        logger.error('[Evolution Webhook] Erro ao processar evento', {
          traceId,
          error: error.message,
        });
      });
    } catch (error) {
      logger.error('[Evolution Webhook] Erro ao receber webhook', {
        traceId,
        error: error.message,
      });
      res.status(500).json({ success: false, error: error.message });
    }
  });

  return router;
}

/**
 * Processa eventos recebidos da Evolution API
 */
async function processEvolutionEvent({ event, instance, data, conversationEngine, traceId }) {
  try {
    switch (event) {
      case 'messages.upsert':
        await handleNewMessage({ instance, data, conversationEngine, traceId });
        break;

      case 'connection.update':
        await handleConnectionUpdate({ instance, data, traceId });
        break;

      case 'qrcode.updated':
        await handleQrCodeUpdate({ instance, data, traceId });
        break;

      default:
        logger.debug('[Evolution Webhook] Evento não processado', {
          traceId,
          event,
        });
    }
  } catch (error) {
    logger.error('[Evolution Webhook] Erro ao processar evento', {
      traceId,
      event,
      error: error.message,
    });
    throw error;
  }
}

/**
 * Processa novas mensagens recebidas
 */
async function handleNewMessage({ instance, data, conversationEngine, traceId }) {
  try {
    const message = data?.messages?.[0];
    
    if (!message) {
      logger.warn('[Evolution Webhook] Mensagem vazia', { traceId });
      return;
    }

    // Ignorar mensagens enviadas por nós
    if (message.key?.fromMe) {
      logger.debug('[Evolution Webhook] Ignorando mensagem própria', { traceId });
      return;
    }

    // Extrair informações da mensagem
    const from = message.key?.remoteJid;
    const messageText = message.message?.conversation || 
                       message.message?.extendedTextMessage?.text ||
                       '';

    if (!messageText) {
      logger.debug('[Evolution Webhook] Mensagem sem texto', { traceId });
      return;
    }

    logger.info('[Evolution Webhook] Processando mensagem', {
      traceId,
      from,
      textLength: messageText.length,
    });

    // Processar com o conversation engine
    const conversationId = `evolution-${instance}-${from}`;
    const result = await conversationEngine.processMessage({
      conversationId,
      message: messageText,
      metadata: {
        source: 'evolution',
        instance,
        from,
        messageId: message.key?.id,
      },
    });

    logger.info('[Evolution Webhook] Resposta gerada', {
      traceId,
      conversationId,
      responseLength: result.response?.length,
    });

    // Enviar resposta via Evolution API
    if (result.response) {
      await evolutionService.sendTextMessage({
        instanceName: instance,
        number: from,
        text: result.response,
        traceId,
      });

      logger.info('[Evolution Webhook] Resposta enviada', {
        traceId,
        to: from,
      });
    }

    // Se houver múltiplas respostas, enviar todas
    if (result.responses && result.responses.length > 1) {
      for (let i = 1; i < result.responses.length; i++) {
        const response = result.responses[i];
        
        // Pequeno delay entre mensagens
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        await evolutionService.sendTextMessage({
          instanceName: instance,
          number: from,
          text: response,
          traceId,
        });
      }
    }
  } catch (error) {
    logger.error('[Evolution Webhook] Erro ao processar nova mensagem', {
      traceId,
      error: error.message,
    });
    throw error;
  }
}

/**
 * Processa atualizações de conexão
 */
async function handleConnectionUpdate({ instance, data, traceId }) {
  try {
    const state = data?.state;
    
    logger.info('[Evolution Webhook] Atualização de conexão', {
      traceId,
      instance,
      state,
    });

    // Aqui você pode adicionar lógica para notificações, logs, etc.
    // Por exemplo, enviar email quando uma instância desconectar

    if (state === 'close') {
      logger.warn('[Evolution Webhook] Instância desconectada', {
        traceId,
        instance,
      });
    } else if (state === 'open') {
      logger.info('[Evolution Webhook] Instância conectada', {
        traceId,
        instance,
      });
    }
  } catch (error) {
    logger.error('[Evolution Webhook] Erro ao processar atualização de conexão', {
      traceId,
      error: error.message,
    });
    throw error;
  }
}

/**
 * Processa atualizações de QR code
 */
async function handleQrCodeUpdate({ instance, data, traceId }) {
  try {
    logger.info('[Evolution Webhook] QR code atualizado', {
      traceId,
      instance,
      hasQrcode: !!data?.qrcode,
    });

    // Aqui você pode adicionar lógica para:
    // - Salvar QR code em banco de dados
    // - Enviar QR code por email
    // - Notificar usuário via outro canal
  } catch (error) {
    logger.error('[Evolution Webhook] Erro ao processar atualização de QR code', {
      traceId,
      error: error.message,
    });
    throw error;
  }
}

