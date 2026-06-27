import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchWorkflows, createWorkflow } from '../slices/workflowSlice';
import { fetchDashboardStats } from '../slices/deploymentSlice';
import {
  Box, Grid, Paper, Typography, Button, Card, CardContent, CardActions, Chip, IconButton, CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import CloudIcon from '@mui/icons-material/Cloud';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import TimelineIcon from '@mui/icons-material/Timeline';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const metricData = [
  { time: '00:00', requests: 120, latency: 45 },
  { time: '00:05', requests: 98, latency: 52 },
  { time: '00:10', requests: 186, latency: 38 },
  { time: '00:15', requests: 239, latency: 61 },
  { time: '00:20', requests: 165, latency: 43 },
  { time: '00:25', requests: 210, latency: 49 },
  { time: '00:30', requests: 178, latency: 55 },
];

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list: workflows, loading: wfLoading } = useSelector((state) => state.workflow);
  const { stats, loading: statsLoading } = useSelector((state) => state.deployment);

  useEffect(() => {
    dispatch(fetchWorkflows());
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  const handleCreateWorkflow = async () => {
    const result = await dispatch(createWorkflow({ name: 'Untitled Workflow' }));
    if (result.meta.requestStatus === 'fulfilled') {
      navigate(`/workflow/${result.payload._id}`);
    }
  };

  if (wfLoading || statsLoading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>Dashboard</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreateWorkflow}>
          New Workflow
        </Button>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
            <AccountTreeIcon sx={{ fontSize: 40, color: '#7c4dff' }} />
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>{stats?.totalWorkflows || workflows.length}</Typography>
              <Typography variant="body2" color="text.secondary">Total Workflows</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
            <CloudIcon sx={{ fontSize: 40, color: '#00e5ff' }} />
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>{stats?.activeDeployments || 0}</Typography>
              <Typography variant="body2" color="text.secondary">Active Deployments</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
            <CheckCircleIcon sx={{ fontSize: 40, color: '#69f0ae' }} />
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>{stats?.successRate || 100}%</Typography>
              <Typography variant="body2" color="text.secondary">Success Rate</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
            <TimelineIcon sx={{ fontSize: 40, color: '#ffd740' }} />
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>{stats?.activeInstances || 0}</Typography>
              <Typography variant="body2" color="text.secondary">Active Instances</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Request Metrics</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={metricData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" />
                <YAxis stroke="rgba(255,255,255,0.3)" />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                <Line type="monotone" dataKey="requests" stroke="#7c4dff" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="latency" stroke="#00e5ff" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Recent Workflows</Typography>
            {workflows.slice(0, 5).map((wf) => (
              <Card key={wf._id} sx={{ mb: 1, bgcolor: 'rgba(255,255,255,0.03)', cursor: 'pointer' }} onClick={() => navigate(`/workflow/${wf._id}`)}>
                <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{wf.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {wf.nodes?.length || 0} nodes · v{wf.version}
                  </Typography>
                </CardContent>
              </Card>
            ))}
            {workflows.length === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                No workflows yet. Create your first one!
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
