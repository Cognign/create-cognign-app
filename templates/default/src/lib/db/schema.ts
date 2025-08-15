import { pgTable, text, timestamp, boolean } from 'drizzle-orm/pg-core';

// Todos table - linked to Clerk user ID
export const todos = pgTable('todos', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text('title').notNull(),
  description: text('description'),
  completed: boolean('completed').default(false),
  userId: text('user_id').notNull(), // Clerk user ID
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Export types for convenience
export type Todo = typeof todos.$inferSelect;
export type NewTodo = typeof todos.$inferInsert;
