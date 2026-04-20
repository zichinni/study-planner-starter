# Troubleshooting Notes - Study Planner App

This file documents the Redis startup issue and the fix.

## Problem Seen

Only the frontend and backend containers were running.
The Redis container kept crashing.

Docker Compose logs showed warnings like:

```text
The "REDIS_PASSWORD" variable is not set. Defaulting to a blank string.
```

Redis also failed with a fatal config error similar to:

```text
*** FATAL CONFIG FILE ERROR ***
wrong number of arguments
```

## Root Cause

Docker Compose was not loading the `.env` file properly during startup, so `${REDIS_PASSWORD}` expanded to an empty value.

Because of that, the Redis command became malformed and Redis interpreted the remaining arguments incorrectly.

## Fix Applied

### 1) Add the password to `.env`

```env
REDIS_PASSWORD=myredispass
```

### 2) Start Compose with explicit env file loading

```bash
docker compose --env-file .env up --build
```

### 3) Use array syntax for the Redis command

```yaml
command:
  [
    "redis-server",
    "--requirepass",
    "${REDIS_PASSWORD}"
  ]
```

### 4) Make backend connect to Redis by service name

```python
host='redis'
```

## Why This Fix Works

- `--env-file .env` makes sure Docker Compose reads the password
- array command syntax prevents Redis arguments from being merged incorrectly
- service-name networking lets containers talk to each other inside the Compose network

## Quick Checks

### Check container status

```bash
docker compose ps
```

### Check Redis logs

```bash
docker compose logs redis
```

### Check all service logs

```bash
docker compose logs
```

## Healthy State

You should see:

- frontend running
- backend running
- redis running
- no blank `REDIS_PASSWORD` warning
- no Redis fatal config error

## If It Breaks Again

Run these in order:

```bash
cat .env
docker compose down
docker compose --env-file .env up --build
docker compose logs redis
```

Then verify:

- `.env` is in the project root
- `REDIS_PASSWORD` exists in `.env`
- Compose command includes `--env-file .env`
- backend uses `host='redis'`
- Redis service name in Compose is `redis`

## Lessons Learned

- container-to-container communication should use service names
- `.env` issues can silently break container startup
- YAML command formatting matters a lot for services like Redis
- logs usually show the real source of the problem