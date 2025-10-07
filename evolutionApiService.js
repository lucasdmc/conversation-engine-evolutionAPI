import axios from 'axios';
import logger from './utils/logger.js';

const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL || 'http://localhost:8080';
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY || '';

// Cliente HTTP configurado para Evolution API
const evolutionClient = axios.create({
  baseURL: EVOLUTION_API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'apikey': EVOLUTION_API_KEY,
  },
});

/**
 * Criar uma nova instância no Evolution API
 * @param {Object} params
 * @param {string} params.instanceName - Nome da instância
 * @param {boolean} params.qrcode - Se deve retornar QR code
 * @param {string} params.traceId - ID de rastreamento
 */
export async function createInstance({ instanceName, qrcode = true, integration = 'WHATSAPP-BAILEYS', traceId }) {
  try {
    logger.info('[EvolutionAPI] Criando instância', { traceId, instanceName });
    
    const response = await evolutionClient.post('/instance/create', {
      instanceName,
      qrcode,
      integration,
    });

    logger.info('[EvolutionAPI] Instância criada com sucesso', { 
      traceId, 
      instanceName,
      status: response.status 
    });

    return response.data;
  } catch (error) {
    logger.error('[EvolutionAPI] Erro ao criar instância', {
      traceId,
      instanceName,
      status: error.response?.status,
      error: error.response?.data || error.message,
    });
    throw new Error(`Erro ao criar instância: ${error.response?.data?.message || error.message}`);
  }
}

/**
 * Conectar uma instância e obter QR code
 * @param {Object} params
 * @param {string} params.instanceName - Nome da instância
 * @param {string} params.traceId - ID de rastreamento
 */
export async function connectInstance({ instanceName, traceId }) {
  try {
    logger.info('[EvolutionAPI] Conectando instância', { traceId, instanceName });
    
    const response = await evolutionClient.get(`/instance/connect/${instanceName}`);

    logger.info('[EvolutionAPI] QR code obtido', { 
      traceId, 
      instanceName,
      hasQrcode: !!response.data?.qrcode 
    });

    return response.data;
  } catch (error) {
    logger.error('[EvolutionAPI] Erro ao conectar instância', {
      traceId,
      instanceName,
      status: error.response?.status,
      error: error.response?.data || error.message,
    });
    throw new Error(`Erro ao conectar instância: ${error.response?.data?.message || error.message}`);
  }
}

/**
 * Verificar status de conexão de uma instância
 * @param {Object} params
 * @param {string} params.instanceName - Nome da instância
 * @param {string} params.traceId - ID de rastreamento
 */
export async function getConnectionState({ instanceName, traceId }) {
  try {
    logger.info('[EvolutionAPI] Verificando status da conexão', { traceId, instanceName });
    
    const response = await evolutionClient.get(`/instance/connectionState/${instanceName}`);

    logger.info('[EvolutionAPI] Status obtido', { 
      traceId, 
      instanceName,
      state: response.data?.state 
    });

    return response.data;
  } catch (error) {
    logger.error('[EvolutionAPI] Erro ao verificar status', {
      traceId,
      instanceName,
      status: error.response?.status,
      error: error.response?.data || error.message,
    });
    throw new Error(`Erro ao verificar status: ${error.response?.data?.message || error.message}`);
  }
}

/**
 * Listar contatos de uma instância
 * @param {Object} params
 * @param {string} params.instanceName - Nome da instância
 * @param {string} params.traceId - ID de rastreamento
 */
export async function fetchContacts({ instanceName, traceId }) {
  try {
    logger.info('[EvolutionAPI] Buscando contatos', { traceId, instanceName });
    
    const response = await evolutionClient.get(`/chat/findContacts/${instanceName}`);

    const contacts = response.data || [];
    logger.info('[EvolutionAPI] Contatos obtidos', { 
      traceId, 
      instanceName,
      count: Array.isArray(contacts) ? contacts.length : 0 
    });

    return contacts;
  } catch (error) {
    logger.error('[EvolutionAPI] Erro ao buscar contatos', {
      traceId,
      instanceName,
      status: error.response?.status,
      error: error.response?.data || error.message,
    });
    throw new Error(`Erro ao buscar contatos: ${error.response?.data?.message || error.message}`);
  }
}

/**
 * Listar todas as instâncias
 * @param {Object} params
 * @param {string} params.traceId - ID de rastreamento
 */
export async function fetchInstances({ traceId }) {
  try {
    logger.info('[EvolutionAPI] Listando todas as instâncias', { traceId });
    
    const response = await evolutionClient.get('/instance/fetchInstances');

    const instances = response.data || [];
    logger.info('[EvolutionAPI] Instâncias listadas', { 
      traceId,
      count: Array.isArray(instances) ? instances.length : 0 
    });

    return instances;
  } catch (error) {
    logger.error('[EvolutionAPI] Erro ao listar instâncias', {
      traceId,
      status: error.response?.status,
      error: error.response?.data || error.message,
    });
    throw new Error(`Erro ao listar instâncias: ${error.response?.data?.message || error.message}`);
  }
}

