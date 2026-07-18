import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

// Check if DATABASE_URL exists
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not defined in environment variables')
}

// Create PostgreSQL connection
const client = postgres(process.env.DATABASE_URL)

// Create Drizzle instance
export const db = drizzle(client, { schema })
