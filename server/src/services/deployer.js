const Deployment = require('../models/Deployment');

async function deployWorkflow(deployment, workflow) {
  try {
    deployment.status = 'deploying';
    await deployment.save();

    await new Promise(resolve => setTimeout(resolve, 2000));

    deployment.status = 'running';
    deployment.endpoint = `https://${deployment._id}.nodemosaic.app`;
    deployment.deployedAt = new Date();
    deployment.metrics = {
      requestsTotal: 0,
      requestsSuccess: 0,
      requestsError: 0,
      avgLatency: 0,
      cpuUsage: 0,
      memoryUsage: 0,
      activeInstances: 1,
    };
    await deployment.save();

    simulateMetrics(deployment);
  } catch (err) {
    deployment.status = 'failed';
    await deployment.save();
    throw err;
  }
}

async function stopDeployment(deployment) {
  deployment.status = 'stopped';
  deployment.stoppedAt = new Date();
  deployment.metrics.activeInstances = 0;
  await deployment.save();
}

async function scaleDeployment(deployment) {
  const { minInstances, maxInstances } = deployment.config;
  const target = Math.min(maxInstances, Math.max(minInstances, deployment.metrics.activeInstances));
  deployment.metrics.activeInstances = target;
  await deployment.save();
}

function simulateMetrics(deployment) {
  const interval = setInterval(async () => {
    try {
      const current = await Deployment.findById(deployment._id);
      if (!current || current.status !== 'running') {
        clearInterval(interval);
        return;
      }
      const newRequests = Math.floor(Math.random() * 50) + 10;
      const newSuccess = Math.floor(newRequests * (0.85 + Math.random() * 0.14));
      const newError = newRequests - newSuccess;
      const newLatency = Math.floor(Math.random() * 200) + 20;
      const newCpu = Math.floor(Math.random() * 60) + 10;
      const newMemory = Math.floor(Math.random() * 70) + 20;

      const totalRequests = current.metrics.requestsTotal + newRequests;
      const totalSuccess = current.metrics.requestsSuccess + newSuccess;
      const totalError = current.metrics.requestsError + newError;
      const avgLatency = Math.round(
        ((current.metrics.avgLatency * current.metrics.requestsTotal) + (newLatency * newRequests)) / totalRequests
      );

      const shouldScale = newCpu > (current.config.cpuThreshold || 70) &&
        current.metrics.activeInstances < (current.config.maxInstances || 5) &&
        current.config.autoScaling;

      current.metrics = {
        requestsTotal: totalRequests,
        requestsSuccess: totalSuccess,
        requestsError: totalError,
        avgLatency,
        cpuUsage: newCpu,
        memoryUsage: newMemory,
        activeInstances: shouldScale
          ? current.metrics.activeInstances + 1
          : current.metrics.activeInstances,
      };
      current.markModified('metrics');
      await current.save();
    } catch (err) {
      if (err.message.includes('deployment')) {
        clearInterval(interval);
      }
    }
  }, 5000);
}

module.exports = { deployWorkflow, stopDeployment, scaleDeployment };
