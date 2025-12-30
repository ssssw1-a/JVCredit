import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Settings
  app.get(api.settings.get.path, async (req, res) => {
    const settings = await storage.getSettings();
    res.json(settings);
  });

  app.post(api.settings.update.path, async (req, res) => {
    try {
      const input = api.settings.update.input.parse(req.body);
      const settings = await storage.updateSettings(input);
      res.json(settings);
    } catch (error) {
      res.status(400).json({ message: "Invalid settings data" });
    }
  });

  // Clients
  app.get(api.clients.list.path, async (req, res) => {
    const search = req.query.search as string | undefined;
    const clients = await storage.getClients(search);
    res.json(clients);
  });

  app.get(api.clients.get.path, async (req, res) => {
    const client = await storage.getClient(Number(req.params.id));
    if (!client) return res.status(404).json({ message: "Client not found" });
    res.json(client);
  });

  app.post(api.clients.create.path, async (req, res) => {
    try {
      // Extract initialProduct from the body if it exists, as it's not part of the base client schema
      const { initialProduct, ...clientData } = req.body;
      const input = api.clients.create.input.parse(req.body);
      
      const client = await storage.createClient(input, initialProduct);
      res.status(201).json(client);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.clients.update.path, async (req, res) => {
    try {
      const input = api.clients.update.input.parse(req.body);
      const client = await storage.updateClient(Number(req.params.id), input);
      res.json(client);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  app.delete(api.clients.delete.path, async (req, res) => {
    await storage.deleteClient(Number(req.params.id));
    res.status(204).send();
  });

  // Payments
  app.post(api.payments.create.path, async (req, res) => {
    try {
      const input = api.payments.create.input.parse(req.body);
      const payment = await storage.createPayment(input);
      res.status(201).json(payment);
    } catch (error) {
      res.status(400).json({ message: "Invalid payment data" });
    }
  });

  // Reminders
  app.get(api.reminders.list.path, async (req, res) => {
    const reminders = await storage.getReminders();
    res.json(reminders);
  });

  app.post(api.reminders.create.path, async (req, res) => {
    try {
      const input = api.reminders.create.input.parse(req.body);
      const reminder = await storage.createReminder(input);
      res.status(201).json(reminder);
    } catch (error) {
      res.status(400).json({ message: "Invalid reminder data" });
    }
  });

  app.delete(api.reminders.delete.path, async (req, res) => {
    await storage.deleteReminder(Number(req.params.id));
    res.status(204).send();
  });

  // Advanced
  app.post(api.clients.applyInterest.path, async (req, res) => {
    const settings = await storage.getSettings();
    const count = await storage.applyInterest(parseFloat(settings.interestRate));
    res.json({ message: "Interest applied", updatedCount: count });
  });

  app.get(api.export.get.path, async (req, res) => {
    const data = await storage.exportData();
    res.json(data);
  });

  return httpServer;
}
