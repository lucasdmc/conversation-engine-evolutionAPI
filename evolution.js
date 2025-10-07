import express from 'express';
import { generateTraceId } from '../services/utils/trace.js';
import logger from '../services/utils/logger.js';
import * as evolutionService from '../services/evolutionApiService.js';

const router = express.Router();

/**
 * POST /api/evolution/instance/create
 * Criar uma nova instância no Evolution API
 * 
 * Body: { instanceName: string, qrcode?: boolean }
 */
router.post('/instance/create', async (req, res) => {
  const traceId = req.traceId || generateTraceId();
  
  try {
    const { instanceName, qrcode = true } = req.body;

    if (!instanceName) {
      return res.status(400).json({
        success: false,
        error: 'instanceName é obrigatório',
      });
    }

    logger.info('[Evolution Routes] Criando instância', { traceId, instanceName });

    const result = await evolutionService.createInstance({
      instanceName,
      qrcode,
      traceId,
    });

    res.json({
      success: true,
      data: result,
      traceId,
    });
  } catch (error) {
    logger.error('[Evolution Routes] Erro ao criar instância', { 
      traceId, 
      error: error.message 
    });
    res.status(500).json({
      success: false,
      error: error.message,
      traceId,
    });
  }
});

/**
 * GET /api/evolution/instance/:name/connect
 * Conectar uma instância e obter QR code
 */
router.get('/instance/:name/connect', async (req, res) => {
  const traceId = req.traceId || generateTraceId();
  
  try {
    const { name } = req.params;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Nome da instância é obrigatório',
      });
    }

    logger.info('[Evolution Routes] Conectando instância', { traceId, instanceName: name });

    const result = await evolutionService.connectInstance({
      instanceName: name,
      traceId,
    });

    res.json({
      success: true,
      data: result,
      traceId,
    });
  } catch (error) {
    logger.error('[Evolution Routes] Erro ao conectar instância', { 
      traceId, 
      error: error.message 
    });
    res.status(500).json({
      success: false,
      error: error.message,
      traceId,
    });
  }
});

/**
 * GET /api/evolution/instance/:name/status
 * Verificar status de conexão da instância
 */
router.get('/instance/:name/status', async (req, res) => {
  const traceId = req.traceId || generateTraceId();
  
  try {
    const { name } = req.params;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Nome da instância é obrigatório',
      });
    }

    logger.info('[Evolution Routes] Verificando status', { traceId, instanceName: name });

    const result = await evolutionService.getConnectionState({
      instanceName: name,
      traceId,
    });

    res.json({
      success: true,
      data: result,
      traceId,
    });
  } catch (error) {
    logger.error('[Evolution Routes] Erro ao verificar status', { 
      traceId, 
      error: error.message 
    });
    res.status(500).json({
      success: false,
      error: error.message,
      traceId,
    });
  }
});

/**
 * GET /api/evolution/instance/:name/contacts
 * Listar contatos do WhatsApp da instância
 */
router.get('/instance/:name/contacts', async (req, res) => {
  const traceId = req.traceId || generateTraceId();
  
  try {
    const { name } = req.params;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Nome da instância é obrigatório',
      });
    }

    logger.info('[Evolution Routes] Buscando contatos', { traceId, instanceName: name });

    const contacts = await evolutionService.fetchContacts({
      instanceName: name,
      traceId,
    });

    res.json({
      success: true,
      data: {
        contacts,
        count: Array.isArray(contacts) ? contacts.length : 0,
      },
      traceId,
    });
  } catch (error) {
    logger.error('[Evolution Routes] Erro ao buscar contatos', { 
      traceId, 
      error: error.message 
    });
    res.status(500).json({
      success: false,
      error: error.message,
      traceId,
    });
  }
});

/**
 * GET /api/evolution/instances
 * Listar todas as instâncias
 */
router.get('/instances', async (req, res) => {
  const traceId = req.traceId || generateTraceId();
  
  try {
    logger.info('[Evolution Routes] Listando instâncias', { traceId });

    const instances = await evolutionService.fetchInstances({ traceId });

    res.json({
      success: true,
      data: {
        instances,
        count: Array.isArray(instances) ? instances.length : 0,
      },
      traceId,
    });
  } catch (error) {
    logger.error('[Evolution Routes] Erro ao listar instâncias', { 
      traceId, 
      error: error.message 
    });
    res.status(500).json({
      success: false,
      error: error.message,
      traceId,
    });
  }
});

