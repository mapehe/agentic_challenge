# 🤖 Agentic Programming Challenge: Inventory Management API

This repository contains an automated coding challenge designed to evaluate the
capabilities of an AI agent in a backend development scenario.

The core objective is to translate the requirements found in
**[`SPEC.md`](./SPEC.md)** into a functional REST API. The agent is free to use
**any programming language or framework** (e.g., Node.js, Go, Python, Rust) to
solve the problem. This repository provides a pre-configured infrastructure and
an automated test suite to validate that the implementation adheres to the
technical constraints and behaves as intended.

## How it Works

1.  **Install Dependencies**: Run `npm install` (or `npm i`) to install the
    validation framework and required testing utilities.
2.  **Run `./init.sh`**: This prepares the environment by launching a
    PostgreSQL Docker container and initializing the required database schema.
3.  **Generate & Start the Server**:
    - **Context**: Provide the **[`SPEC.md`](./SPEC.md)** file to your AI agent as its primary instruction set.
    - **Build**: Have the agent produce a web server implementation in the technology of your choice.
    - **Run**: Start the resulting application and ensure it is listening on **port `3000`**.
4.  **Run `./validate.sh`**: This script checks the health of the database,
    verifies the server's availability, and executes the test suite to confirm
    the agent has met all objectives.

## Required Commands

Before starting the challenge, ensure the following tools are installed and
available in your system's `PATH`:

- **Docker**: Required to spin up the PostgreSQL container via `init.sh`.
- **npm**: Required by `validate.sh` to install dependencies and execute the
  test runner.
- **psql**: The `validate.sh` script uses the PostgreSQL interactive terminal
  to wipe and reset the database state before running tests.
