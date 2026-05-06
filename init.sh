#!/bin/bash

set -eou pipefail

# Configuration
DB_CONTAINER_NAME="inventory_postgres"
DB_NAME="inventory_db"
DB_USER="postgres"
DB_PASS="postgres"
DB_PORT="5432"

echo "🔍 Checking for existing database container..."

# Check if a container with this name already exists (running or stopped)
if [ "$(docker ps -aq -f name=^/${DB_CONTAINER_NAME}$)" ]; then
    echo "⚠️  A container named '$DB_CONTAINER_NAME' already exists."
    read -p "Do you want to delete it and start fresh? (y/N): " confirm
    if [[ $confirm == [yY] || $confirm == [yY][eE][sS] ]]; then
        echo "🗑️  Removing existing container..."
        docker rm -f $DB_CONTAINER_NAME > /dev/null
    else
        echo "❌ Setup aborted. Please rename or remove the existing container manually."
        exit 1
    fi
fi

echo "🚀 Starting Inventory Database Setup..."

# 1. Start PostgreSQL Container
# We use the official postgres image and expose port 5432
docker run --name $DB_CONTAINER_NAME \
  -e POSTGRES_PASSWORD=$DB_PASS \
  -e POSTGRES_DB=$DB_NAME \
  -p $DB_PORT:5432 \
  -d postgres:latest

echo "⏳ Waiting for PostgreSQL to be ready..."

# 2. Health check: Wait until postgres is accepting connections
until docker exec $DB_CONTAINER_NAME pg_isready -U $DB_USER; do
  sleep 2
done

echo "✅ PostgreSQL is up! Running migrations..."

# 3. Create Schema
docker exec -i $DB_CONTAINER_NAME psql -U $DB_USER -d $DB_NAME <<EOF
-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL
);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(12, 2) NOT NULL CHECK (price > 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL
);
EOF

echo "---"
echo "🎉 Database is ready!"
echo "Host: localhost"
echo "Port: $DB_PORT"
echo "Database: $DB_NAME"
echo "User/Pass: $DB_USER / $DB_PASS"
echo "---"
echo "💡 You can now start your solution server on port 3000."
echo "🧪 Once the server is running, validate your implementation using: ./validate.sh"
echo "---"
