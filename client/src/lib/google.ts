// Google OAuth integration for client-side authentication
// Follows similar pattern as Facebook OAuth implementation

// Google SDK types
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          prompt: () => void;
          renderButton: (element: HTMLElement, config: any) => void;
          revoke: (email: string, callback: () => void) => void;
        };
      };
    };
    onGoogleLibraryLoad?: () => void;
  }
}

export const initGoogleSDK = (): Promise<void> => {
  return new Promise<void>((resolve, reject) => {
    // Check if Google Client ID is available
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      reject(new Error('Google Client ID is not configured. Please set VITE_GOOGLE_CLIENT_ID in your environment variables.'));
      return;
    }

    // Check if SDK is already initialized
    if (window.google?.accounts?.id) {
      resolve();
      return;
    }

    // Set global callback BEFORE loading the script to avoid race condition
    window.onGoogleLibraryLoad = () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: () => {}, // Will be overridden per login attempt
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        resolve();
      } else {
        reject(new Error('Google SDK failed to initialize'));
      }
    };

    // Load Google Identity Services SDK only if not already loaded
    if (!document.getElementById('google-identity-sdk')) {
      const script = document.createElement('script');
      script.id = 'google-identity-sdk';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => window.onGoogleLibraryLoad?.();
      script.onerror = () => reject(new Error('Failed to load Google Identity SDK'));
      document.head.appendChild(script);
    } else if (window.google?.accounts?.id) {
      // Script exists and Google is already loaded
      resolve();
    }
  });
};

export const loginWithGoogle = (): Promise<{ credential: string }> => {
  return new Promise((resolve, reject) => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      reject(new Error('Google Client ID is not configured'));
      return;
    }

    if (!window.google?.accounts?.id) {
      reject(new Error('Google SDK not initialized'));
      return;
    }

    // Update callback for this login attempt
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response: any) => {
        if (response.credential) {
          resolve({
            credential: response.credential
          });
        } else {
          reject(new Error('Google login failed: No credential received'));
        }
      },
      auto_select: false,
      cancel_on_tap_outside: true,
    });

    // Trigger the login prompt
    try {
      window.google.accounts.id.prompt();
    } catch (error) {
      // If prompt fails, fallback to button approach
      const tempDiv = document.createElement('div');
      tempDiv.style.display = 'none';
      document.body.appendChild(tempDiv);
      
      try {
        window.google!.accounts.id.renderButton(tempDiv, {
          theme: 'outline',
          size: 'large',
          width: 250,
        });
        
        // Auto-click the button
        const button = tempDiv.querySelector('iframe');
        if (button) {
          button.click();
        }
      } catch (renderError) {
        reject(new Error('Failed to render Google login button'));
      }
      
      // Clean up
      setTimeout(() => {
        if (document.body.contains(tempDiv)) {
          document.body.removeChild(tempDiv);
        }
      }, 1000);
    }
  });
};

export const logoutFromGoogle = (): Promise<void> => {
  return new Promise((resolve) => {
    // Google Identity Services doesn't have a logout method like Facebook
    // The logout is handled server-side by clearing the session
    resolve();
  });
};