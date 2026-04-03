// Unit tests for MCP service

const { checkConnection } = require('../services/mcp');

describe('MCP Service', () => {
  describe('checkConnection', () => {
    it('should return connection status', async () => {
      const result = await checkConnection();
      expect(typeof result).toBe('boolean');
    });
  });
});
