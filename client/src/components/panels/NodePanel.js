import React from 'react';
import { Box, Paper, Typography, TextField, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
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

const NODE_CATEGORIES = {
  network: { label: 'Network', icon: <GlobeIcon />, color: '#00e5ff' },
  logic: { label: 'Logic', icon: <CodeIcon />, color: '#ffd740' },
  flow: { label: 'Flow Control', icon: <ClockIcon />, color: '#69f0ae' },
  data: { label: 'Data', icon: <DatabaseIcon />, color: '#7c4dff' },
  output: { label: 'Output', icon: <TerminalIcon />, color: '#ff5252' },
};

const BUILTIN_NODES = [
  { type: 'http-request', name: 'HTTP Request', category: 'network', icon: 'globe', description: 'Make HTTP requests to external APIs' },
  { type: 'webhook', name: 'Webhook', category: 'network', icon: 'webhook', description: 'Receive incoming webhook calls' },
  { type: 'function', name: 'Custom Function', category: 'logic', icon: 'code', description: 'Run custom JavaScript code' },
  { type: 'filter', name: 'Filter', category: 'logic', icon: 'filter', description: 'Filter data based on conditions' },
  { type: 'transform', name: 'Transform', category: 'data', icon: 'shuffle', description: 'Transform data with expressions' },
  { type: 'database-query', name: 'Database Query', category: 'data', icon: 'database', description: 'Query databases' },
  { type: 'delay', name: 'Delay', category: 'flow', icon: 'clock', description: 'Add a time delay' },
  { type: 'schedule', name: 'Schedule', category: 'flow', icon: 'calendar', description: 'Trigger on a schedule' },
  { type: 'logger', name: 'Logger', category: 'output', icon: 'terminal', description: 'Log messages to console' },
  { type: 'notification', name: 'Notification', category: 'output', icon: 'bell', description: 'Send notifications' },
];

const iconMap = {
  globe: <GlobeIcon />, code: <CodeIcon />, clock: <ClockIcon />, filter: <FilterIcon />,
  shuffle: <ShuffleIcon />, terminal: <TerminalIcon />, webhook: <WebhookIcon />,
  calendar: <CalendarIcon />, database: <DatabaseIcon />, bell: <BellIcon />,
};

export default function NodePanel() {
  const [search, setSearch] = React.useState('');

  const filteredNodes = BUILTIN_NODES.filter(n =>
    n.name.toLowerCase().includes(search.toLowerCase()) ||
    n.category.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = {};
  filteredNodes.forEach(n => {
    if (!grouped[n.category]) grouped[n.category] = [];
    grouped[n.category].push(n);
  });

  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <Paper sx={{ width: 280, overflow: 'auto', borderRight: '1px solid rgba(255,255,255,0.08)', borderRadius: 0 }} elevation={0}>
      <Box sx={{ p: 2 }}>
        <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>Node Palette</Typography>
        <TextField
          size="small" placeholder="Search nodes..." value={search} onChange={(e) => setSearch(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
          sx={{ mb: 2 }}
        />
        {Object.entries(grouped).map(([category, nodes]) => (
          <Box key={category} sx={{ mb: 2 }}>
            <Typography variant="caption" sx={{ color: NODE_CATEGORIES[category]?.color, fontWeight: 600, textTransform: 'uppercase', mb: 1, display: 'block' }}>
              {NODE_CATEGORIES[category]?.label || category}
            </Typography>
            {nodes.map((node) => (
              <Box
                key={node.type}
                draggable
                onDragStart={(e) => onDragStart(e, node.type)}
                sx={{
                  p: 1.5, mb: 0.5, borderRadius: 2, cursor: 'grab',
                  bgcolor: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  '&:hover': { bgcolor: 'rgba(124,77,255,0.1)', borderColor: '#7c4dff' },
                  display: 'flex', alignItems: 'center', gap: 1.5,
                }}
              >
                <Box sx={{ color: NODE_CATEGORIES[node.category]?.color, display: 'flex' }}>
                  {iconMap[node.icon] || <CodeIcon />}
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{node.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{node.description}</Typography>
                </Box>
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </Paper>
  );
}
