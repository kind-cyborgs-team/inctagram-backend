# Inctagram Backend

Backend часть проекта Inctagram, построенная на **NestJS** с использованием микросервисной архитектуры и monorepo.

## Tech Stack

- Node.js 24+
- NestJS 11
- TypeScript
- PostgreSQL
- MinIO (for local S3 storage)
- Prisma ORM 7
- Yarn 1
- Docker
- Jenkins
- Kubernetes
- Jest / Supertest

## Architecture

Проект организован по принципу monorepo и состоит из трёх приложений и общих библиотек.

```text
inctagram-backend/
├── apps/
│   ├── api-gateway/    # API Gateway
│   ├── users/          # Users microservice
│   ├── posts/          # Posts microservice
│   └── files/          # Files microservice
│
├── libs/
│   ├── common/         # Shared modules, configs, filters
│   └── database/       # Database module
│
├── prisma/             # Prisma schema and migrations
├── generated/          # Generated Prisma Client
├── package.json
├── nest-cli.json
└── prisma7.config.ts
```

### Applications

| Application | Description |
|---|---|
| API Gateway | Entry point for external API requests |
| Users | User-related functionality |
| Posts | Posts-related functionality |
<<<<<<< HEAD
=======
| Files | File metadata management and S3 coordination |
>>>>>>> origin/develop

Shared libraries provide reusable infrastructure and common functionality across applications.

## Requirements

- Node.js >= 24.11
- Yarn 1.22+
- PostgreSQL

## Getting Started

### 1. Clone repository

```bash
git clone https://github.com/kind-cyborgs-team/inctagram-backend.git

cd inctagram-backend
```

### 2. Install dependencies

```bash
yarn install
```

### 3. Configure environment

Create the appropriate environment file:

- `.env.development.local` — development
- `.env.test.local` — testing
- `.env.production.local` — production

Configure the following variables:

```env
DATABASE_URL=
DIRECT_URL=

NODE_ENV=

API_GATEWAY_PORT=
USERS_PORT=
POSTS_PORT=
<<<<<<< HEAD
=======
FILES_PORT=
>>>>>>> origin/develop
```

`DATABASE_URL` is used for database connections through the connection pool

`DIRECT_URL` is used by Prisma CLI for direct database connections

Never commit real credentials or production secrets to the repository

### 4. Generate Prisma Client

```bash
yarn prisma generate
```

### 5. Run applications

Run all applications in development mode:

```bash
yarn start:dev
```

Run individual applications:

```bash
yarn start:dev:api-gateway
yarn start:dev:users
yarn start:dev:posts
<<<<<<< HEAD
=======
yarn start:dev:files
>>>>>>> origin/develop
```

## Available Scripts

### Build

```bash
yarn build
yarn build:api-gateway
yarn build:users
yarn build:posts
<<<<<<< HEAD
=======
yarn build:files
>>>>>>> origin/develop
```

### Production

```bash
yarn start:prod
yarn start:prod:api-gateway
yarn start:prod:users
yarn start:prod:posts
<<<<<<< HEAD
=======
yarn start:prod:files
>>>>>>> origin/develop
```

### Testing

```bash
# Unit tests
yarn test

# Individual applications
yarn test:api-gateway
yarn test:users
yarn test:posts
<<<<<<< HEAD
=======
yarn test:files
>>>>>>> origin/develop
yarn test:libs

# E2E tests
yarn test:e2e

# Individual E2E suites
yarn test:e2e:api-gateway
yarn test:e2e:users
yarn test:e2e:posts
```

### Code quality

```bash
yarn lint
yarn lint:check

yarn format
yarn format:check
```

## Database

The project uses PostgreSQL and Prisma ORM 7.

Prisma schema:

```text
prisma/schema.prisma
```

Migrations:

```text
prisma/migrations/
```

Generate Prisma Client:

```bash
yarn prisma generate
```

Apply migrations in development:

```bash
yarn prisma migrate dev
```

Apply pending migrations in production:

```bash
yarn prisma migrate deploy
```

## API

The API Gateway uses the global API prefix:

```text
/api/v1
```

Production API:

https://api-gateway.realtproperties.uk/api/v1

## CI/CD

Each microservice has its own Jenkins pipeline and Dockerfile.

The deployment process includes:

1. Checkout source code
2. Install dependencies
3. Generate Prisma Client
4. Run unit tests
5. Run E2E tests
6. Build Docker image
7. Push image to Docker Registry
8. Deploy application to Kubernetes

### Docker

Each application has an independent Dockerfile:

```text
apps/
├── api-gateway/Dockerfile
├── users/Dockerfile
<<<<<<< HEAD
└── posts/Dockerfile
=======
├── posts/Dockerfile
└── files/Dockerfile
>>>>>>> origin/develop
```

Docker images are built independently, allowing each microservice to be deployed separately.

### Kubernetes

Production deployments are managed through Kubernetes.

- Each microservice has its own Deployment
- Application configuration is provided through Kubernetes Secrets
- Services communicate through Kubernetes networking
- Applications run in production mode

## Development Workflow

- `main` — stable branch
- `develop` — integration branch
- `feature/*` — new functionality
- `fix/*` — bug fixes
- `chore/*` — maintenance and infrastructure

All changes should be submitted through Pull Requests.

Direct pushes to `main` are not allowed.