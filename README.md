# NodeMosaic

NodeMosaic is a sleek, browser‑based platform that turns NodeJS into a modular, visual playground. Drag and drop pre‑built Node modules, wire them together with custom event triggers, and instantly test the workflow in a sandboxed environment—all without writing a single line of code.

## Features

- **Visual Workflow Builder** — Drag-and-drop interface built with React Flow
- **10+ Pre-built Modules** — HTTP requests, custom functions, filters, transforms, delays, webhooks, schedules, database queries, notifications, and logging
- **Sandboxed Execution** — Test workflows instantly in a secure VM2 sandbox
- **One-Click Deployment** — Deploy to Docker, Kubernetes, AWS, GCP, or Azure
- **Auto-Scaling** — Automatically scale instances based on CPU/memory thresholds
- **Real-Time Dashboards** — Track performance, errors, and usage with live metrics
- **Collaborative Editing** — Real-time multi-user editing via Socket.io
- **Version Control** — Automatic version tracking for every workflow change
- **Role-Based Permissions** — Admin, editor, and viewer roles with per-workflow collaborator management
- **Dark Theme** — Modern dark UI built with Material UI

## Tech Stack

- **Frontend:** React 18, React Flow, Material UI, Redux Toolkit, Recharts, Socket.io Client
- **Backend:** Node.js, Express, MongoDB (Mongoose), Socket.io, JWT Auth, VM2
- **Deployment:** Docker, Kubernetes, AWS Lambda, Google Cloud Run, Azure Functions

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (or a MongoDB Atlas connection string)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/nodemosaic.git
cd nodemosaic

# Install all dependencies
npm run install:all

# Set up environment variables
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI and JWT secret

# Start development servers
npm run dev
```

The app will be available at:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/nodemosaic` |
| `JWT_SECRET` | JWT signing secret | (required) |
| `JWT_EXPIRES_IN` | Token expiration | `7d` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:3000` |
| `CLOUD_PROVIDER` | Default cloud provider | `aws` |
| `CLOUD_REGION` | Default region | `us-east-1` |

## Usage

1. **Register/Login** — Create an account or sign in
2. **Create a Workflow** — Click "New Workflow" on the dashboard
3. **Build** — Drag nodes from the palette onto the canvas, connect them, and configure each node
4. **Test** — Click the play button to execute the workflow in the sandbox
5. **Deploy** — Click "Deploy" to publish to your chosen cloud provider
6. **Monitor** — View real-time metrics on the dashboard and deployments page

## Available Node Types

| Node | Category | Description |
|------|----------|-------------|
| HTTP Request | Network | Make HTTP requests to external APIs |
| Webhook | Network | Receive incoming webhook calls |
| Custom Function | Logic | Run custom JavaScript code in a sandbox |
| Filter | Logic | Filter data based on conditions |
| Transform | Data | Transform data with JavaScript expressions |
| Database Query | Data | Query databases |
| Delay | Flow Control | Add a time delay |
| Schedule | Flow Control | Trigger on a schedule |
| Logger | Output | Log messages to console |
| Notification | Output | Send notifications |

## API Endpoints

### Authentication
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Get current user
- `PUT /api/auth/me` — Update profile

### Workflows
- `GET /api/workflows` — List workflows
- `GET /api/workflows/:id` — Get workflow
- `POST /api/workflows` — Create workflow
- `PUT /api/workflows/:id` — Update workflow
- `DELETE /api/workflows/:id` — Delete workflow
- `POST /api/workflows/:id/collaborators` — Add collaborator
- `DELETE /api/workflows/:id/collaborators/:userId` — Remove collaborator
- `POST /api/workflows/:id/fork` — Fork workflow

### Deployments
- `GET /api/deployments` — List deployments
- `GET /api/deployments/:id` — Get deployment
- `POST /api/deployments` — Create deployment
- `POST /api/deployments/:id/stop` — Stop deployment
- `POST /api/deployments/:id/scale` — Scale deployment
- `DELETE /api/deployments/:id` — Delete deployment

### Dashboard
- `GET /api/dashboard/stats` — Get dashboard statistics
- `GET /api/dashboard/deployments/:id/metrics` — Get deployment metrics
- `GET /api/dashboard/deployments/:id/timeline` — Get deployment timeline

## Testing

```bash
npm test
```

## License

MIT
