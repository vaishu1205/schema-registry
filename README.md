# Schema Registry

A production-ready Schema Registry and Contract Enforcement Service built with Node.js, PostgreSQL, and React.

## Architecture

- **Backend**: Node.js with Express
- **Database**: PostgreSQL 14
- **Frontend**: React with Nginx
- **Containerization**: Docker + Docker Compose

## Quick Start

### Prerequisites

- Docker Desktop installed and running
- Git

### Setup

1. Clone the repository
2. Copy the environment file:

```
cp .env.example .env
```

3. Start all services:

```
docker-compose up --build
```

4. Access the application:

- Frontend: http://localhost:3000
- API: http://localhost:4000
- Health Check: http://localhost:4000/health

## API Endpoints

### Public Endpoints

| Method | Endpoint                                | Description                              |
| ------ | --------------------------------------- | ---------------------------------------- |
| GET    | /health                                 | Health check                             |
| GET    | /api/schemas/subjects                   | List all subjects                        |
| GET    | /api/schemas/:subject/versions          | List versions for a subject              |
| GET    | /api/schemas/:subject/versions/:version | Get a specific schema version            |
| POST   | /api/validate/:subject                  | Validate a payload against latest schema |

### Protected Endpoints (require X-API-KEY header)

| Method | Endpoint                                | Description                   |
| ------ | --------------------------------------- | ----------------------------- |
| POST   | /api/schemas/:subject                   | Register a new schema version |
| POST   | /api/schemas/:subject/compatibility     | Check schema compatibility    |
| DELETE | /api/schemas/:subject/versions/:version | Deprecate a schema version    |

## Authentication

Protected endpoints require the `X-API-KEY` header:

```
X-API-KEY: a-secure-test-api-key-12345
```

## Compatibility Modes

| Mode     | Description                              |
| -------- | ---------------------------------------- |
| BACKWARD | New schema can read data from old schema |
| FORWARD  | Old schema can read data from new schema |
| FULL     | Both backward and forward compatible     |
| NONE     | No compatibility checking                |

## Example Usage

### Register a schema

```bash
curl -X POST http://localhost:4000/api/schemas/user-profile \
  -H "Content-Type: application/json" \
  -H "X-API-KEY: a-secure-test-api-key-12345" \
  -d '{"schema": {"type": "object", "properties": {"id": {"type": "string"}}, "required": ["id"]}}'
```

### Check compatibility

```bash
curl -X POST http://localhost:4000/api/schemas/user-profile/compatibility \
  -H "Content-Type: application/json" \
  -H "X-API-KEY: a-secure-test-api-key-12345" \
  -d '{"schema": {"type": "object", "properties": {"id": {"type": "string"}, "email": {"type": "string"}}, "required": ["id"]}}'
```

### Validate a payload

```bash
curl -X POST http://localhost:4000/api/validate/order-event \
  -H "Content-Type: application/json" \
  -d '{"orderId": "ord_123", "userId": "usr_456", "amount": 99.99}'
```

## Frontend Features

- **Schema Browser**: Browse all subjects and their versions with field details
- **Version Diff**: Side-by-side visual comparison of two schema versions
- **Compatibility Matrix**: Grid view showing compatibility between all version pairs
- **Payload Validator**: Test JSON payloads against the latest schema

## Seeded Data

The application comes with pre-seeded data:

- `user-profile` (2 versions, BACKWARD compatibility)
- `order-event` (1 version, BACKWARD compatibility)

## Environment Variables

See `.env.example` for all required variables.
