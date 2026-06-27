import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchDeployments = createAsyncThunk('deployment/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/deployments');
    return data.deployments;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch deployments');
  }
});

export const createDeployment = createAsyncThunk('deployment/create', async (deployData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/deployments', deployData);
    return data.deployment;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create deployment');
  }
});

export const stopDeployment = createAsyncThunk('deployment/stop', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/deployments/${id}/stop`);
    return data.deployment;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to stop deployment');
  }
});

export const scaleDeployment = createAsyncThunk('deployment/scale', async ({ id, ...config }, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/deployments/${id}/scale`, config);
    return data.deployment;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to scale deployment');
  }
});

export const fetchDashboardStats = createAsyncThunk('deployment/fetchStats', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/dashboard/stats');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch stats');
  }
});

const deploymentSlice = createSlice({
  name: 'deployment',
  initialState: { list: [], current: null, stats: null, loading: false, error: null },
  reducers: {
    setCurrentDeployment(state, action) { state.current = action.payload; },
    updateMetrics(state, action) {
      if (state.current && state.current._id === action.payload._id) {
        state.current.metrics = action.payload.metrics;
      }
      const idx = state.list.findIndex(d => d._id === action.payload._id);
      if (idx >= 0) state.list[idx] = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDeployments.pending, (state) => { state.loading = true; })
      .addCase(fetchDeployments.fulfilled, (state, action) => { state.loading = false; state.list = action.payload; })
      .addCase(fetchDeployments.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(createDeployment.fulfilled, (state, action) => { state.list.unshift(action.payload); state.current = action.payload; })
      .addCase(stopDeployment.fulfilled, (state, action) => {
        const idx = state.list.findIndex(d => d._id === action.payload._id);
        if (idx >= 0) state.list[idx] = action.payload;
        if (state.current?._id === action.payload._id) state.current = action.payload;
      })
      .addCase(scaleDeployment.fulfilled, (state, action) => {
        const idx = state.list.findIndex(d => d._id === action.payload._id);
        if (idx >= 0) state.list[idx] = action.payload;
        if (state.current?._id === action.payload._id) state.current = action.payload;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => { state.stats = action.payload.stats; state.recentDeployments = action.payload.recentDeployments; });
  },
});

export const { setCurrentDeployment, updateMetrics } = deploymentSlice.actions;
export default deploymentSlice.reducer;
