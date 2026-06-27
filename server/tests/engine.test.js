const { executeWorkflow, getAllModules, getModule } = require('../src/services/engine');

describe('Engine', () => {
  describe('getAllModules', () => {
    it('should return all built-in modules', () => {
      const modules = getAllModules();
      expect(modules.length).toBeGreaterThan(0);
      expect(modules.find(m => m.type === 'http-request')).toBeTruthy();
      expect(modules.find(m => m.type === 'function')).toBeTruthy();
    });
  });

  describe('getModule', () => {
    it('should return a specific module', () => {
      const mod = getModule('delay');
      expect(mod).toBeTruthy();
      expect(mod.name).toBe('Delay');
    });

    it('should return null for unknown module', () => {
      expect(getModule('nonexistent')).toBeNull();
    });
  });

  describe('executeWorkflow', () => {
    it('should execute a simple delay workflow', async () => {
      const nodes = [
        { id: '1', type: 'delay', config: { duration: 10 } },
      ];
      const edges = [];
      const result = await executeWorkflow(nodes, edges);
      expect(result.outputs['1'].done).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it('should execute chained nodes', async () => {
      const nodes = [
        { id: '1', type: 'delay', config: { duration: 5 } },
        { id: '2', type: 'logger', config: { level: 'info', prefix: '[Test]' } },
      ];
      const edges = [
        { id: 'e1', source: '1', target: '2', sourceHandle: 'done', targetHandle: 'message' },
      ];
      const result = await executeWorkflow(nodes, edges);
      expect(result.outputs['1'].done).toBe(true);
      expect(result.outputs['2'].logged).toBe(true);
    });

    it('should handle unknown node types', async () => {
      const nodes = [
        { id: '1', type: 'nonexistent', config: {} },
      ];
      const result = await executeWorkflow(nodes, []);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });
});
