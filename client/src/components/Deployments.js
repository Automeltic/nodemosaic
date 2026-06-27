import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchDeployments, createDeployment, stopDeployment, scaleDeployment } from '../slices/deploymentSlice';
import {
  Box, Paper, Typography, Button, Grid, Card, CardContent, CardActions, Chip, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Select, MenuItem, FormControl,
  InputLabel, LinearProgress, CircularProgress, Tooltip,
} from '@mui/material';
import CloudIcon from '@mui/icons-material/Cloud';
import StopIcon from '@mui/icons-material/Stop';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddIcon from '@mui/icons-material/Add';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

const statusColors = {
  pending: 'warning', deploying: 'info', running: 'success', stopped: 'default', failed: 'error', scaling: 'info',
};

export default function Deployments() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { list: deployments, loading } = useSelector((state) => state.deployment);
  const { list: workflows } = useSelector((state) => state.workflow);
  const [deployDialog, setDeployDialog] = useState(false);
  const [scaleDialog, setScaleDialog] = useState(null);
  const [formData, setFormData] = useState({
    workflowId: searchParams.get('workflowId') || '',
    provider: 'docker',
    region: 'us-east-1',
    minInstances: 1,
    maxInstances: 5,
    autoScaling: true,
  });

  useEffect(() => {
    dispatch(fetchDeployments());
  }, [dispatch]);

  const handleDeploy = async () => {
    await dispatch(createDeployment(formData));
    setDeployDialog(false);
  };

  const handleStop = (id) => {
    dispatch(stopDeployment(id));
  };

  const handleScale = async () => {
    if (scaleDialog) {
      await dispatch(scaleDeployment({ id: scaleDialog._id, minInstances: formData.minInstances, maxInstances: formData.maxInstances }));
      setScaleDialog(null);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>Deployments</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={() => dispatch(fetchDeployments())}>Refresh</Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDeployDialog(true)}>New Deployment</Button>
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 8 }}><CircularProgress /></Box>
      ) : deployments.length === 0 ? (
        <Paper sx={{ textAlign: 'center', py: 8 }}>
          <CloudIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">No deployments yet</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Deploy your workflows to the cloud with one click</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDeployDialog(true)}>Deploy a Workflow</Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {deployments.map((dep) => (
            <Grid item xs={12} md={6} lg={4} key={dep._id}>
              <Card sx={{ bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>{dep.workflow?.name || 'Unknown'}</Typography>
                    <Chip label={dep.status} size="small" color={statusColors[dep.status] || 'default'} />
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Provider</Typography>
                      <Typography variant="body2">{dep.provider?.toUpperCase()}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Region</Typography>
                      <Typography variant="body2">{dep.region}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Instances</Typography>
                      <Typography variant="body2">{dep.metrics?.activeInstances || 0}</Typography>
                    </Box>
                  </Box>
                  {dep.status === 'running' && (
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">CPU</Typography>
                        <Typography variant="caption">{dep.metrics?.cpuUsage || 0}%</Typography>
                      </Box>
                      <LinearProgress variant="determinate" value={dep.metrics?.cpuUsage || 0} sx={{ height: 4, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.05)', '& .MuiLinearProgress-bar': { bgcolor: '#7c4dff' } }} />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1, mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">Memory</Typography>
                        <Typography variant="caption">{dep.metrics?.memoryUsage || 0}%</Typography>
                      </Box>
                      <LinearProgress variant="determinate" value={dep.metrics?.memoryUsage || 0} sx={{ height: 4, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.05)', '& .MuiLinearProgress-bar': { bgcolor: '#00e5ff' } }} />
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Requests</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{(dep.metrics?.requestsTotal || 0).toLocaleString()}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Success</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#69f0ae' }}>{(dep.metrics?.requestsSuccess || 0).toLocaleString()}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Errors</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#ff5252' }}>{(dep.metrics?.requestsError || 0).toLocaleString()}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Avg Latency</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{dep.metrics?.avgLatency || 0}ms</Typography>
                    </Box>
                  </Box>
                </CardContent>
                <CardActions sx={{ px: 2, pb: 2, gap: 1 }}>
                  {dep.status === 'running' ? (
                    <>
                      <Button size="small" variant="outlined" color="error" startIcon={<StopIcon />} onClick={() => handleStop(dep._id)}>Stop</Button>
                      <Button size="small" variant="outlined" startIcon={<RefreshIcon />} onClick={() => { setScaleDialog(dep); setFormData({ ...formData, minInstances: dep.config.minInstances, maxInstances: dep.config.maxInstances }); }}>Scale</Button>
                    </>
                  ) : dep.status === 'stopped' ? (
                    <Button size="small" variant="outlined" startIcon={<PlayArrowIcon />} onClick={() => setDeployDialog(true)}>Redeploy</Button>
                  ) : null}
                  {dep.endpoint && (
                    <Tooltip title={dep.endpoint}>
                      <IconButton size="small" href={dep.endpoint} target="_blank"><OpenInNewIcon fontSize="small" /></IconButton>
                    </Tooltip>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={deployDialog} onClose={() => setDeployDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>New Deployment</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2, mb: 2 }}>
            <InputLabel>Workflow</InputLabel>
            <Select value={formData.workflowId} label="Workflow" onChange={(e) => setFormData({ ...formData, workflowId: e.target.value })}>
              {workflows.map((wf) => (
                <MenuItem key={wf._id} value={wf._id}>{wf.name} (v{wf.version})</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Provider</InputLabel>
            <Select value={formData.provider} label="Provider" onChange={(e) => setFormData({ ...formData, provider: e.target.value })}>
              <MenuItem value="docker">Docker</MenuItem>
              <MenuItem value="kubernetes">Kubernetes</MenuItem>
              <MenuItem value="aws">AWS Lambda</MenuItem>
              <MenuItem value="gcp">Google Cloud Run</MenuItem>
              <MenuItem value="azure">Azure Functions</MenuItem>
            </Select>
          </FormControl>
          <TextField fullWidth label="Region" value={formData.region} onChange={(e) => setFormData({ ...formData, region: e.target.value })} sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField fullWidth label="Min Instances" type="number" value={formData.minInstances} onChange={(e) => setFormData({ ...formData, minInstances: Number(e.target.value) })} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Max Instances" type="number" value={formData.maxInstances} onChange={(e) => setFormData({ ...formData, maxInstances: Number(e.target.value) })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeployDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleDeploy} disabled={!formData.workflowId}>Deploy</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!scaleDialog} onClose={() => setScaleDialog(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Scale Deployment</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={6}>
              <TextField fullWidth label="Min Instances" type="number" value={formData.minInstances} onChange={(e) => setFormData({ ...formData, minInstances: Number(e.target.value) })} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Max Instances" type="number" value={formData.maxInstances} onChange={(e) => setFormData({ ...formData, maxInstances: Number(e.target.value) })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setScaleDialog(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleScale}>Scale</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
