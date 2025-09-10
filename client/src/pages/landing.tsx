import { FacebookLoginButton } from '@/components/facebook-login';
import { GoogleLoginButton } from '@/components/google-login';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation Header */}
      <nav className="bg-card border-b border-border px-4 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-shield-alt text-primary-foreground text-sm"></i>
            </div>
            <span className="text-xl font-semibold text-foreground">SecureAuth</span>
          </div>
          
          <div className="hidden md:flex items-center space-x-6">
            <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#security" className="text-muted-foreground hover:text-foreground transition-colors">Security</a>
            <a href="#support" className="text-muted-foreground hover:text-foreground transition-colors">Support</a>
            <Button variant="secondary" size="sm" data-testid="button-sign-in">
              Sign In
            </Button>
          </div>
          
          {/* Mobile menu button */}
          <Button variant="ghost" size="sm" className="md:hidden" data-testid="button-mobile-menu">
            <i className="fas fa-bars text-lg"></i>
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Content */}
          <div className="text-center lg:text-left">
            <h1 className="text-4xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
              Secure Access with{' '}
              <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                Social Login
              </span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
              Experience seamless authentication with multiple OAuth providers. Secure, fast, and user-friendly access to your personal dashboard.
            </p>
            
            {/* Feature highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
              <div className="flex items-center space-x-3 text-left">
                <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center">
                  <i className="fas fa-lock text-accent-foreground"></i>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Secure</h3>
                  <p className="text-sm text-muted-foreground">End-to-end encryption</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 text-left">
                <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center">
                  <i className="fas fa-bolt text-accent-foreground"></i>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Fast</h3>
                  <p className="text-sm text-muted-foreground">One-click login</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 text-left">
                <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center">
                  <i className="fas fa-users text-accent-foreground"></i>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Trusted</h3>
                  <p className="text-sm text-muted-foreground">OAuth 2.0 standard</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Content - Login Card */}
          <div className="flex justify-center lg:justify-end">
            <div className="bg-card border border-border rounded-xl shadow-lg p-8 w-full max-w-md">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-shield-alt text-primary-foreground text-2xl"></i>
                </div>
                <h2 className="text-2xl font-semibold text-foreground mb-2">Welcome Back</h2>
                <p className="text-muted-foreground">Continue with your social account</p>
              </div>

              {/* Social Login Buttons */}
              <div className="space-y-3">
                <FacebookLoginButton />
                <GoogleLoginButton />
              </div>

              {/* Divider */}
              <div className="relative mb-6 mt-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-card px-4 text-muted-foreground">Or continue with email</span>
                </div>
              </div>

              {/* Email Login Form */}
              <form className="space-y-4">
                <div>
                  <Label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                    Email
                  </Label>
                  <Input
                    type="email"
                    id="email"
                    placeholder="Enter your email"
                    data-testid="input-email"
                  />
                </div>
                <div>
                  <Label htmlFor="password" className="block text-sm font-medium text-foreground mb-2">
                    Password
                  </Label>
                  <Input
                    type="password"
                    id="password"
                    placeholder="Enter your password"
                    data-testid="input-password"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full"
                  data-testid="button-email-login"
                >
                  Sign In
                </Button>
              </form>

              {/* Footer */}
              <div className="mt-6 text-center text-sm text-muted-foreground">
                <p>
                  Don't have an account?{' '}
                  <a href="#" className="text-primary hover:underline" data-testid="link-sign-up">
                    Sign up
                  </a>
                </p>
                <p className="mt-2">
                  <a href="#" className="text-primary hover:underline" data-testid="link-forgot-password">
                    Forgot password?
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
