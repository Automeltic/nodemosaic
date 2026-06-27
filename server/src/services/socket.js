const Y = require('yjs');
const { executeWorkflow } = require('./engine');

const documents = new Map();
const activeUsers = new Map();

function setupSocketHandlers(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }
    try {
      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'nodemosaic_dev_secret_change_in_production');
      socket.userId = decoded.id;
      socket.userEmail = decoded.email;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userEmail}`);

    socket.on('workflow:join', (workflowId) => {
      socket.join(`workflow:${workflowId}`);
      if (!documents.has(workflowId)) {
        const doc = new Y.Doc();
        doc.getMap('workflow');
        documents.set(workflowId, doc);
      }
      if (!activeUsers.has(workflowId)) {
        activeUsers.set(workflowId, new Map());
      }
      activeUsers.get(workflowId).set(socket.id, {
        userId: socket.userId,
        email: socket.userEmail,
        joinedAt: new Date(),
      });
      io.to(`workflow:${workflowId}`).emit('workflow:users', {
        users: Array.from(activeUsers.get(workflowId).values()),
      });
    });

    socket.on('workflow:leave', (workflowId) => {
      socket.leave(`workflow:${workflowId}`);
      if (activeUsers.has(workflowId)) {
        activeUsers.get(workflowId).delete(socket.id);
        io.to(`workflow:${workflowId}`).emit('workflow:users', {
          users: Array.from(activeUsers.get(workflowId).values()),
        });
      }
    });

    socket.on('workflow:update', (data) => {
      const { workflowId, nodes, edges, viewport } = data;
      socket.to(`workflow:${workflowId}`).emit('workflow:updated', {
        nodes,
        edges,
        viewport,
        updatedBy: socket.userEmail,
      });
    });

    socket.on('workflow:cursor', (data) => {
      const { workflowId, position } = data;
      socket.to(`workflow:${workflowId}`).emit('workflow:cursor', {
        userId: socket.userId,
        email: socket.userEmail,
        position,
      });
    });

    socket.on('workflow:execute', async (data) => {
      const { workflowId, nodes, edges, inputs } = data;
      try {
        const result = await executeWorkflow(nodes, edges, inputs || {});
        socket.emit('workflow:executed', { success: true, ...result });
      } catch (err) {
        socket.emit('workflow:executed', { success: false, error: err.message });
      }
    });

    socket.on('workflow:chat', (data) => {
      const { workflowId, message } = data;
      io.to(`workflow:${workflowId}`).emit('workflow:chat', {
        userId: socket.userId,
        email: socket.userEmail,
        message,
        timestamp: new Date(),
      });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userEmail}`);
      activeUsers.forEach((users, workflowId) => {
        if (users.has(socket.id)) {
          users.delete(socket.id);
          io.to(`workflow:${workflowId}`).emit('workflow:users', {
            users: Array.from(users.values()),
          });
        }
      });
    });
  });
}

module.exports = { setupSocketHandlers };
