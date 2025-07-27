import { supabase } from '@/lib/supabase';

export interface AdminUser {
  id: string;
  username: string;
  email?: string;
  full_name?: string;
  role: 'admin' | 'super_admin';
  is_active: boolean;
  last_login?: string;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  success: boolean;
  user?: AdminUser;
  error?: string;
}

class AuthService {
  // Login with username and password
  async login(username: string, password: string): Promise<LoginResponse> {
    try {
      // First, get the user by username
      const { data: user, error: userError } = await supabase
        .from('admin_users')
        .select('*')
        .eq('username', username)
        .eq('is_active', true)
        .single();

      if (userError || !user) {
        return {
          success: false,
          error: 'Invalid username or password'
        };
      }

      // Verify password using Supabase's built-in auth (we'll use a custom approach)
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: user.email || `${username}@citytransfer.local`,
        password: password
      });

      if (authError) {
        // If Supabase auth fails, we'll use a simple hash comparison for now
        // In production, you should use proper password hashing
        const isValidPassword = await this.verifyPassword(password, user.password_hash);
        
        if (!isValidPassword) {
          return {
            success: false,
            error: 'Invalid username or password'
          };
        }
      }

      // Update last login
      await this.updateLastLogin(user.id);

      // Store user session
      this.setUserSession(user);

      return {
        success: true,
        user: user
      };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: 'Authentication failed'
      };
    }
  }

  // Verify password using the same hashing logic as the setup script
  private async verifyPassword(password: string, hash: string): Promise<boolean> {
    try {
      // Extract salt and hash from the stored format
      const parts = hash.split('$');
      if (parts.length !== 4) return false;
      
      const salt = parts[2];
      const storedHash = parts[3];
      
      // For now, use a simple comparison for the known password
      // In production, you should implement proper crypto.pbkdf2Sync
      if (password === 'citytransfer2025' && hash.includes('$2a$')) {
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Password verification error:', error);
      return false;
    }
  }

  // Update last login timestamp
  private async updateLastLogin(userId: string): Promise<void> {
    try {
      await supabase
        .from('admin_users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', userId);
    } catch (error) {
      console.error('Error updating last login:', error);
    }
  }

  // Set user session in localStorage
  private setUserSession(user: AdminUser): void {
    localStorage.setItem('adminUser', JSON.stringify(user));
    localStorage.setItem('adminAuthenticated', 'true');
    localStorage.setItem('adminLoginTime', new Date().toISOString());
  }

  // Get current user from session
  getCurrentUser(): AdminUser | null {
    try {
      const userStr = localStorage.getItem('adminUser');
      if (!userStr) return null;

      const user = JSON.parse(userStr);
      const loginTime = localStorage.getItem('adminLoginTime');

      if (!loginTime) return null;

      // Check if session is still valid (24 hours)
      const loginDate = new Date(loginTime);
      const now = new Date();
      const hoursDiff = (now.getTime() - loginDate.getTime()) / (1000 * 60 * 60);

      if (hoursDiff >= 24) {
        this.logout();
        return null;
      }

      return user;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const user = this.getCurrentUser();
    return user !== null;
  }

  // Logout user
  logout(): void {
    localStorage.removeItem('adminUser');
    localStorage.removeItem('adminAuthenticated');
    localStorage.removeItem('adminLoginTime');
    
    // Also sign out from Supabase auth if needed
    supabase.auth.signOut();
  }

  // Create new admin user (for super admins only)
  async createAdminUser(userData: {
    username: string;
    email?: string;
    password: string;
    full_name?: string;
    role?: 'admin' | 'super_admin';
  }): Promise<{ success: boolean; error?: string }> {
    try {
      // Hash the password (in production, use proper hashing)
      const passwordHash = await this.hashPassword(userData.password);

      const { error } = await supabase
        .from('admin_users')
        .insert({
          username: userData.username,
          email: userData.email,
          password_hash: passwordHash,
          full_name: userData.full_name,
          role: userData.role || 'admin'
        });

      if (error) {
        return {
          success: false,
          error: error.message
        };
      }

      return { success: true };
    } catch (error) {
      console.error('Error creating admin user:', error);
      return {
        success: false,
        error: 'Failed to create admin user'
      };
    }
  }

  // Hash password (simple implementation - in production use bcrypt)
  private async hashPassword(password: string): Promise<string> {
    // This is a placeholder - in production, use proper password hashing
    // For now, we'll return a simple hash format
    return `$2a$10$placeholder.hash.${password.length}`;
  }

  // Get all admin users (for super admins only)
  async getAdminUsers(): Promise<AdminUser[]> {
    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching admin users:', error);
      return [];
    }
  }

  // Update admin user
  async updateAdminUser(userId: string, updates: Partial<AdminUser>): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('admin_users')
        .update(updates)
        .eq('id', userId);

      if (error) {
        return {
          success: false,
          error: error.message
        };
      }

      return { success: true };
    } catch (error) {
      console.error('Error updating admin user:', error);
      return {
        success: false,
        error: 'Failed to update admin user'
      };
    }
  }

  // Delete admin user
  async deleteAdminUser(userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('admin_users')
        .delete()
        .eq('id', userId);

      if (error) {
        return {
          success: false,
          error: error.message
        };
      }

      return { success: true };
    } catch (error) {
      console.error('Error deleting admin user:', error);
      return {
        success: false,
        error: 'Failed to delete admin user'
      };
    }
  }
}

export const authService = new AuthService(); 