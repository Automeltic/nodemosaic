const mongoose = require('mongoose');

const deploymentSchema = new mongoose.Schema({
  workflow: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workflow',
    required: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'deploying', 'running', 'stopped', 'failed', 'scaling'],
    default: 'pending',
  },
  provider: {
    type: String,
    enum: ['aws', 'gcp', 'azure', 'docker', 'kubernetes'],
    default: 'docker',
  },
  region: {
    type: String,
    default: 'us-east-1',
  },
  endpoint: {
    type: String,
    default: '',
  },
  config: {
    minInstances: { type: Number, default: 1 },
    maxInstances: { type: Number, default: 5 },
    cpu: { type: String, default: '0.5' },
    memory: { type: String, default: '512Mi' },
    autoScaling: { type: Boolean, default: true },
    cpuThreshold: { type: Number, default: 70 },
    memoryThreshold: { type: Number, default: 80 },
  },
  metrics: {
    requestsTotal: { type: Number, default: 0 },
    requestsSuccess: { type: Number, default: 0 },
    requestsError: { type: Number, default: 0 },
    avgLatency: { type: Number, default: 0 },
    cpuUsage: { type: Number, default: 0 },
    memoryUsage: { type: Number, default: 0 },
    activeInstances: { type: Number, default: 0 },
  },
  deployedAt: Date,
  stoppedAt: Date,
}, { timestamps: true });

deploymentSchema.index({ workflow: 1 });
deploymentSchema.index({ owner: 1, status: 1 });

module.exports = mongoose.model('Deployment', deploymentSchema);
