const { NodeVM } = require('vm2');

const BUILTIN_MODULES = {
  'http-request': {
    name: 'HTTP Request',
    category: 'network',
    icon: 'globe',
    inputs: ['trigger'],
    outputs: ['response', 'error'],
    defaultConfig: {
      method: 'GET',
      url: '',
      headers: {},
      body: '',
    },
    handler: async (config, inputs) => {
      const url = config.url || inputs.url;
      if (!url) throw new Error('URL is required');
      const response = await fetch(url, {
        method: config.method || 'GET',
        headers: config.headers || {},
        body: config.method !== 'GET' ? config.body : undefined,
      });
      const data = await response.text();
      return { response: { status: response.status, data }, error: null };
    },
  },
  'function': {
    name: 'Custom Function',
    category: 'logic',
    icon: 'code',
    inputs: ['trigger', 'data'],
    outputs: ['result', 'error'],
    defaultConfig: {
      code: 'module.exports = async (inputs) => {\n  return { result: inputs.data };\n};',
    },
    handler: async (config, inputs) => {
      const vm = new NodeVM({
        timeout: 5000,
        sandbox: {},
        require: {
          external: false,
          builtin: ['buffer', 'crypto', 'util', 'path'],
        },
      });
      const fn = vm.run(config.code, 'function.js');
      const result = await fn(inputs);
      return { result, error: null };
    },
  },
  'delay': {
    name: 'Delay',
    category: 'flow',
    icon: 'clock',
    inputs: ['trigger'],
    outputs: ['done'],
    defaultConfig: {
      duration: 1000,
    },
    handler: async (config) => {
      await new Promise(resolve => setTimeout(resolve, config.duration || 1000));
      return { done: true };
    },
  },
  'filter': {
    name: 'Filter',
    category: 'logic',
    icon: 'filter',
    inputs: ['trigger', 'data'],
    outputs: ['pass', 'fail'],
    defaultConfig: {
      condition: 'return data !== null && data !== undefined;',
    },
    handler: async (config, inputs) => {
      const vm = new NodeVM({
        timeout: 2000,
        sandbox: {},
        require: { external: false, builtin: [] },
      });
      const conditionFn = vm.run(`module.exports = (data) => ${config.condition}`, 'filter.js');
      const passes = conditionFn(inputs.data);
      return passes ? { pass: inputs.data, fail: null } : { pass: null, fail: inputs.data };
    },
  },
  'transform': {
    name: 'Transform',
    category: 'data',
    icon: 'shuffle',
    inputs: ['trigger', 'data'],
    outputs: ['result', 'error'],
    defaultConfig: {
      expression: 'return JSON.stringify(data, null, 2);',
    },
    handler: async (config, inputs) => {
      const vm = new NodeVM({
        timeout: 2000,
        sandbox: {},
        require: { external: false, builtin: [] },
      });
      const transformFn = vm.run(`module.exports = (data) => ${config.expression}`, 'transform.js');
      const result = transformFn(inputs.data);
      return { result, error: null };
    },
  },
  'logger': {
    name: 'Logger',
    category: 'output',
    icon: 'terminal',
    inputs: ['trigger', 'message'],
    outputs: ['logged'],
    defaultConfig: {
      level: 'info',
      prefix: '[NodeMosaic]',
    },
    handler: async (config, inputs) => {
      const level = config.level || 'info';
      const prefix = config.prefix || '[NodeMosaic]';
      const message = inputs.message || 'No message';
      console[level](`${prefix} ${message}`);
      return { logged: true };
    },
  },
  'webhook': {
    name: 'Webhook',
    category: 'network',
    icon: 'webhook',
    inputs: ['trigger'],
    outputs: ['received', 'error'],
    defaultConfig: {
      path: '/webhook',
      method: 'POST',
    },
    handler: async (config, inputs) => {
      return { received: inputs, error: null };
    },
  },
  'schedule': {
    name: 'Schedule',
    category: 'flow',
    icon: 'calendar',
    inputs: ['trigger'],
    outputs: ['tick'],
    defaultConfig: {
      interval: 60000,
      cron: '',
    },
    handler: async (config) => {
      return { tick: Date.now() };
    },
  },
  'database-query': {
    name: 'Database Query',
    category: 'data',
    icon: 'database',
    inputs: ['trigger', 'query'],
    outputs: ['result', 'error'],
    defaultConfig: {
      connectionString: '',
      query: 'SELECT 1',
    },
    handler: async (config, inputs) => {
      const query = inputs.query || config.query;
      return { result: { mock: true, query, rows: [] }, error: null };
    },
  },
  'notification': {
    name: 'Notification',
    category: 'output',
    icon: 'bell',
    inputs: ['trigger', 'message'],
    outputs: ['sent', 'error'],
    defaultConfig: {
      type: 'email',
      to: '',
      subject: 'NodeMosaic Notification',
    },
    handler: async (config, inputs) => {
      return { sent: true, to: config.to, subject: config.subject };
    },
  },
};

function getModule(type) {
  return BUILTIN_MODULES[type] || null;
}

function getAllModules() {
  return Object.entries(BUILTIN_MODULES).map(([key, mod]) => ({
    type: key,
    name: mod.name,
    category: mod.category,
    icon: mod.icon,
    inputs: mod.inputs,
    outputs: mod.outputs,
    defaultConfig: mod.defaultConfig,
  }));
}

async function executeWorkflow(nodes, edges, initialInputs = {}) {
  const nodeMap = {};
  nodes.forEach(n => { nodeMap[n.id] = n; });

  const adjacency = {};
  const inDegree = {};
  nodes.forEach(n => {
    adjacency[n.id] = [];
    inDegree[n.id] = 0;
  });
  edges.forEach(e => {
    if (adjacency[e.source]) {
      adjacency[e.source].push(e);
      inDegree[e.target] = (inDegree[e.target] || 0) + 1;
    }
  });

  const outputs = {};
  const queue = [];
  const errors = [];

  nodes.forEach(n => {
    if (inDegree[n.id] === 0) {
      queue.push(n.id);
      outputs[n.id] = initialInputs[n.id] || {};
    }
  });

  while (queue.length > 0) {
    const currentId = queue.shift();
    const node = nodeMap[currentId];
    const module = getModule(node.type);

    if (!module) {
      errors.push({ nodeId: currentId, error: `Unknown module type: ${node.type}` });
      continue;
    }

    try {
      const inputData = outputs[currentId] || {};
      const result = await module.handler(node.config || {}, inputData);
      outputs[currentId] = { ...outputs[currentId], ...result };

      for (const edge of adjacency[currentId] || []) {
        const targetId = edge.target;
        const sourceHandle = edge.sourceHandle || 'default';
        const targetHandle = edge.targetHandle || 'default';

        if (!outputs[targetId]) outputs[targetId] = {};
        if (result[sourceHandle] !== undefined) {
          outputs[targetId][targetHandle] = result[sourceHandle];
        }

        inDegree[targetId]--;
        if (inDegree[targetId] === 0) {
          queue.push(targetId);
        }
      }
    } catch (err) {
      errors.push({ nodeId: currentId, error: err.message });
      outputs[currentId] = { ...outputs[currentId], error: err.message };
      for (const edge of adjacency[currentId] || []) {
        const targetId = edge.target;
        if (!outputs[targetId]) outputs[targetId] = {};
        outputs[targetId].error = err.message;
        inDegree[targetId]--;
        if (inDegree[targetId] === 0) {
          queue.push(targetId);
        }
      }
    }
  }

  return { outputs, errors };
}

module.exports = { getModule, getAllModules, executeWorkflow, BUILTIN_MODULES };
