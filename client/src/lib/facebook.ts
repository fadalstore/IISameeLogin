declare global {
  interface Window {
    FB: any;
    fbAsyncInit: () => void;
  }
}

export const initFacebookSDK = () => {
  return new Promise<void>((resolve, reject) => {
    // Check if Facebook App ID is available
    const appId = import.meta.env.VITE_FACEBOOK_APP_ID;
    if (!appId) {
      reject(new Error('Facebook App ID is not configured. Please set VITE_FACEBOOK_APP_ID in your environment variables.'));
      return;
    }

    // Check if SDK is already initialized
    if (window.FB) {
      resolve();
      return;
    }

    // Set fbAsyncInit BEFORE loading the script to avoid race condition
    window.fbAsyncInit = () => {
      window.FB.init({
        appId: appId,
        cookie: true,
        xfbml: true,
        version: 'v18.0'
      });
      resolve();
    };

    // Load Facebook SDK only if not already loaded
    if (!document.getElementById('facebook-js-sdk')) {
      const script = document.createElement('script');
      script.id = 'facebook-js-sdk';
      script.src = 'https://connect.facebook.net/en_US/sdk.js';
      script.async = true;
      script.defer = true;
      script.onerror = () => reject(new Error('Failed to load Facebook SDK'));
      document.head.appendChild(script);
    } else if (window.FB) {
      // Script exists and FB is already loaded
      resolve();
    }
  });
};

export const loginWithFacebook = (): Promise<{ accessToken: string; userID: string }> => {
  return new Promise((resolve, reject) => {
    window.FB.login((response: any) => {
      if (response.authResponse) {
        resolve({
          accessToken: response.authResponse.accessToken,
          userID: response.authResponse.userID
        });
      } else {
        reject(new Error('Facebook login failed'));
      }
    }, { scope: 'public_profile,email' });
  });
};

export const logoutFromFacebook = (): Promise<void> => {
  return new Promise((resolve) => {
    window.FB.logout(() => {
      resolve();
    });
  });
};
