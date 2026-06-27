const express = require('express');
const Deployment = require('../models/Deployment');
const Workflow = require('../models/Workflow');
const { authenticate } = require('../middleware/auth');
const { deployWorkflow, stopDeployment, scaleDeployment } = require('../services/deployer');

const router = express.Router();

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const deployments = await Deployment.find({ owner: req.user._id })
      .populate('workflow', 'name')
      .sort({ createdAt: -1 });
    res.json({ deployments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const deployment = await Deployment.findById(req.params.id)
      .populate('workflow', 'name nodes edges');
    if (!deployment) {
      return res.status(404).json({ error: 'Deployment not found' });
    }
    if (deployment.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    res.json({ deployment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { workflowId, provider, region, config } = req.body;
    const workflow = await Workflow.findById(workflowId);
    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }
    if (workflow.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    const deployment = await Deployment.create({
      workflow: workflowId,
      owner: req.user._id,
      status: 'pending',
      provider: provider || 'docker',
      region: region || 'us-east-1',
      config: {
        ...config,
        minInstances: config?.minInstances || 1,
        maxInstances: config?.maxInstances || 5,
        cpu: config?.cpu || '0.5',
        memory: config?.memory || '512Mi',
        autoScaling: config?.autoScaling !== false,
        cpuThreshold: config?.cpuThreshold || 70,
        memoryThreshold: config?.memoryThreshold || 80,
      },
    });
    deployWorkflow(deployment, workflow).catch(err => {
      console.error('Deployment failed:', err);
    });
    res.status(201).json({ deployment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/stop', async (req, res) => {
  try {
    const deployment = await Deployment.findById(req.params.id);
    if (!deployment) {
      return res.status(404).json({ error: 'Deployment not found' });
    }
    if (deployment.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    await stopDeployment(deployment);
    deployment.status = 'stopped';
    deployment.stoppedAt = new Date();
    await deployment.save();
    res.json({ deployment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/scale', async (req, res) => {
  try {
    const { minInstances, maxInstances } = req.body;
    const deployment = await Deployment.findById(req.params.id);
    if (!deployment) {
      return res.status(404).json({ error: 'Deployment not found' });
    }
    if (deployment.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    if (minInstances) deployment.config.minInstances = minInstances;
    if (maxInstances) deployment.config.maxInstances = maxInstances;
    await scaleDeployment(deployment);
    deployment.status = 'scaling';
    await deployment.save();
    res.json({ deployment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deployment = await Deployment.findById(req.params.id);
    if (!deployment) {
      return res.status(404).json({ error: 'Deployment not found' });
    }
    if (deployment.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    await stopDeployment(deployment);
    await Deployment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deployment deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
