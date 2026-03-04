import { db } from "./db";
import { users, transactions, type User, type InsertUser, type Transaction, type InsertTransaction } from "@shared/schema";
import { eq, like, and } from "drizzle-orm";

export interface IStorage {
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransactionByOrderId(orderId: string): Promise<Transaction | undefined>;
  getTransactions(params?: { status?: string; paymentMethod?: string; search?: string }): Promise<Transaction[]>;
  updateTransactionStatus(id: string, status: "PENDING" | "PAID" | "FAILED"): Promise<Transaction | undefined>;
  deleteTransaction(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTx] = await db.insert(transactions).values({
      orderId: transaction.orderId,
      paymentMethod: transaction.paymentMethod,
      amount: transaction.amount,
      status: transaction.status,
      productDetails: transaction.productDetails,
      servicesDetails: transaction.servicesDetails,
    }).returning();
    return newTx;
  }

  async getTransactionByOrderId(orderId: string): Promise<Transaction | undefined> {
    const [tx] = await db.select().from(transactions).where(eq(transactions.orderId, orderId));
    return tx;
  }

  async getTransactions(params?: { status?: string; paymentMethod?: string; search?: string }): Promise<Transaction[]> {
    let query = db.select().from(transactions);
    const conditions = [];

    if (params?.status) {
      conditions.push(eq(transactions.status, params.status as any));
    }
    if (params?.paymentMethod) {
      conditions.push(eq(transactions.paymentMethod, params.paymentMethod as any));
    }
    if (params?.search) {
      conditions.push(like(transactions.orderId, `%${params.search}%`));
    }

    if (conditions.length > 0) {
      return await db.select().from(transactions).where(and(...conditions)).orderBy(transactions.createdAt);
    }
    
    return await db.select().from(transactions).orderBy(transactions.createdAt);
  }

  async updateTransactionStatus(id: string, status: "PENDING" | "PAID" | "FAILED"): Promise<Transaction | undefined> {
    const [updated] = await db.update(transactions)
      .set({ status, updatedAt: new Date() })
      .where(eq(transactions.id, id))
      .returning();
    return updated;
  }

  async deleteTransaction(id: string): Promise<boolean> {
    const [deleted] = await db.delete(transactions)
      .where(eq(transactions.id, id))
      .returning();
    return !!deleted;
  }
}

export const storage = new DatabaseStorage();
