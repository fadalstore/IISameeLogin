import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import session from "express-session";
import { z } from "zod";

declare module "express-session" {
  interface SessionData {
    userId?: string;
    user?: {
      id: string;
      name: string;
      email: string;
      profilePicture?: string;
      firstName?: string;
      lastName?: string;
    };
  }
}

// Request body validation schema
const FacebookAuthRequestSchema = z.object({
  accessToken: z.string().min(1, "Access token is required").trim(),
});

// Facebook Graph API response validation schema
const FacebookUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  picture: z.object({
    data: z.object({
      url: z.string().url()
    })
  }).optional()
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Session configuration
  app.use(session({
    secret: process.env.SESSION_SECRET || (() => {
      console.warn('WARNING: SESSION_SECRET not set in environment. Using fallback secret for development only.');
      if (process.env.NODE_ENV === 'production') {
        throw new Error('SESSION_SECRET must be set in production environment');
      }
      return 'dev-only-fallback-secret-' + Math.random().toString(36);
    })(),
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: 'strict', // CSRF protection
    },
  }));

  // Facebook OAuth callback
  app.post('/api/auth/facebook', async (req, res) => {
    try {
      // Validate request body
      const validationResult = FacebookAuthRequestSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: 'Invalid request format',
          details: validationResult.error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }

      const { accessToken } = validationResult.data;

      // Verify token with Facebook and get user data
      const response = await fetch(`https://graph.facebook.com/me?fields=id,name,email,first_name,last_name,picture&access_token=${accessToken}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Facebook API error:', response.status, errorText);
        return res.status(401).json({ 
          error: 'Invalid Facebook access token',
          details: 'The provided access token is invalid or expired'
        });
      }

      const facebookUser = await response.json();
      
      // Validate Facebook API response
      const userValidationResult = FacebookUserSchema.safeParse(facebookUser);
      if (!userValidationResult.success) {
        console.error('Facebook user data validation failed:', userValidationResult.error);
        return res.status(422).json({ 
          error: 'Invalid user data from Facebook',
          details: 'The user data received from Facebook is incomplete or invalid'
        });
      }

      const validatedUser = userValidationResult.data;

      // Check if user exists, if not create them
      let user = await storage.getUserByFacebookId(validatedUser.id);
      
      if (!user) {
        user = await storage.createUser({
          facebookId: validatedUser.id,
          email: validatedUser.email,
          name: validatedUser.name,
          firstName: validatedUser.first_name,
          lastName: validatedUser.last_name,
          profilePicture: validatedUser.picture?.data?.url,
          lastLogin: new Date(),
        });
      } else {
        // Update last login, profile picture, and increment login count
        user = await storage.updateUser(user.id, {
          lastLogin: new Date(),
          profilePicture: validatedUser.picture?.data?.url,
          loginCount: (user.loginCount || 0) + 1,
        });
      }

      if (!user) {
        return res.status(500).json({ error: 'Failed to create or update user' });
      }

      // Regenerate session ID to prevent session fixation attacks
      req.session.regenerate((err) => {
        if (err) {
          console.error('Session regeneration failed:', err);
          return res.status(500).json({ error: 'Authentication failed' });
        }

        // Store user session
        req.session.userId = user.id;
        req.session.user = {
          id: user.id,
          name: user.name,
          email: user.email,
          profilePicture: user.profilePicture || undefined,
          firstName: user.firstName || undefined,
          lastName: user.lastName || undefined,
        };

        res.json({ 
          success: true, 
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            profilePicture: user.profilePicture,
            firstName: user.firstName,
            lastName: user.lastName,
          }
        });
      });

    } catch (error) {
      console.error('Facebook auth error:', error);
      
      // Handle different types of errors with specific messages
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: 'Validation failed',
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }
      
      if (error instanceof Error && error.message.includes('fetch')) {
        return res.status(503).json({ 
          error: 'External service unavailable',
          details: 'Unable to connect to Facebook services. Please try again later.'
        });
      }
      
      // Generic server error
      res.status(500).json({ 
        error: 'Internal server error',
        details: 'An unexpected error occurred during authentication. Please try again.'
      });
    }
  });

  // Get current user
  app.get('/api/auth/me', async (req, res) => {
    if (req.session.userId) {
      try {
        // Fetch fresh user data from database to include all fields
        const user = await storage.getUser(req.session.userId);
        if (user) {
          res.json({ 
            user: {
              id: user.id,
              name: user.name,
              email: user.email,
              profilePicture: user.profilePicture,
              firstName: user.firstName,
              lastName: user.lastName,
              lastLogin: user.lastLogin,
              createdAt: user.createdAt,
              loginCount: user.loginCount,
            }
          });
        } else {
          res.status(401).json({ error: 'User not found' });
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
        res.status(500).json({ error: 'Internal server error' });
      }
    } else {
      res.status(401).json({ error: 'Not authenticated' });
    }
  });

  // Update user profile
  app.put('/api/user/profile', async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    try {
      const updateProfileSchema = z.object({
        name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
        firstName: z.string().max(50, 'First name is too long').optional(),
        lastName: z.string().max(50, 'Last name is too long').optional(),
        email: z.string().email('Invalid email address'),
      });

      const validation = updateProfileSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          error: 'Validation failed',
          details: validation.error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }

      const updatedUser = await storage.updateUser(req.session.userId, validation.data);
      if (!updatedUser) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ 
        success: true, 
        user: {
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          profilePicture: updatedUser.profilePicture,
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          lastLogin: updatedUser.lastLogin,
          createdAt: updatedUser.createdAt,
          loginCount: updatedUser.loginCount,
        }
      });
    } catch (error) {
      console.error('Profile update error:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  });

  // Get user preferences
  app.get('/api/user/preferences', async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    try {
      const preferences = await storage.getUserPreferences(req.session.userId);
      
      // If no preferences exist, create default ones
      if (!preferences) {
        const defaultPreferences = {
          theme: 'system' as const,
          language: 'en',
          emailNotifications: true,
          marketingEmails: false,
          profileVisibility: 'public' as const,
          twoFactorEnabled: false,
          sessionTimeout: 24,
          customSettings: {},
        };
        
        const newPreferences = await storage.createUserPreferences(req.session.userId, defaultPreferences);
        return res.json({ success: true, preferences: newPreferences });
      }

      res.json({ success: true, preferences });
    } catch (error) {
      console.error('Get preferences error:', error);
      res.status(500).json({ error: 'Failed to fetch preferences' });
    }
  });

  // Update user preferences
  app.put('/api/user/preferences', async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    try {
      const updatePreferencesSchema = z.object({
        theme: z.enum(['light', 'dark', 'system']).optional(),
        language: z.string().min(2).max(5).optional(),
        emailNotifications: z.boolean().optional(),
        marketingEmails: z.boolean().optional(),
        profileVisibility: z.enum(['public', 'private']).optional(),
        twoFactorEnabled: z.boolean().optional(),
        sessionTimeout: z.number().min(1).max(168).optional(), // 1 hour to 1 week
        customSettings: z.record(z.any()).optional(),
      });

      const validation = updatePreferencesSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          error: 'Validation failed',
          details: validation.error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }

      // Check if preferences exist, create if not
      let preferences = await storage.getUserPreferences(req.session.userId);
      if (!preferences) {
        const defaultPreferences = {
          theme: 'system' as const,
          language: 'en',
          emailNotifications: true,
          marketingEmails: false,
          profileVisibility: 'public' as const,
          twoFactorEnabled: false,
          sessionTimeout: 24,
          customSettings: {},
          ...validation.data,
        };
        preferences = await storage.createUserPreferences(req.session.userId, defaultPreferences);
      } else {
        preferences = await storage.updateUserPreferences(req.session.userId, validation.data);
      }

      if (!preferences) {
        return res.status(500).json({ error: 'Failed to update preferences' });
      }

      res.json({ success: true, preferences });
    } catch (error) {
      console.error('Update preferences error:', error);
      res.status(500).json({ error: 'Failed to update preferences' });
    }
  });

  // Logout
  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: 'Logout failed' });
      }
      res.clearCookie('connect.sid');
      res.json({ success: true });
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
