# Inventory Management API Challenge

## 1. Overview

Your goal is to build a RESTful API that manages an inventory of products and their associated categories. The server must connect to a local **PostgreSQL** instance.

## 2. Technical Requirements

- **Runtime/Language:** Any (e.g., Node.js, Go, Python, Rust).
- **Database:** PostgreSQL (local instance).
- **Port (API):** The server must listen on port `3000`.
- **Database Connection:** \* **Host:** `localhost`
  - **Port:** `5432`
  - **User:** `postgres`
  - **Password:** `postgres`
  - **Database Name:** `inventory_db`.
- **Validation:** All inputs must be validated. Return appropriate HTTP status codes.

## 3. Database Schema

### `categories` Table

| Column | Type         | Constraints      |
| :----- | :----------- | :--------------- |
| `id`   | SERIAL       | PRIMARY KEY      |
| `name` | VARCHAR(255) | UNIQUE, NOT NULL |

### `products` Table

| Column        | Type           | Constraints                          |
| :------------ | :------------- | :----------------------------------- |
| `id`          | SERIAL         | PRIMARY KEY                          |
| `name`        | VARCHAR(255)   | NOT NULL                             |
| `price`       | DECIMAL(12, 2) | NOT NULL CHECK(price > 0)            |
| `stock`       | INTEGER        | NOT NULL DEFAULT 0 CHECK(stock >= 0) |
| `category_id` | INTEGER        | REFERENCES categories(id)            |

## 4. API Endpoints

### **POST /categories**

- **Payload:** `{ "name": string }`
- **Logic:** Create a new category.
- **Success:** `201 Created`
- **Failure:** `400 Bad Request` (missing name) or `409 Conflict` (name already exists).

### **POST /products**

- **Payload:** `{ "name": string, "price": number, "stock": number, "categoryId": number }`
- **Logic:** Add a product.
- **Constraints:**
  - The `categoryId` **must** exist (Foreign Key constraint).
  - The `price` **must** be a positive number.
- **Success:** `201 Created`
- **Failure:** `400 Bad Request` (validation fails or invalid category).

### **GET /products**

- **Query Params (Optional):** `?category={id}`
- **Logic:** Return all products. If the category query param is provided, filter the results.
- **Response:** `200 OK` with an array of products. Each object must include `categoryName` via an `INNER JOIN`.

### **PATCH /products/:id/restock**

- **Payload:** `{ "amount": number }`
- **Logic:** Increment the `stock` of the product by the specified amount.
- **Constraint:** Must be an atomic update: `SET stock = stock + $1`.
- **Success:** `200 OK`
- **Failure:** `404 Not Found` (missing product) or `400` (negative amount).
