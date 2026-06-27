import React, { useCallback, useRef, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import ReactFlow, {
  Background, Controls, MiniMap, useNodesState, useEdgesState, addEdge,
  MarkerType,
} from 'react-flow-renderer';
import { fetchWorkflow, updateWorkflow, updateNodes, updateEdges } from '../slices/workflowSlice';
import { addNotification } from '../slices/uiSlice';
import { io } from 'socket.io-client';
import {
  Box, Paper, Typography, Button, IconButton, Chip, TextField, Dialog, DialogTitle,
  DialogContent, DialogActions, Snackbar, Alert, Tooltip,
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SaveIcon from '@mui/icons-material/Save';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ShareIcon from '@mui/icons-material/Share';
import UndoIcon from '@mui/icons-material/Undo';
import RedoIcon from '@mui/icons-material/Redo';
import NodePanel from './panels/NodePanel';
import ConfigPanel from './panels/ConfigPanel';
import ExecutionPanel from './panels/ExecutionPanel';
import CustomNode from './nodes/CustomNode';

const nodeTypes = { custom: CustomNode };

const connectionLineStyle = { stroke: '#7c4dff', strokeWidth: 2 };
const defaultEdgeOptions = {
  animated: true,
  style: { stroke: 'rgba(124,77,255,0.5)', strokeWidth: 2 },
  markerEnd: { type: MarkerType.ArrowClosed, color: '#7c4dff' },
};

export default function WorkflowEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { current: workflow, loading } = useSelector((state) => state.workflow);
  const { user } = useSelector((state) => state.auth);
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [executionResult, setExecutionResult] = useState(null);
  const [executing, setExecuting] = useState(false);
  const [saveStatus, setSaveStatus] = useState('saved');
  const [collaborators, setCollaborators] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const socketRef = useRef(null);

  useEffect(() => {
    if (id) dispatch(fetchWorkflow(id));
  }, [id, dispatch]);

  useEffect(() => {
    if (workflow) {
      setNodes(workflow.nodes || []);
      setEdges(workflow.edges || []);
    }
  }, [workflow, setNodes, setEdges]);

  useEffect(() => {
    const socket = io(process.env.REACT_APP_WS_URL || 'http://localhost:5000', {
      auth: { token: localStorage.getItem('token') },
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('workflow:join', id);
    });

    socket.on('workflow:updated', (data) => {
      setNodes(data.nodes || []);
      setEdges(data.edges || []);
    });

    socket.on('workflow:users', (data) => {
      setCollaborators(data.users || []);
    });

    socket.on('workflow:executed', (data) => {
      setExecuting(false);
      setExecutionResult(data);
    });

    return () => {
      socket.emit('workflow:leave', id);
      socket.disconnect();
    };
  }, [id, setNodes, setEdges]);

  const onConnect = useCallback((params) => {
    setEdges((eds) => addEdge({ ...params, ...defaultEdgeOptions }, eds));
  }, [setEdges]);

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback((event) => {
    event.preventDefault();
    const type = event.dataTransfer.getData('application/reactflow');
    if (!type || !reactFlowInstance) return;
    const position = reactFlowInstance.screenToFlowPosition({ x: event.clientX, y: event.clientY });
    const newNode = {
      id: `node_${Date.now()}`,
      type: 'custom',
      position,
      data: { label: type, nodeType: type, config: {} },
    };
    setNodes((nds) => nds.concat(newNode));
  }, [reactFlowInstance, setNodes]);

  const onNodeClick = useCallback((_, node) => {
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  const handleSave = async () => {
    setSaveStatus('saving');
    try {
      await dispatch(updateWorkflow({
        id,
        nodes: nodes.map(n => ({ id: n.id, type: n.data.nodeType || n.type, position: n.position, data: n.data, config: n.data.config || {} })),
        edges: edges.map(e => ({ id: e.id, source: e.source, target: e.target, sourceHandle: e.sourceHandle, targetHandle: e.targetHandle, label: e.label || '', eventTrigger: e.eventTrigger || '' })),
        viewport: reactFlowInstance?.getViewport(),
      })).unwrap();
      setSaveStatus('saved');
      setSnackbar({ open: true, message: 'Workflow saved', severity: 'success' });
    } catch (err) {
      setSaveStatus('error');
      setSnackbar({ open: true, message: 'Failed to save', severity: 'error' });
    }
  };

  const handleExecute = async () => {
    setExecuting(true);
    setExecutionResult(null);
    if (socketRef.current?.connected) {
      socketRef.current.emit('workflow:execute', {
        workflowId: id,
        nodes: nodes.map(n => ({ id: n.id, type: n.data.nodeType || n.type, config: n.data.config || {} })),
        edges: edges.map(e => ({ id: e.id, source: e.source, target: e.target, sourceHandle: e.sourceHandle, targetHandle: e.targetHandle })),
        inputs: {},
      });
    } else {
      setExecuting(false);
      setSnackbar({ open: true, message: 'Not connected to server', severity: 'error' });
    }
  };

  const handleDeploy = () => {
    navigate(`/deployments?workflowId=${id}`);
  };

  const updateNodeConfig = (nodeId, config) => {
    setNodes((nds) => nds.map((n) => {
      if (n.id === nodeId) {
        return { ...n, data: { ...n.data, config: { ...n.data.config, ...config } } };
      }
      return n;
    }));
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  }

  if (!workflow) {
    return (
      <Box sx={{ textAlign: 'center', mt: 8 }}>
        <Typography variant="h5">Workflow not found</Typography>
        <Button onClick={() => navigate('/')} sx={{ mt: 2 }}>Back to Dashboard</Button>
      </Box>
    );
  }

  return (
    <Box sx={{ height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column' }}>
      <Paper sx={{ p: 1, display: 'flex', alignItems: 'center', gap: 1, borderRadius: 0, borderBottom: '1px solid rgba(255,255,255,0.08)' }} elevation={0}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, flexGrow: 1 }}>{workflow.name}</Typography>
        <Chip label={`v${workflow.version}`} size="small" variant="outlined" />
        <Chip label={saveStatus} size="small" color={saveStatus === 'saved' ? 'success' : saveStatus === 'saving' ? 'warning' : 'error'} />
        {collaborators.map((c, i) => (
          <Tooltip key={i} title={c.email}>
            <Chip label={c.email?.[0]?.toUpperCase()} size="small" color="primary" />
          </Tooltip>
        ))}
        <IconButton size="small" onClick={handleSave}><SaveIcon /></IconButton>
        <IconButton size="small" onClick={handleExecute} disabled={executing}><PlayArrowIcon /></IconButton>
        <Button size="small" variant="outlined" startIcon={<CloudUploadIcon />} onClick={handleDeploy}>Deploy</Button>
      </Paper>

      <Box sx={{ flexGrow: 1, display: 'flex' }}>
        <NodePanel />
        <Box sx={{ flexGrow: 1, position: 'relative' }} ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            defaultEdgeOptions={defaultEdgeOptions}
            connectionLineStyle={connectionLineStyle}
            fitView
          >
            <Background color="rgba(255,255,255,0.03)" gap={20} />
            <Controls />
            <MiniMap
              style={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.08)' }}
              nodeColor={(n) => '#7c4dff'}
              maskColor="rgba(0,0,0,0.6)"
            />
          </ReactFlow>
        </Box>
        {selectedNode && (
          <ConfigPanel node={selectedNode} onUpdate={updateNodeConfig} />
        )}
        {executionResult && (
          <ExecutionPanel result={executionResult} onClose={() => setExecutionResult(null)} />
        )}
      </Box>

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
