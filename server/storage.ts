import { 
  users, 
  userPreferences, 
  userActivityLogs, 
  userSessions,
  type User, 
  type InsertUser, 
  type UserPreferences, 
  type InsertUserPreferences,
  type ActivityLog,
  type InsertActivityLog,
  type UserSession,
  type InsertSession
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByFacebookId(facebookId: string): Promise<User | undefined>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  getUserByGitHubId(githubId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  getUserPreferences(userId: string): Promise<UserPreferences | undefined>;
  createUserPreferences(userId: string, preferences: InsertUserPreferences): Promise<UserPreferences>;
  updateUserPreferences(userId: string, updates: Partial<InsertUserPreferences>): Promise<UserPreferences | undefined>;
  
  // Activity logging methods
  createActivityLog(activityLog: InsertActivityLog): Promise<ActivityLog>;
  getUserActivityLogs(userId: string, limit?: number): Promise<ActivityLog[]>;
  
  // Session management methods
  createSession(session: InsertSession): Promise<UserSession>;
  getActiveSession(sessionId: string): Promise<UserSession | undefined>;
  getUserSessions(userId: string, limit?: number): Promise<UserSession[]>;
  updateSessionActivity(sessionId: string): Promise<UserSession | undefined>;
  endSession(sessionId: string): Promise<UserSession | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByFacebookId(facebookId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.facebookId, facebookId));
    return user || undefined;
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.googleId, googleId));
    return user || undefined;
  }

  async getUserByGitHubId(githubId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.githubId, githubId));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        updatedAt: new Date(),
      })
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getUserPreferences(userId: string): Promise<UserPreferences | undefined> {
    const [preferences] = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId));
    return preferences || undefined;
  }

  async createUserPreferences(userId: string, insertPreferences: InsertUserPreferences): Promise<UserPreferences> {
    const [preferences] = await db
      .insert(userPreferences)
      .values({
        userId,
        ...insertPreferences,
        updatedAt: new Date(),
      })
      .returning();
    return preferences;
  }

  async updateUserPreferences(userId: string, updates: Partial<InsertUserPreferences>): Promise<UserPreferences | undefined> {
    const [preferences] = await db
      .update(userPreferences)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(userPreferences.userId, userId))
      .returning();
    return preferences || undefined;
  }

  // Activity logging methods
  async createActivityLog(insertActivityLog: InsertActivityLog): Promise<ActivityLog> {
    const [activityLog] = await db
      .insert(userActivityLogs)
      .values(insertActivityLog)
      .returning();
    return activityLog;
  }

  async getUserActivityLogs(userId: string, limit: number = 50): Promise<ActivityLog[]> {
    const logs = await db
      .select()
      .from(userActivityLogs)
      .where(eq(userActivityLogs.userId, userId))
      .orderBy(desc(userActivityLogs.createdAt))
      .limit(limit);
    return logs;
  }

  // Session management methods
  async createSession(insertSession: InsertSession): Promise<UserSession> {
    const [session] = await db
      .insert(userSessions)
      .values({
        ...insertSession,
        lastActivity: new Date(),
      })
      .returning();
    return session;
  }

  async getActiveSession(sessionId: string): Promise<UserSession | undefined> {
    const [session] = await db
      .select()
      .from(userSessions)
      .where(and(
        eq(userSessions.sessionId, sessionId),
        eq(userSessions.isActive, true)
      ));
    return session || undefined;
  }

  async getUserSessions(userId: string, limit: number = 20): Promise<UserSession[]> {
    const sessions = await db
      .select()
      .from(userSessions)
      .where(eq(userSessions.userId, userId))
      .orderBy(desc(userSessions.lastActivity))
      .limit(limit);
    return sessions;
  }

  async updateSessionActivity(sessionId: string): Promise<UserSession | undefined> {
    const [session] = await db
      .update(userSessions)
      .set({
        lastActivity: new Date(),
      })
      .where(eq(userSessions.sessionId, sessionId))
      .returning();
    return session || undefined;
  }

  async endSession(sessionId: string): Promise<UserSession | undefined> {
    const [session] = await db
      .update(userSessions)
      .set({
        isActive: false,
        endedAt: new Date(),
      })
      .where(eq(userSessions.sessionId, sessionId))
      .returning();
    return session || undefined;
  }
}

export const storage = new DatabaseStorage();
