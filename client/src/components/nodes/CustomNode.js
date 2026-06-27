import React, { memo } from 'react';
import { Handle, Position } from 'react-flow-renderer';
import { Box, Typography, Chip } from '@mui/material';
import GlobeIcon from '@mui/icons-material/Public';
import CodeIcon from '@mui/icons-material/Code';
import ClockIcon from '@mui/icons-material/AccessTime';
import FilterIcon from '@mui/icons-material/FilterList';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import TerminalIcon from '@mui/icons-material/Terminal';
import WebhookIcon from '@mui/icons-material/Webhook';
import CalendarIcon from '@mui/icons-material/CalendarToday';
import DatabaseIcon from '@mui/icons-material/Storage';
import BellIcon from '@mui/icons-material/Notifications';

const iconMap = {
  globe: <GlobeIcon fontSize="small" />,
  code: <CodeIcon fontSize="small" />,
  clock: <ClockIcon fontSize="small" />,
  filter: <FilterIcon fontSize="small" />,
  shuffle: <ShuffleIcon fontSize="small" />,
  terminal: <TerminalIcon fontSize="small" />,
  webhook: <WebhookIcon fontSize="small" />,
  calendar: <CalendarIcon fontSize="small" />,
  database: <DatabaseIcon fontSize="small" />,
  bell: <BellIcon fontSize="small" />,
};

const categoryColors = {
  network: '#00e5ff',
  logic: '#ffd740',
  flow: '#69f0ae',
  data: '#7c4dff',
  output: '#ff5252',
};

const NODE_META = {
  'http-request': { color: '#00e5ff', category: 'network', inputs: ['trigger'], outputs: ['response', 'error'] },
  'function': { color: '#ffd740', category: 'logic', inputs: ['trigger', 'data'], outputs: ['result', 'error'] },
  'delay': { color: '#69f0ae', category: 'flow', inputs: ['trigger'], outputs: ['done'] },
  'filter': { color: '#ffd740', category: 'logic', inputs: ['trigger', 'data'], outputs: ['pass', 'fail'] },
  'transform': { color: '#7c4dff', category: 'data', inputs: ['trigger', 'data'], outputs: ['result', 'error'] },
  'logger': { color: '#ff5252', category: 'output', inputs: ['trigger', 'message'], outputs: ['logged'] },
  'webhook': { color: '#00e5ff', category: 'network', inputs: ['trigger'], outputs: ['received', 'error'] },
  'schedule': { color: '#69f0ae', category: 'flow', inputs: ['trigger'], outputs: ['tick'] },
  'database-query': { color: '#7c4dff', category: 'data', inputs: ['trigger', 'query'], outputs: ['result', 'error'] },
  'notification': { color: '#ff5252', category: 'output', inputs: ['trigger', 'message'], outputs: ['sent', 'error'] },
};

function CustomNode({ data, selected }) {
  const meta = NODE_META[data.nodeType] || { color: '#7c4dff', category: 'logic', inputs: ['trigger'], outputs: ['result'] };

  return (
    <Box sx={{
      p: 1.5, minWidth: 180, borderRadius: 2,
      bgcolor: '#1a1a2e', border: selected ? `2px solid ${meta.color}` : '1px solid rgba(255,255,255,0.12)',
      boxShadow: selected ? `0 0 20px ${meta.color}33` : '0 4px 12px rgba(0,0,0,0.3)',
      position: 'relative',
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Box sx={{ color: meta.color, display: 'flex' }}>{iconMap[data.icon] || <CodeIcon fontSize="small" />}</Box>
        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 13 }}>{data.label}</Typography>
      </Box>
      <Chip label={meta.category} size="small" sx={{ height: 18, fontSize: 10, bgcolor: `${meta.color}22`, color: meta.color }} />

      {meta.inputs.map((input, i) => (
        <Handle
          key={`input-${input}`}
          type="target"
          position={Position.Left}
          id={input}
          style={{ top: `${((i + 1) / (meta.inputs.length + 1)) * 100}%`, background: meta.color, width: 10, height: 10, border: '2px solid #1a1a2e' }}
        />
      ))}
      {meta.outputs.map((output, i) => (
        <Handle
          key={`output-${output}`}
          type="source"
          position={Position.Right}
          id={output}
          style={{ top: `${((i + 1) / (meta.outputs.length + 1)) * 100}%`, background: meta.color, width: 10, height: 10, border: '2px solid #1a1a2e' }}
        />
      ))}
    </Box>
  );
}

export default memo(CustomNode);
