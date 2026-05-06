import request from 'supertest';
import { API_URL, DB_URL } from './config';
import { Client } from 'pg';

describe('API Benchmark Sanity Check', () => {
  it('should return 404 for a non-existent route', async () => {
    try {
      const response = await request(API_URL).get('/this-route-does-not-exist');
      expect(response.status).toBe(404);
    } catch (error) {
      throw new Error(
        "Server is not reachable. Ensure the agent's server is running on :3000",
      );
    }
  });

  it('should connect to the database and verify required tables exist', async () => {
    const client = new Client({ connectionString: DB_URL });

    try {
      await client.connect();

      // Query the Postgres internal schema for our tables
      const res = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('categories', 'products');
      `);

      const tableNames = res.rows.map((row) => row.table_name);

      // Verify both tables are present
      expect(tableNames).toContain('categories');
      expect(tableNames).toContain('products');
    } catch (error) {
      throw new Error(
        `Database connection failed: Check if Postgres is running at 5432.`,
      );
    } finally {
      await client.end();
    }
  });
});
