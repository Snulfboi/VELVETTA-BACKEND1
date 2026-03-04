import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";

const JWT_SECRET = process.env.SESSION_SECRET || "fallback_secret_velvetta_2026";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Seed the admin user if it doesn't exist
  async function seedAdmin() {
    const adminUser = await storage.getUserByUsername("Superadminvelvetta");
    if (!adminUser) {
      const passwordHash = await bcrypt.hash("Superadminvelvetta", 10);
      await storage.createUser({
        username: "Superadminvelvetta",
        passwordHash,
        role: "SUPERADMIN",
      });
      console.log("Seeded Superadminvelvetta user.");
    }
  }

  // Need to wait for DB to be ready, but this is async. 
  // We'll call it and swallow errors if tables aren't created yet.
  seedAdmin().catch(console.error);

  // Auth routes
  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByUsername(input.username);
      
      if (!user) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      const isMatch = await bcrypt.compare(input.password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
      
      res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Auth Middleware
  const requireAuth = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      return res.status(401).json({ message: "Unauthorized" });
    }
  };

  app.get(api.auth.me.path, requireAuth, (req: any, res) => {
    res.json(req.user);
  });

  // Transactions / Dashboard routes
  app.get(api.transactions.list.path, requireAuth, async (req, res) => {
    try {
      // req.query might have parameters
      const status = req.query.status as string | undefined;
      const paymentMethod = req.query.paymentMethod as string | undefined;
      const search = req.query.search as string | undefined;

      const transactions = await storage.getTransactions({ status, paymentMethod, search });
      res.json(transactions);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch(api.transactions.updateStatus.path, requireAuth, async (req, res) => {
    try {
      const id = req.params.id;
      const input = api.transactions.updateStatus.input.parse(req.body);
      
      const updated = await storage.updateTransactionStatus(id, input.status);
      if (!updated) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.transactions.delete.path, requireAuth, async (req, res) => {
    try {
      const id = req.params.id;
      const success = await storage.deleteTransaction(id);
      if (!success) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Orders / Public routes (Mocking payment gateway)
  app.post(api.orders.create.path, async (req, res) => {
    try {
      const input = api.orders.create.input.parse(req.body);
      const orderId = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      
      const transaction = await storage.createTransaction({
        orderId,
        paymentMethod: input.paymentMethod,
        amount: String(input.amount),
        status: "PENDING",
        productDetails: input.productDetails,
        servicesDetails: input.servicesDetails,
      });

      res.status(201).json(transaction);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.orders.status.path, async (req, res) => {
    try {
      const input = api.orders.status.input.parse(req.body);
      const transaction = await storage.getTransactionByOrderId(input.orderId);
      
      if (!transaction) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      res.json(transaction);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.orders.webhook.path, async (req, res) => {
    try {
      const input = api.orders.webhook.input.parse(req.body);
      
      // Basic signature verification logic could go here
      // if (input.signature !== "expected_signature") return res.status(401)...
      
      const transaction = await storage.getTransactionByOrderId(input.orderId);
      if (transaction) {
        await storage.updateTransactionStatus(transaction.id, input.status);
      }
      
      res.json({ success: true });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
