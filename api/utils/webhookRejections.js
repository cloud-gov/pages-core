const { logger } = require('../../winston');

class WebhookSignatureError extends Error {}

function logRejection() {
  logger.warn('Rejected GitHub webhook signature');
}

module.exports = { WebhookSignatureError, logRejection };
