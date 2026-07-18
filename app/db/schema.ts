import { pgTable, serial, varchar, integer, text, timestamp, jsonb, boolean} from 'drizzle-orm/pg-core'


// DOCTORS TABLE
export const doctors = pgTable('doctors', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  nameAr: varchar('name_ar', { length: 255 }).notNull(),
  specialty: varchar('specialty', { length: 100 }).notNull(),
  specialtyAr: varchar('specialty_ar', { length: 100 }).notNull(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  password: varchar('password', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})



// REPORTS TABLE
export const reports = pgTable('reports', {
  id: serial('id').primaryKey(),
  doctorId: integer('doctor_id').notNull(),
  
  
  patientName: varchar('patient_name', { length: 255 }).notNull(),
  nationalId: varchar('national_id', { length: 20 }).notNull(),
  age: integer('age').notNull(),
  gender: varchar('gender', { length: 10 }).notNull(),
  
 
  chronicDiseases: jsonb('chronic_diseases').default([]),
  symptoms: text('symptoms').notNull(),
  
  
  aiAnalysis: text('ai_analysis'),
  aiAnalysisAr: text('ai_analysis_ar'),
  
  
  status: varchar('status', { length: 20 }).default('new'),
  
  createdAt: timestamp('created_at').defaultNow(),
})


// TypeScript Types
export type Doctor = typeof doctors.$inferSelect
export type NewDoctor = typeof doctors.$inferInsert

export type Report = typeof reports.$inferSelect
export type NewReport = typeof reports.$inferInsert