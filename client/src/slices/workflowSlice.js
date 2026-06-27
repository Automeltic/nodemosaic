import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchWorkflows = createAsyncThunk('workflow/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/workflows');
    return data.workflows;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch workflows');
  }
});

export const fetchWorkflow = createAsyncThunk('workflow/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/workflows/${id}`);
    return data.workflow;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch workflow');
  }
});

export const createWorkflow = createAsyncThunk('workflow/create', async (workflowData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/workflows', workflowData);
    return data.workflow;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create workflow');
  }
});

export const updateWorkflow = createAsyncThunk('workflow/update', async ({ id, ...updates }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/workflows/${id}`, updates);
    return data.workflow;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to update workflow');
  }
});

export const deleteWorkflow = createAsyncThunk('workflow/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/workflows/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to delete workflow');
  }
});

const workflowSlice = createSlice({
  name: 'workflow',
  initialState: { list: [], current: null, loading: false, error: null },
  reducers: {
    setCurrentWorkflow(state, action) { state.current = action.payload; },
    updateNodes(state, action) { if (state.current) { state.current.nodes = action.payload; } },
    updateEdges(state, action) { if (state.current) { state.current.edges = action.payload; } },
    updateViewport(state, action) { if (state.current) { state.current.viewport = action.payload; } },
    clearCurrentWorkflow(state) { state.current = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkflows.pending, (state) => { state.loading = true; })
      .addCase(fetchWorkflows.fulfilled, (state, action) => { state.loading = false; state.list = action.payload; })
      .addCase(fetchWorkflows.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchWorkflow.fulfilled, (state, action) => { state.current = action.payload; })
      .addCase(createWorkflow.fulfilled, (state, action) => { state.list.unshift(action.payload); state.current = action.payload; })
      .addCase(updateWorkflow.fulfilled, (state, action) => {
        state.current = action.payload;
        const idx = state.list.findIndex(w => w._id === action.payload._id);
        if (idx >= 0) state.list[idx] = action.payload;
      })
      .addCase(deleteWorkflow.fulfilled, (state, action) => {
        state.list = state.list.filter(w => w._id !== action.payload);
        if (state.current?._id === action.payload) state.current = null;
      });
  },
});

export const { setCurrentWorkflow, updateNodes, updateEdges, updateViewport, clearCurrentWorkflow } = workflowSlice.actions;
export default workflowSlice.reducer;
