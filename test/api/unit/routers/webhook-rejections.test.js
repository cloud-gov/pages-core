const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('Webhook rejection logging', () => {
  it('logs a simple warning for each rejection', () => {
    const warn = sinon.spy();
    const { logRejection } = proxyquire('../../../../api/utils/webhookRejections', {
      '../../winston': { logger: { warn }, '@noCallThru': true },
    });
    logRejection();
    logRejection();
    sinon.assert.calledTwice(warn);
    sinon.assert.alwaysCalledWithExactly(warn, 'Rejected GitHub webhook signature');
  });
});
