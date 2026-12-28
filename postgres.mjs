import { PGlite } from '@electric-sql/pglite'
import pg from 'pg'

export async function openDatabase(url, directory = '.pgdata') {
  const client = url ? new pg.Pool({connectionString:url, connectionTimeoutMillis:5000}) : new PGlite(directory)
  try {
    await client.query(`CREATE TABLE IF NOT EXISTS messages (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      name TEXT NOT NULL, email TEXT NOT NULL, message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`)
  } catch (error) {
    await (url ? client.end() : client.close())
    throw error
  }
  return {
    saveMessage: (name,email,message) => client.query(
      'INSERT INTO messages(name,email,message) VALUES ($1,$2,$3)', [name,email,message]),
    messages: async () => (await client.query('SELECT * FROM messages ORDER BY id DESC')).rows,
    close: () => url ? client.end() : client.close()
  }
}