/**
 * Enviar mensagem de texto via Evolution API
 * @param {Object} params
 * @param {string} params.instanceName - Nome da instância
 * @param {string} params.number - Número do destinatário (com código do país)
 * @param {string} params.text - Texto da mensagem
 * @param {string} params.traceId - ID de rastreamento
 */
export async function sendTextMessage({ instanceName, number, text, traceId }) {
  try {
    logger.info('[EvolutionAPI] Enviando mensagem de texto', { 
      traceId, 
      instanceName, 
      number,
      textLength: text.length 
    });
    
    const response = await evolutionClient.post(`/message/sendText/${instanceName}`, {
      number,
      text,
    });

    logger.info('[EvolutionAPI] Mensagem enviada', { 
      traceId, 
      instanceName,
      messageId: response.data?.key?.id 
    });

    return response.data;
  } catch (error) {
    logger.error('[EvolutionAPI] Erro ao enviar mensagem', {
      traceId,
      instanceName,
      number,
      status: error.response?.status,
      error: error.response?.data || error.message,
    });
    throw new Error(`Erro ao enviar mensagem: ${error.response?.data?.message || error.message}`);
  }
}

/**
 * Enviar mensagem de mídia via Evolution API
 * @param {Object} params
 * @param {string} params.instanceName - Nome da instância
 * @param {string} params.number - Número do destinatário
 * @param {string} params.mediatype - Tipo de mídia (image, video, audio, document)
 * @param {string} params.media - URL ou base64 da mídia
 * @param {string} params.caption - Legenda da mídia (opcional)
 * @param {string} params.traceId - ID de rastreamento
 */
export async function sendMediaMessage({ instanceName, number, mediatype, media, caption, traceId }) {
  try {
    logger.info('[EvolutionAPI] Enviando mensagem de mídia', { 
      traceId, 
      instanceName, 
      number,
      mediatype 
    });
    
    const payload = {
      number,
      mediatype,
      media,
    };

    if (caption) {
      payload.caption = caption;
    }

    const response = await evolutionClient.post(`/message/sendMedia/${instanceName}`, payload);

    logger.info('[EvolutionAPI] Mídia enviada', { 
      traceId, 
      instanceName,
      messageId: response.data?.key?.id 
    });

    return response.data;
  } catch (error) {
    logger.error('[EvolutionAPI] Erro ao enviar mídia', {
      traceId,
      instanceName,
      number,
      mediatype,
      status: error.response?.status,
      error: error.response?.data || error.message,
    });
    throw new Error(`Erro ao enviar mídia: ${error.response?.data?.message || error.message}`);
  }
}

/**
 * Deletar uma instância
 * @param {Object} params
 * @param {string} params.instanceName - Nome da instância
 * @param {string} params.traceId - ID de rastreamento
 */
export async function deleteInstance({ instanceName, traceId }) {
  try {
    logger.info('[EvolutionAPI] Deletando instância', { traceId, instanceName });
    
    const response = await evolutionClient.delete(`/instance/delete/${instanceName}`);

    logger.info('[EvolutionAPI] Instância deletada', { 
      traceId, 
      instanceName 
    });

    return response.data;
  } catch (error) {
    logger.error('[EvolutionAPI] Erro ao deletar instância', {
      traceId,
      instanceName,
      status: error.response?.status,
      error: error.response?.data || error.message,
    });
    throw new Error(`Erro ao deletar instância: ${error.response?.data?.message || error.message}`);
  }
}

/**
 * Desconectar uma instância (logout do WhatsApp)
 * @param {Object} params
 * @param {string} params.instanceName - Nome da instância
 * @param {string} params.traceId - ID de rastreamento
 */
export async function logoutInstance({ instanceName, traceId }) {
  try {
    logger.info('[EvolutionAPI] Desconectando instância', { traceId, instanceName });
    
    const response = await evolutionClient.delete(`/instance/logout/${instanceName}`);

    logger.info('[EvolutionAPI] Instância desconectada', { 
      traceId, 
      instanceName 
    });

    return response.data;
  } catch (error) {
    logger.error('[EvolutionAPI] Erro ao desconectar instância', {
      traceId,
      instanceName,
      status: error.response?.status,
      error: error.response?.data || error.message,
    });
    throw new Error(`Erro ao desconectar instância: ${error.response?.data?.message || error.message}`);
  }
}

/**
 * Verificar se o Evolution API está disponível
 */
export async function checkHealth() {
  try {
    const response = await evolutionClient.get('/');
    return {
      available: true,
      version: response.data?.version,
      message: response.data?.message,
    };
  } catch (error) {
    logger.error('[EvolutionAPI] API não está disponível', {
      error: error.message,
    });
    return {
      available: false,
      error: error.message,
    };
  }
}

export default {
  createInstance,
  connectInstance,
  getConnectionState,
  fetchContacts,
  fetchInstances,
  sendTextMessage,
  sendMediaMessage,
  deleteInstance,
  logoutInstance,
  checkHealth,
};

