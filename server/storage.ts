import { db } from "./db";
import {
  settings, clients, products, payments, reminders,
  type Settings, type InsertSettings,
  type Client, type InsertClient,
  type Payment, type InsertPayment,
  type Reminder, type InsertReminder,
  type Product,
  type ClientWithDetails
} from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Settings
  getSettings(): Promise<Settings>;
  updateSettings(settings: InsertSettings): Promise<Settings>;

  // Clients
  getClients(search?: string): Promise<ClientWithDetails[]>;
  getClient(id: number): Promise<ClientWithDetails | undefined>;
  createClient(client: InsertClient, initialProduct?: { name: string, price: string, saldo: string }): Promise<Client>;
  updateClient(id: number, updates: Partial<InsertClient>): Promise<Client>;
  deleteClient(id: number): Promise<void>;
  
  // Payments
  createPayment(payment: InsertPayment): Promise<Payment>;
  
  // Reminders
  getReminders(): Promise<Reminder[]>;
  createReminder(reminder: InsertReminder): Promise<Reminder>;
  deleteReminder(id: number): Promise<void>;

  // Advanced
  applyInterest(rate: number): Promise<number>;
  exportData(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  async getSettings(): Promise<Settings> {
    const [existing] = await db.select().from(settings).limit(1);
    if (!existing) {
      const [created] = await db.insert(settings).values({}).returning();
      return created;
    }
    return existing;
  }

  async updateSettings(update: InsertSettings): Promise<Settings> {
    const [existing] = await db.select().from(settings).limit(1);
    if (existing) {
      const [updated] = await db.update(settings)
        .set(update)
        .where(eq(settings.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(settings).values(update).returning();
      return created;
    }
  }

  async getClients(search?: string): Promise<ClientWithDetails[]> {
    const allClients = await db.select().from(clients).orderBy(desc(clients.id));
    
    // Fetch relations manually for now to ensure type safety in this pattern
    const result: ClientWithDetails[] = [];
    
    for (const client of allClients) {
      if (search) {
        const searchLower = search.toLowerCase();
        if (!client.name.toLowerCase().includes(searchLower) && 
            !client.phone.includes(search)) {
          continue;
        }
      }

      const clientProducts = await db.select().from(products).where(eq(products.clientId, client.id));
      const clientPayments = await db.select().from(payments).where(eq(payments.clientId, client.id));
      const clientReminders = await db.select().from(reminders).where(eq(reminders.clientId, client.id));
      
      result.push({
        ...client,
        products: clientProducts,
        payments: clientPayments,
        reminders: clientReminders,
      });
    }
    
    return result;
  }

  async getClient(id: number): Promise<ClientWithDetails | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    if (!client) return undefined;

    const clientProducts = await db.select().from(products).where(eq(products.clientId, id));
    const clientPayments = await db.select().from(payments).where(eq(payments.clientId, id));
    const clientReminders = await db.select().from(reminders).where(eq(reminders.clientId, id));

    return {
      ...client,
      products: clientProducts,
      payments: clientPayments,
      reminders: clientReminders,
    };
  }

  async createClient(insertClient: InsertClient, initialProduct?: { name: string, price: string, saldo: string }): Promise<Client> {
    const [client] = await db.insert(clients).values(insertClient).returning();
    
    if (initialProduct) {
      await db.insert(products).values({
        clientId: client.id,
        name: initialProduct.name,
        price: initialProduct.price,
        saldo: initialProduct.saldo,
        initialFee: "0",
        date: new Date().toISOString().split('T')[0]
      });
    }

    return client;
  }

  async updateClient(id: number, updates: Partial<InsertClient>): Promise<Client> {
    const [updated] = await db.update(clients)
      .set(updates)
      .where(eq(clients.id, id))
      .returning();
    return updated;
  }

  async deleteClient(id: number): Promise<void> {
    await db.delete(products).where(eq(products.clientId, id));
    await db.delete(payments).where(eq(payments.clientId, id));
    await db.delete(reminders).where(eq(reminders.clientId, id));
    await db.delete(clients).where(eq(clients.id, id));
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db.insert(payments).values(payment).returning();
    
    // Update client totals
    const client = await this.getClient(payment.clientId);
    if (client) {
      const newTotalPaid = (parseFloat(client.totalPaid) + parseFloat(payment.amount)).toString();
      const currentDebt = parseFloat(client.totalDebt);
      const remainingDebt = currentDebt - parseFloat(newTotalPaid);
      
      const newStatus = remainingDebt <= 0 ? 'al_dia' : 'pendiente';
      
      await this.updateClient(client.id, {
        totalPaid: newTotalPaid,
        lastPaymentDate: payment.date,
        status: newStatus
      });
    }

    return newPayment;
  }

  async getReminders(): Promise<Reminder[]> {
    return await db.select().from(reminders).orderBy(desc(reminders.date));
  }

  async createReminder(reminder: InsertReminder): Promise<Reminder> {
    const [newReminder] = await db.insert(reminders).values(reminder).returning();
    return newReminder;
  }

  async deleteReminder(id: number): Promise<void> {
    await db.delete(reminders).where(eq(reminders.id, id));
  }

  async applyInterest(rate: number): Promise<number> {
    const allClients = await db.select().from(clients);
    let count = 0;

    for (const client of allClients) {
      const debt = parseFloat(client.totalDebt);
      const paid = parseFloat(client.totalPaid);
      const saldo = debt - paid;

      if (saldo > 0 && client.status !== 'al_dia') {
        const interest = saldo * (rate / 100);
        const newDebt = (debt + interest).toString();
        
        // Add interest product
        await db.insert(products).values({
          clientId: client.id,
          name: `Interés Mensual (${rate}%) - ${new Date().toLocaleDateString()}`,
          price: interest.toString(),
          saldo: interest.toString(),
          date: new Date().toISOString().split('T')[0]
        });

        // Update client
        await db.update(clients)
          .set({ totalDebt: newDebt })
          .where(eq(clients.id, client.id));
        
        count++;
      }
    }
    return count;
  }

  async exportData(): Promise<any> {
    const settingsData = await this.getSettings();
    const clientsData = await this.getClients();
    return {
      settings: settingsData,
      clients: clientsData,
      exportDate: new Date().toISOString()
    };
  }
}

export const storage = new DatabaseStorage();
