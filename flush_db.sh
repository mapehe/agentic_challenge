#!/bin/bash

# Configuration
DB_NAME="inventory_db"
DB_USER="postgres"
DB_PASS="postgres"
DB_HOST="localhost"
DB_PORT="5432"

export PGPASSWORD=$DB_PASS

psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME <<EOF
TRUNCATE TABLE products, categories RESTART IDENTITY CASCADE;
EOF
