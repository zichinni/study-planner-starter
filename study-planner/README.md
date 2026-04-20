# Study Planner - React + Flask + Redis

A lightweight multi-container application built with React, Flask, and Redis.

This project was first built manually with individual Docker commands and was later converted into a Docker Compose setup.

## Stack

* React frontend
* Flask backend
* Redis datastore
* Docker
* Docker Compose

## Features

* Add study tasks
* Delete study tasks
* Persist task data with Redis
* Live frontend code updates with bind mounts
* Backend log persistence with named volumes
* Environment variable support with `.env`
* Multi-container setup managed through Docker Compose

## Ports

* Frontend: 3000
* Backend: 5000
* Redis: 6379 (internal)

## Project Structure

```text
study-planner/
├── backend/
│   ├── app.py
│   ├── Dockerfile
│   ├── requirements.txt
│   └── logs/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yaml
├── .env
└── README.md
```

## Environment Variables

Create a `.env` file in the project root:

```env
REDIS_PASSWORD=myredispass
```

## Docker Compose Setup

Run the project with:

```bash
docker compose up --build
```

Run in detached mode:

```bash
docker compose up -d --build
```

Stop the containers:

```bash
docker compose down
```

Stop and remove containers plus volumes:

```bash
docker compose down -v
```

## Volumes

Two named volumes are used in this project:

* `redis-data`

  * Stores Redis database files
  * Keeps tasks persistent even if containers are removed

* `backend-logs`

  * Stores backend-generated log files
  * Persists logs outside the backend container

## Networking

Docker Compose automatically creates a shared network for all services.

The backend connects to Redis using the Redis service name:

```python
host='redis-con'
```

This allows containers to communicate without manually creating a Docker network.

## Frontend Development

The frontend source folder is bind-mounted into the container:

```yaml
- ./frontend/src:/app/src
```

This allows live code changes without rebuilding the image.

The frontend also uses:

```yaml
stdin_open: true
tty: true
```

This keeps the React container running in interactive mode and supports hot reload.

## Persistence Test

To test Redis persistence:

1. Start the project
2. Add a few tasks
3. Stop the containers
4. Start the containers again
5. Confirm that the tasks still remain

This proves that Redis data is stored inside the `redis-data` named volume.

## Learning Outcomes

This project helped practice:

* Docker images
* Docker containers
* Docker volumes
* Docker networks
* Bind mounts
* Environment variables
* Docker Compose
* React + Flask communication
* Redis persistence
* Multi-container applications

## Author

zichinni



# Study Planner App (React + Flask + Redis)

This project is a Docker Compose based study planner application with three services:

- **frontend**: React app
- **backend**: Flask API
- **redis**: Redis data store

## Project Structure

```text
study-planner/
├── backend/
├── frontend/
├── docker-compose.yaml
├── .env
└── README.md
```

## Requirements

- Docker
- Docker Compose

## Environment Variables

Create a `.env` file in the project root:

```env
REDIS_PASSWORD=myredispass
```

## Important Redis Configuration

The Redis password must be loaded from `.env`.

Use Docker Compose with:

```bash
docker compose --env-file .env up --build
```

This forces Docker Compose to load the environment file correctly.

## Running the Project

From the project root:

```bash
docker compose down
docker compose --env-file .env up --build
```

To run in the background:

```bash
docker compose --env-file .env up --build -d
```

## Recommended Redis Service Configuration

Use array form for the Redis command in `docker-compose.yaml`:

```yaml
redis:
  image: redis/redis-stack:latest
  container_name: redis
  command:
    [
      "redis-server",
      "--requirepass",
      "${REDIS_PASSWORD}"
    ]
```

This avoids command parsing issues.

## Backend Redis Host

The backend must connect to Redis using the service name:

```python
host='redis'
```

Do not use:

- `localhost`
- old container names like `redis-con`

## Useful Commands

View running containers:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs
```

View Redis logs only:

```bash
docker compose logs redis
```

Stop everything:

```bash
docker compose down
```

Rebuild from scratch:

```bash
docker compose down
docker compose --env-file .env up --build
```

## Expected Healthy Result

- frontend container is running
- backend container is running
- redis container is running
- Redis logs do **not** show:

```text
The "REDIS_PASSWORD" variable is not set
```

## Common Cause of Failure

If Redis crashes with a config error, the most likely cause is:

- `.env` was not loaded
- `REDIS_PASSWORD` was blank
- Redis command was written in a format that caused bad argument parsing

## Notes

This project was fixed by:

1. ensuring `.env` contains `REDIS_PASSWORD`
2. running Compose with `--env-file .env`
3. using array syntax for the Redis command
4. making the backend use `host='redis'`
