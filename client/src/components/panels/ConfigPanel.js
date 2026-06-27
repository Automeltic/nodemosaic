import React from 'react';
import { Box, Paper, Typography, TextField, Select, MenuItem, FormControl, InputLabel, Button, Divider } from '@mui/material';

const CONFIG_FORMS = {
  'http-request': {
    fields: [
      { key: 'method', label: 'Method', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] },
      { key: 'url', label: 'URL', type: 'text', placeholder: 'https://api.example.com/data' },
      { key: 'headers', label: 'Headers (JSON)', type: 'json', placeholder: '{"Authorization": "Bearer ..."}' },
      { key: 'body', label: 'Body', type: 'textarea', placeholder: 'Request body (for POST/PUT)' },
    ],
  },
  'function': {
    fields: [
      { key: 'code', label: 'JavaScript Code', type: 'code', placeholder: 'module.exports = async (inputs) => {\n  return { result: inputs.data };\n};' },
    ],
  },
  'delay': {
    fields: [
      { key: 'duration', label: 'Duration (ms)', type: 'number', placeholder: '1000' },
    ],
  },
  'filter': {
    fields: [
      { key: 'condition', label: 'Condition Expression', type: 'text', placeholder: 'return data !== null && data !== undefined;' },
    ],
  },
  'transform': {
    fields: [
      { key: 'expression', label: 'Transform Expression', type: 'text', placeholder: 'return JSON.stringify(data, null, 2);' },
    ],
  },
  'logger': {
    fields: [
      { key: 'level', label: 'Log Level', type: 'select', options: ['info', 'warn', 'error', 'debug', 'log'] },
      { key: 'prefix', label: 'Prefix', type: 'text', placeholder: '[NodeMosaic]' },
    ],
  },
  'webhook': {
    fields: [
      { key: 'path', label: 'Webhook Path', type: 'text', placeholder: '/webhook' },
      { key: 'method', label: 'Method', type: 'select', options: ['GET', 'POST', 'PUT', 'PATCH'] },
    ],
  },
  'schedule': {
    fields: [
      { key: 'interval', label: 'Interval (ms)', type: 'number', placeholder: '60000' },
      { key: 'cron', label: 'Cron Expression', type: 'text', placeholder: '*/5 * * * *' },
    ],
  },
  'database-query': {
    fields: [
      { key: 'connectionString', label: 'Connection String', type: 'text', placeholder: 'mongodb://...' },
      { key: 'query', label: 'Query', type: 'textarea', placeholder: 'SELECT * FROM users' },
    ],
  },
  'notification': {
    fields: [
      { key: 'type', label: 'Type', type: 'select', options: ['email', 'slack', 'webhook', 'sms'] },
      { key: 'to', label: 'Recipient', type: 'text', placeholder: 'user@example.com' },
      { key: 'subject', label: 'Subject', type: 'text', placeholder: 'NodeMosaic Notification' },
    ],
  },
};

export default function ConfigPanel({ node, onUpdate }) {
  const nodeType = node.data?.nodeType;
  const config = node.data?.config || {};
  const formConfig = CONFIG_FORMS[nodeType];

  if (!formConfig) {
    return (
      <Paper sx={{ width: 300, p: 2, borderLeft: '1px solid rgba(255,255,255,0.08)', borderRadius: 0 }} elevation={0}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>Node Config</Typography>
        <Typography variant="body2" color="text.secondary">No configuration available for this node type.</Typography>
      </Paper>
    );
  }

  const handleChange = (key, value) => {
    onUpdate(node.id, { [key]: value });
  };

  return (
    <Paper sx={{ width: 300, overflow: 'auto', borderLeft: '1px solid rgba(255,255,255,0.08)', borderRadius: 0 }} elevation={0}>
      <Box sx={{ p: 2 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>Configure {node.data?.label}</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>Node ID: {node.id}</Typography>
        <Divider sx={{ mb: 2 }} />
        {formConfig.fields.map((field) => (
          <Box key={field.key} sx={{ mb: 2 }}>
            {field.type === 'select' ? (
              <FormControl fullWidth size="small">
                <InputLabel>{field.label}</InputLabel>
                <Select
                  value={config[field.key] || field.options[0] || ''}
                  label={field.label}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                >
                  {field.options.map((opt) => (
                    <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            ) : field.type === 'number' ? (
              <TextField
                fullWidth size="small" label={field.label} type="number"
                value={config[field.key] ?? ''}
                placeholder={field.placeholder}
                onChange={(e) => handleChange(field.key, Number(e.target.value))}
              />
            ) : field.type === 'textarea' || field.type === 'code' ? (
              <TextField
                fullWidth size="small" label={field.label}
                multiline rows={field.type === 'code' ? 8 : 4}
                value={config[field.key] ?? ''}
                placeholder={field.placeholder}
                onChange={(e) => handleChange(field.key, e.target.value)}
                sx={{ '& textarea': { fontFamily: field.type === 'code' ? 'monospace' : 'inherit', fontSize: field.type === 'code' ? 13 : 14 } }}
              />
            ) : (
              <TextField
                fullWidth size="small" label={field.label}
                value={config[field.key] ?? ''}
                placeholder={field.placeholder}
                onChange={(e) => handleChange(field.key, e.target.value)}
              />
            )}
          </Box>
        ))}
      </Box>
    </Paper>
  );
}
