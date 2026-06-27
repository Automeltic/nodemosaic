const express = require('express');
const Deployment = require('../models/Deployment');
const Workflow = require('../models/Workflow');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/stats', async (req, res) => {
  try {
    const totalWorkflows = await Workflow.countDocuments({
      $or: [
        { owner: req.user._id },
        { 'collaborators.user': req.user._id },
      ],
    });
    const activeDeployments = await Deployment.countDocuments({
      owner: req.user._id,
      status: { $in: ['running', 'scaling'] },
    });
    const totalDeployments = await Deployment.countDocuments({ owner: req.user._id });
    const recentDeployments = await Deployment.find({ owner: req.user._id })
      .populate('workflow', 'name')
      .sort({ createdAt: -1 })
      .limit(5);
    const deployments = await Deployment.find({ owner: req.user._id, status: 'running' });
    const aggregatedMetrics = deployments.reduce((acc, d) => {
      acc.requestsTotal += d.metrics.requestsTotal || 0;
      acc.requestsSuccess += d.metrics.requestsSuccess || 0;
      acc.requestsError += d.metrics.requestsError || 0;
      acc.activeInstances += d.metrics.activeInstances || 0;
      return acc;
    }, { requestsTotal: 0, requestsSuccess: 0, requestsError: 0, activeInstances: 0 });
    const successRate = aggregatedMetrics.requestsTotal > 0
      ? ((aggregatedMetrics.requestsSuccess / aggregatedMetrics.requestsTotal) * 100).toFixed(1)
      : 100;
    res.json({
      stats: {
        totalWorkflows,
        activeDeployments,
        totalDeployments,
        successRate: parseFloat(successRate),
        ...aggregatedMetrics,
      },
      recentDeployments,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/deployments/:id/metrics', async (req, res) => {
  try {
    const deployment = await Deployment.findById(req.params.id);
    if (!deployment) {
      return res.status(404).json({ error: 'Deployment not found' });
    }
    if (deployment.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    res.json({ metrics: deployment.metrics });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/deployments/:id/timeline', async (req, res) => {
  try {
    const deployment = await Deployment.findById(req.params.id);
    if (!deployment) {
      return res.status(404).json({ error: 'Deployment not found' });
    }
    if (deployment.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    const timeline = [];
    if (deployment.createdAt) {
      timeline.push({ event: 'created', timestamp: deployment.createdAt });
    }
    if (deployment.deployedAt) {
      timeline.push({ event: 'deployed', timestamp: deployment.deployedAt });
    }
    if (deployment.stoppedAt) {
      timeline.push({ event: 'stopped', timestamp: deployment.stoppedAt });
    }
    timeline.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    res.json({ timeline });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
