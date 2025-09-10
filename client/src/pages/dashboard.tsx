import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { EditProfileModal } from '@/components/edit-profile-modal';
import { UserSettingsModal } from '@/components/user-settings-modal';
import { UserActivityModal } from '@/components/user-activity-modal';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: "Logged out",
        description: "You have been successfully logged out.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-muted/30">
      
      {/* Dashboard Navigation */}
      <nav className="bg-card border-b border-border px-4 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-shield-alt text-primary-foreground text-sm"></i>
            </div>
            <span className="text-xl font-semibold text-foreground">SecureAuth</span>
            <span className="text-muted-foreground">Dashboard</span>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <Button variant="ghost" size="sm" className="relative" data-testid="button-notifications">
              <i className="fas fa-bell text-lg"></i>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full"></span>
            </Button>
            
            {/* User Menu */}
            <div className="flex items-center space-x-3">
              {user.profilePicture ? (
                <img 
                  src={user.profilePicture} 
                  alt="Profile picture" 
                  className="w-8 h-8 rounded-full border-2 border-border"
                  data-testid="img-profile-picture"
                />
              ) : (
                <div className="w-8 h-8 rounded-full border-2 border-border bg-accent flex items-center justify-center">
                  <i className="fas fa-user text-accent-foreground text-sm"></i>
                </div>
              )}
              <span className="text-foreground font-medium" data-testid="text-user-name">
                {user.name}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-muted-foreground hover:text-destructive"
                data-testid="button-logout"
              >
                <i className="fas fa-sign-out-alt"></i>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Dashboard Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome back, <span data-testid="text-first-name">{user.firstName || user.name.split(' ')[0]}</span>! 👋
          </h1>
          <p className="text-muted-foreground">Here's what's happening with your account today.</p>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-foreground mb-4">Profile Information</h2>
              
              <div className="text-center mb-6">
                {user.profilePicture ? (
                  <img 
                    src={user.profilePicture} 
                    alt="Profile picture" 
                    className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-border"
                    data-testid="img-profile-large"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-border bg-accent flex items-center justify-center">
                    <i className="fas fa-user text-accent-foreground text-2xl"></i>
                  </div>
                )}
                <h3 className="text-xl font-semibold text-foreground" data-testid="text-display-name">
                  {user.name}
                </h3>
                <p className="text-muted-foreground" data-testid="text-email">
                  {user.email}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="text-muted-foreground">User ID</span>
                  <span className="text-foreground font-mono text-sm" data-testid="text-user-id">
                    {user.id.substring(0, 8)}...
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="text-muted-foreground">Account Type</span>
                  <span className="text-foreground">Facebook OAuth</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="text-muted-foreground">Last Login</span>
                  <span className="text-foreground" data-testid="text-last-login">
                    {user.lastLogin 
                      ? new Date(user.lastLogin).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                      : 'Just now'
                    }
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-muted-foreground">Member Since</span>
                  <span className="text-foreground" data-testid="text-member-since">
                    {user.createdAt 
                      ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                      : new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                    }
                  </span>
                </div>
              </div>

              <div className="space-y-2 mt-6">
                <EditProfileModal user={user}>
                  <Button className="w-full" variant="secondary" data-testid="button-edit-profile">
                    Edit Profile
                  </Button>
                </EditProfileModal>
                
                <UserSettingsModal>
                  <Button className="w-full" variant="outline" data-testid="button-settings">
                    Settings
                  </Button>
                </UserSettingsModal>
                
                <UserActivityModal>
                  <Button className="w-full" variant="outline" data-testid="button-activity">
                    Activity Log
                  </Button>
                </UserActivityModal>
              </div>
            </div>
          </div>

          {/* Right Column - Activity and Stats */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Activity Overview */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-foreground mb-4">Account Activity</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-accent rounded-lg">
                  <div className="text-2xl font-bold text-accent-foreground" data-testid="stat-sessions">
                    1
                  </div>
                  <div className="text-sm text-muted-foreground">Sessions Today</div>
                </div>
                <div className="text-center p-4 bg-accent rounded-lg">
                  <div className="text-2xl font-bold text-accent-foreground" data-testid="stat-logins">
                    {user.loginCount || 1}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Logins</div>
                </div>
                <div className="text-center p-4 bg-accent rounded-lg">
                  <div className="text-2xl font-bold text-accent-foreground" data-testid="stat-security">
                    100%
                  </div>
                  <div className="text-sm text-muted-foreground">Security Score</div>
                </div>
              </div>

              {/* Recent Activity */}
              <h3 className="font-semibold text-foreground mb-3">Recent Activity</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-muted rounded-lg">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <i className="fas fa-sign-in-alt text-primary-foreground text-xs"></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-foreground font-medium">Successful login</p>
                    <p className="text-sm text-muted-foreground">via Facebook OAuth - Just now</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-muted rounded-lg">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <i className="fas fa-shield-alt text-white text-xs"></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-foreground font-medium">Account created</p>
                    <p className="text-sm text-muted-foreground">Welcome to SecureAuth - Today</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Security Settings */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-foreground mb-4">Security & Privacy</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-accent rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                      <i className="fas fa-check text-white"></i>
                    </div>
                    <div>
                      <h3 className="font-semibold text-accent-foreground">Two-Factor Authentication</h3>
                      <p className="text-sm text-muted-foreground">Enabled via Facebook</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-green-500 text-white rounded-full text-xs font-medium">
                    Active
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 bg-accent rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                      <i className="fas fa-globe text-primary-foreground"></i>
                    </div>
                    <div>
                      <h3 className="font-semibold text-accent-foreground">Session Management</h3>
                      <p className="text-sm text-muted-foreground">Auto-logout after 24 hours</p>
                    </div>
                  </div>
                  <Button variant="link" size="sm" className="text-primary" data-testid="button-configure-session">
                    Configure
                  </Button>
                </div>

                <div className="flex items-center justify-between p-4 bg-accent rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                      <i className="fas fa-eye text-white"></i>
                    </div>
                    <div>
                      <h3 className="font-semibold text-accent-foreground">Privacy Settings</h3>
                      <p className="text-sm text-muted-foreground">Control what data is shared</p>
                    </div>
                  </div>
                  <Button variant="link" size="sm" className="text-primary" data-testid="button-manage-privacy">
                    Manage
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
