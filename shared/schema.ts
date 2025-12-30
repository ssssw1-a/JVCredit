import { pgTable, text, serial, integer, boolean, timestamp, numeric, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// === Settings ===
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull().default("Mi Empresa S.A.S"),
  location: text("location").notNull().default("Bogotá, Colombia"),
  phone: text("phone").notNull().default("300-000-0000"),
  email: text("email").notNull().default("contacto@empresa.com"),
  interestRate: numeric("interest_rate").notNull().default("5"),
  graceDays: integer("grace_days").notNull().default(5),
  currency: text("currency").notNull().default("COP"),
});

// === Clients ===
export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  email: text("email"),
  // These totals can be calculated, but storing them matches the snippet's logic for now. 
  // Ideally we'd sum payments and products.
  totalDebt: numeric("total_debt").notNull().default("0"), 
  totalPaid: numeric("total_paid").notNull().default("0"),
  startDate: text("start_date").notNull(), // ISO Date string YYYY-MM-DD
  lastPaymentDate: text("last_payment_date"),
  status: text("status").notNull().default("pendiente"), // pendiente, atrasado, al_dia
});

// === Products (Debts) ===
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull(),
  name: text("name").notNull(),
  price: numeric("price").notNull(),
  initialFee: numeric("initial_fee").default("0"),
  saldo: numeric("saldo").notNull(), // Remaining balance for this specific product
  date: text("date").notNull(),
});

// === Payments ===
export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull(),
  date: text("date").notNull(),
  amount: numeric("amount").notNull(),
  type: text("type").notNull().default("Abono"),
  method: text("method").notNull().default("Efectivo"),
  note: text("note"),
});

// === Reminders ===
export const reminders = pgTable("reminders", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull(),
  date: text("date").notNull(),
  type: text("type").notNull().default("Pago Mensual"),
  message: text("message"),
  isSent: boolean("is_sent").default(false),
});

// === RELATIONS ===
export const clientsRelations = relations(clients, ({ many }) => ({
  products: many(products),
  payments: many(payments),
  reminders: many(reminders),
}));

export const productsRelations = relations(products, ({ one }) => ({
  client: one(clients, {
    fields: [products.clientId],
    references: [clients.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  client: one(clients, {
    fields: [payments.clientId],
    references: [clients.id],
  }),
}));

export const remindersRelations = relations(reminders, ({ one }) => ({
  client: one(clients, {
    fields: [reminders.clientId],
    references: [clients.id],
  }),
}));

// === SCHEMAS ===
export const insertSettingsSchema = createInsertSchema(settings);
export const insertClientSchema = createInsertSchema(clients).omit({ id: true });
export const insertProductSchema = createInsertSchema(products).omit({ id: true });
export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true });
export const insertReminderSchema = createInsertSchema(reminders).omit({ id: true });

// === TYPES ===
export type Settings = typeof settings.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type Reminder = typeof reminders.$inferSelect;

export type ClientWithDetails = Client & {
  products: Product[];
  payments: Payment[];
  reminders: Reminder[];
};

export type InsertClient = z.infer<typeof insertClientSchema>;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type InsertReminder = z.infer<typeof insertReminderSchema>;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
