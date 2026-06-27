import React from 'react';
import { Box, Paper, Typography, IconButton, Chip, Divider } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';

export default function ExecutionPanel({ result, onClose }) {
  return (
    <Paper sx={{ width: 350, overflow: 'auto', borderLeft: '1px solid rgba(255,255,255,0.08)', borderRadius: 0 }} elevation={0}>
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Execution Result</Typography>
          <IconButton size="small" onClick={onClose}><CloseIcon fontSize="small" /></IconButton>
        </Box>
        <Chip
          icon={result.success ? <CheckCircleIcon /> : <ErrorIcon />}
          label={result.success ? 'Success' : 'Failed'}
          color={result.success ? 'success' : 'error'}
          size="small"
          sx={{ mb: 2 }}
        />
        {result.error && (
          <Box sx={{ mb: 2, p: 1.5, bgcolor: 'rgba(255,82,82,0.1)', borderRadius: 2, border: '1px solid rgba(255,82,82,0.3)' }}>
            <Typography variant="caption" sx={{ color: '#ff5252', fontFamily: 'monospace', fontSize: 12, whiteSpace: 'pre-wrap' }}>
              {result.error}
            </Typography>
          </Box>
        )}
        <Divider sx={{ mb: 2 }} />
        <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>Node Outputs</Typography>
        {result.outputs && Object.entries(result.outputs).map(([nodeId, output]) => (
          <Box key={nodeId} sx={{ mb: 1.5, p: 1.5, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 2 }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: '#7c4dff' }}>{nodeId}</Typography>
            <Box sx={{ mt: 0.5, p: 1, bgcolor: 'rgba(0,0,0,0.3)', borderRadius: 1, overflow: 'auto', maxHeight: 120 }}>
              <Typography variant="caption" sx={{ fontFamily: 'monospace', fontSize: 11, whiteSpace: 'pre-wrap', color: 'text.secondary' }}>
                {JSON.stringify(output, null, 2)}
              </Typography>
            </Box>
          </Box>
        ))}
        {result.errors && result.errors.length > 0 && (
          <>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>Errors</Typography>
            {result.errors.map((err, i) => (
              <Box key={i} sx={{ mb: 1, p: 1.5, bgcolor: 'rgba(255,82,82,0.08)', borderRadius: 2 }}>
                <Typography variant="caption" sx={{ fontWeight: 600, color: '#ff5252' }}>{err.nodeId}</Typography>
                <Typography variant="caption" sx={{ display: 'block', fontFamily: 'monospace', fontSize: 11, mt: 0.5 }}>{err.error}</Typography>
              </Box>
            ))}
          </>
        )}
      </Box>
    </Paper>
  );
}
