class BaseAdapter {
  async pay(params) { throw new Error('Not implemented'); }
  verifyCallback(data) { throw new Error('Not implemented'); }
  async queryStatus(transactionId) { throw new Error('Not implemented'); }
  getChannelName() { throw new Error('Not implemented'); }
}

module.exports = BaseAdapter;
