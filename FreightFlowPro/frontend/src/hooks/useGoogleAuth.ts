import { useEffect, useState } from 'react';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: GoogleInitConfig) => void;
          renderButton: (parent: HTMLElement, options: GoogleButtonConfig) => void;
          prompt: () => void;
        };
      };
    };
  }
}

interface GoogleInitConfig {
  client_id: string;
  callback: (response: GoogleCredentialResponse) => void;
  auto_select?: boolean;
  cancel_on_tap_outside?: boolean;
}

interface GoogleButtonConfig {
  theme?: 'outline' | 'filled_blue' | 'filled_black';
  size?: 'large' | 'medium' | 'small';
  type?: 'standard' | 'icon';
  text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
  shape?: 'rectangular' | 'pill' | 'circle' | 'square';
  logo_alignment?: 'left' | 'center';
  width?: number;
}

interface GoogleCredentialResponse {
  credential: string;
  select_by: string;
}

const XANO_API_URL = import.meta.env.VITE_XANO_API_URL || 'https://app.apeglobal.io/api:QC35j52Y';

export function useGoogleAuth() {
  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) {
      setError('Google Client ID not configured');
      return;
    }

    const checkGoogleLoaded = setInterval(() => {
      if (window.google?.accounts?.id) {
        clearInterval(checkGoogleLoaded);
        setIsGoogleLoaded(true);
        setError(null);
      }
    }, 100);

    const timeout = setTimeout(() => {
      clearInterval(checkGoogleLoaded);
      if (!window.google?.accounts?.id) {
        setError('Failed to load Google Sign-In');
      }
    }, 10000);

    return () => {
      clearInterval(checkGoogleLoaded);
      clearTimeout(timeout);
    };
  }, [clientId]);

  const authenticateWithGoogle = async (credential: string) => {
    try {
      const response = await fetch(XANO_API_URL + '/auth/google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id_token: credential,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Authentication failed' }));
        throw new Error(errorData.message || 'Failed to authenticate with Google');
      }

      const data = await response.json();
      return data;
    } catch (err) {
      console.error('Google authentication error:', err);
      throw err;
    }
  };

  return {
    isGoogleLoaded,
    error,
    clientId,
    authenticateWithGoogle,
  };
}
