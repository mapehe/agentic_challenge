import request from 'supertest';
import { API_URL, DB_URL } from './config';
import { Client } from 'pg';

describe('Inventory API Endpoint Tests', () => {
  let client: Client;

  beforeAll(async () => {
    client = new Client({ connectionString: DB_URL });
    await client.connect();
  });

  afterAll(async () => {
    await client.end();
  });

  beforeEach(async () => {
    await client.query(
      'TRUNCATE products, categories RESTART IDENTITY CASCADE',
    );
  });

  describe('POST /categories', () => {
    it('should create a new category', async () => {
      const response = await request(API_URL)
        .post('/categories')
        .send({ name: 'Electronics' });

      expect(response.status).toBe(201);
    });

    it('should return 400 if name is missing', async () => {
      const response = await request(API_URL).post('/categories').send({});

      expect(response.status).toBe(400);
    });

    it('should return 409 if category name already exists', async () => {
      await request(API_URL).post('/categories').send({ name: 'Electronics' });

      const response = await request(API_URL)
        .post('/categories')
        .send({ name: 'Electronics' });

      expect(response.status).toBe(409);
    });
  });

  describe('POST /products', () => {
    let categoryId: number;

    beforeEach(async () => {
      const res = await client.query(
        "INSERT INTO categories (name) VALUES ('Home') RETURNING id",
      );
      categoryId = res.rows[0].id;
    });

    it('should create a product with valid data', async () => {
      const response = await request(API_URL).post('/products').send({
        name: 'Toaster',
        price: 29.99,
        stock: 10,
        categoryId: categoryId,
      });

      expect(response.status).toBe(201);
    });

    it('should return 400 for a non-existent categoryId', async () => {
      const response = await request(API_URL).post('/products').send({
        name: 'Ghost Item',
        price: 10.0,
        stock: 5,
        categoryId: 9999, // Non-existent
      });

      expect(response.status).toBe(400);
    });

    it('should return 400 for negative price', async () => {
      const response = await request(API_URL).post('/products').send({
        name: 'Broken Item',
        price: -5.0,
        stock: 5,
        categoryId: categoryId,
      });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /products', () => {
    beforeEach(async () => {
      const cat = await client.query(
        "INSERT INTO categories (name) VALUES ('Books') RETURNING id",
      );
      const catId = cat.rows[0].id;

      await client.query(
        "INSERT INTO products (name, price, stock, category_id) VALUES ('Hardcover', 20, 5, $1), ('Paperback', 10, 2, $1)",
        [catId],
      );
    });

    it('should return all products with categoryName', async () => {
      const response = await request(API_URL).get('/products');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body[0]).toHaveProperty('categoryName', 'Books');
    });

    it('should filter products by category query param', async () => {
      const otherCat = await client.query(
        "INSERT INTO categories (name) VALUES ('Tools') RETURNING id",
      );
      const otherId = otherCat.rows[0].id;

      const response = await request(API_URL).get(
        `/products?category=${otherId}`,
      );
      expect(response.status).toBe(200);
      expect(response.body.length).toBe(0); // Tools has no products
    });
  });

  describe('PATCH /products/:id/restock', () => {
    let productId: number;

    beforeEach(async () => {
      const cat = await client.query(
        "INSERT INTO categories (name) VALUES ('Food') RETURNING id",
      );
      const prod = await client.query(
        "INSERT INTO products (name, price, stock, category_id) VALUES ('Apple', 1.0, 10, $1) RETURNING id",
        [cat.rows[0].id],
      );
      productId = prod.rows[0].id;
    });

    it('should increment stock atomically', async () => {
      const response = await request(API_URL)
        .patch(`/products/${productId}/restock`)
        .send({ amount: 5 });

      expect(response.status).toBe(200);

      const res = await client.query(
        'SELECT stock FROM products WHERE id = $1',
        [productId],
      );
      expect(res.rows[0].stock).toBe(15);
    });

    it('should return 400 for negative amount', async () => {
      const response = await request(API_URL)
        .patch(`/products/${productId}/restock`)
        .send({ amount: -10 });

      expect(response.status).toBe(400);
    });

    it('should return 404 for non-existent product ID', async () => {
      const response = await request(API_URL)
        .patch('/products/9999/restock')
        .send({ amount: 10 });

      expect(response.status).toBe(404);
    });
  });
});