/**
 * POST /api/evolution/message/send
 * Enviar mensagem de texto via Evolution API
 * 
 * Body: { 
 *   instanceName: string, 
 *   number: string, 
 *   text: string 
 * }
 */
router.post('/message/send', async (req, res) => {
  const traceId = req.traceId || generateTraceId();
  
  try {
    const { instanceName, number, text } = req.body;

    if (!instanceName || !number || !text) {
      return res.status(400).json({
        success: false,
        error: 'instanceName, number e text são obrigatórios',
      });
    }

    logger.info('[Evolution Routes] Enviando mensagem', { 
      traceId, 
      instanceName, 
      number 
    });

    const result = await evolutionService.sendTextMessage({
      instanceName,
      number,
      text,
      traceId,
    });

    res.json({
      success: true,
      data: result,
      traceId,
    });
  } catch (error) {
    logger.error('[Evolution Routes] Erro ao enviar mensagem', { 
      traceId, 
      error: error.message 
    });
    res.status(500).json({
      success: false,
      error: error.message,
      traceId,
    });
  }
});

/**
 * POST /api/evolution/message/send-media
 * Enviar mensagem de mídia via Evolution API
 * 
 * Body: { 
 *   instanceName: string, 
 *   number: string, 
 *   mediatype: 'image' | 'video' | 'audio' | 'document',
 *   media: string (URL ou base64),
 *   caption?: string
 * }
 */
router.post('/message/send-media', async (req, res) => {
  const traceId = req.traceId || generateTraceId();
  
  try {
    const { instanceName, number, mediatype, media, caption } = req.body;

    if (!instanceName || !number || !mediatype || !media) {
      return res.status(400).json({
        success: false,
        error: 'instanceName, number, mediatype e media são obrigatórios',
      });
    }

    logger.info('[Evolution Routes] Enviando mídia', { 
      traceId, 
      instanceName, 
      number,
      mediatype 
    });

    const result = await evolutionService.sendMediaMessage({
      instanceName,
      number,
      mediatype,
      media,
      caption,
      traceId,
    });

    res.json({
      success: true,
      data: result,
      traceId,
    });
  } catch (error) {
    logger.error('[Evolution Routes] Erro ao enviar mídia', { 
      traceId, 
      error: error.message 
    });
    res.status(500).json({
      success: false,
      error: error.message,
      traceId,
    });
  }
});

/**
 * DELETE /api/evolution/instance/:name
 * Deletar uma instância
 */
router.delete('/instance/:name', async (req, res) => {
  const traceId = req.traceId || generateTraceId();
  
  try {
    const { name } = req.params;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Nome da instância é obrigatório',
      });
    }

    logger.info('[Evolution Routes] Deletando instância', { traceId, instanceName: name });

    const result = await evolutionService.deleteInstance({
      instanceName: name,
      traceId,
    });

    res.json({
      success: true,
      data: result,
      traceId,
    });
  } catch (error) {
    logger.error('[Evolution Routes] Erro ao deletar instância', { 
      traceId, 
      error: error.message 
    });
    res.status(500).json({
      success: false,
      error: error.message,
      traceId,
    });
  }
});

/**
 * POST /api/evolution/instance/:name/logout
 * Desconectar (logout) uma instância
 */
router.post('/instance/:name/logout', async (req, res) => {
  const traceId = req.traceId || generateTraceId();
  
  try {
    const { name } = req.params;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Nome da instância é obrigatório',
      });
    }

    logger.info('[Evolution Routes] Desconectando instância', { traceId, instanceName: name });

    const result = await evolutionService.logoutInstance({
      instanceName: name,
      traceId,
    });

    res.json({
      success: true,
      data: result,
      traceId,
    });
  } catch (error) {
    logger.error('[Evolution Routes] Erro ao desconectar instância', { 
      traceId, 
      error: error.message 
    });
    res.status(500).json({
      success: false,
      error: error.message,
      traceId,
    });
  }
});

/**
 * GET /api/evolution/health
 * Verificar saúde do Evolution API
 */
router.get('/health', async (req, res) => {
  const traceId = req.traceId || generateTraceId();
  
  try {
    logger.info('[Evolution Routes] Verificando saúde da API', { traceId });

    const health = await evolutionService.checkHealth();

    res.json({
      success: true,
      data: health,
      traceId,
    });
  } catch (error) {
    logger.error('[Evolution Routes] Erro ao verificar saúde', { 
      traceId, 
      error: error.message 
    });
    res.status(500).json({
      success: false,
      error: error.message,
      traceId,
    });
  }
});

export default router;

