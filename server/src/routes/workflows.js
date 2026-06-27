const express = require('express');
const Workflow = require('../models/Workflow');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const workflows = await Workflow.find({
      $or: [
        { owner: req.user._id },
        { 'collaborators.user': req.user._id },
      ],
    }).populate('owner', 'name email').sort({ updatedAt: -1 });
    res.json({ workflows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('collaborators.user', 'name email');
    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }
    const isOwner = workflow.owner._id.toString() === req.user._id.toString();
    const isCollaborator = workflow.collaborators.some(
      c => c.user._id.toString() === req.user._id.toString()
    );
    if (!isOwner && !isCollaborator && !workflow.isPublic) {
      return res.status(403).json({ error: 'Access denied' });
    }
    res.json({ workflow });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, description, nodes, edges, viewport, tags } = req.body;
    const workflow = await Workflow.create({
      name: name || 'Untitled Workflow',
      description: description || '',
      owner: req.user._id,
      nodes: nodes || [],
      edges: edges || [],
      viewport: viewport || { x: 0, y: 0, zoom: 1 },
      tags: tags || [],
    });
    res.status(201).json({ workflow });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }
    const isOwner = workflow.owner.toString() === req.user._id.toString();
    const isEditor = workflow.collaborators.some(
      c => c.user.toString() === req.user._id.toString() && c.role === 'editor'
    );
    if (!isOwner && !isEditor) {
      return res.status(403).json({ error: 'Access denied' });
    }
    const allowedFields = ['name', 'description', 'nodes', 'edges', 'viewport', 'published', 'isPublic', 'tags'];
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        workflow[field] = req.body[field];
      }
    });
    workflow.version += 1;
    await workflow.save();
    res.json({ workflow });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }
    if (workflow.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Only the owner can delete workflows' });
    }
    await Workflow.findByIdAndDelete(req.params.id);
    res.json({ message: 'Workflow deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/collaborators', async (req, res) => {
  try {
    const { userId, role } = req.body;
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }
    if (workflow.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Only the owner can manage collaborators' });
    }
    const existing = workflow.collaborators.find(c => c.user.toString() === userId);
    if (existing) {
      existing.role = role || 'viewer';
    } else {
      workflow.collaborators.push({ user: userId, role: role || 'viewer' });
    }
    await workflow.save();
    res.json({ workflow });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id/collaborators/:userId', async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }
    if (workflow.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Only the owner can manage collaborators' });
    }
    workflow.collaborators = workflow.collaborators.filter(
      c => c.user.toString() !== req.params.userId
    );
    await workflow.save();
    res.json({ workflow });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/fork', async (req, res) => {
  try {
    const original = await Workflow.findById(req.params.id);
    if (!original) {
      return res.status(404).json({ error: 'Workflow not found' });
    }
    const forked = await Workflow.create({
      name: `${original.name} (fork)`,
      description: original.description,
      owner: req.user._id,
      nodes: original.nodes,
      edges: original.edges,
      viewport: original.viewport,
      tags: original.tags,
    });
    res.status(201).json({ workflow: forked });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
