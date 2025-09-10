import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { initFacebookSDK, loginWithFacebook } from '@/lib/facebook';
import { useToast } from '@/hooks/use-toast';

export function FacebookLoginButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [sdkLoaded, setSdkLoaded] = useState(false);
  const [sdkError, setSdkError] = useState<string | null>(null);
  const { login } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    initFacebookSDK().then(() => {
      setSdkLoaded(true);
    }).catch((error) => {
      console.error('Facebook SDK failed to load:', error);
      setSdkError(error.message);
      
      // Provide specific error messages based on the error type
      if (error.message.includes('not configured')) {
        toast({
          title: "Configuration Error",
          description: "Facebook login is not properly configured. Please contact support.",
          variant: "destructive",
        });
      } else if (error.message.includes('Failed to load')) {
        toast({
          title: "Network Error",
          description: "Unable to connect to Facebook. Please check your internet connection and try again.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to initialize Facebook login. Please refresh the page.",
          variant: "destructive",
        });
      }
    });
  }, [toast]);

  const handleFacebookLogin = async () => {
    if (sdkError) {
      toast({
        title: "Service Unavailable",
        description: "Facebook login is currently unavailable. Please use email login instead.",
        variant: "destructive",
      });
      return;
    }

    if (!sdkLoaded) {
      toast({
        title: "Loading",
        description: "Facebook login is still loading. Please wait...",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { accessToken } = await loginWithFacebook();
      await login(accessToken);
      
      toast({
        title: "Success",
        description: "Successfully logged in with Facebook!",
      });
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "Login Failed",
        description: "Failed to log in with Facebook. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Show disabled state if there's an SDK error
  const isDisabled = isLoading || !sdkLoaded || !!sdkError;
  const buttonVariant = sdkError ? "secondary" : undefined;

  return (
    <Button
      onClick={handleFacebookLogin}
      disabled={isDisabled}
      variant={buttonVariant}
      className={`w-full font-semibold py-4 px-6 rounded-lg transition-all duration-200 flex items-center justify-center space-x-3 shadow-md hover:shadow-lg ${
        sdkError 
          ? "bg-muted hover:bg-muted/80 text-muted-foreground cursor-not-allowed" 
          : "bg-[#1877F2] hover:bg-[#166FE5] text-white"
      }`}
      data-testid="button-facebook-login"
    >
      {isLoading ? (
        <>
          <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
          <span>Connecting...</span>
        </>
      ) : sdkError ? (
        <>
          <i className="fas fa-exclamation-triangle text-xl"></i>
          <span>Facebook Login Unavailable</span>
        </>
      ) : (
        <>
          <i className="fab fa-facebook-f text-xl"></i>
          <span>Continue with Facebook</span>
        </>
      )}
    </Button>
  );
}
