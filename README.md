# DeadlineDesk

Monorepo with Django backend and React+Vite frontend.

## Prerequisites
Python 3.12+, Node 20+, Docker.

## Quick Start
cp .env.example .env
make install
make migrate
make backend
make frontend

## Docker
make docker-build && make docker-up

## Makefile
See `make help`.

## Env Vars
See .env.example.
