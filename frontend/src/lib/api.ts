const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface SessionInitResponse {
  success: boolean;
  data: {
    sessionId: string;
    nonce: string;
    expiresAt: string;
    ttlSeconds: number;
  };
}

export interface FormSubmitResponse {
  success: boolean;
  message: string;
  submittedData: Record<string, string>;
  estimatedPremium: number;
  currency: string;
  timestamp: string;
  nonce: {
    consumed: boolean;
    newNonce: string;
    newExpiresAt: string;
  };
}

export interface ApiError {
  success: boolean;
  error: string;
  code: string;
  nonce?: {
    consumed: boolean;
    newNonce: string;
    newExpiresAt: string;
  };
}

/**
 * Initialize or resume a session and get a nonce
 */
export async function initSession(): Promise<SessionInitResponse> {
  const res = await fetch(`${API_BASE}/api/session/init`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    throw new Error(`Session init failed: ${res.status}`);
  }

  return res.json();
}

/**
 * Submit the insurance form with nonce verification.
 * The session ID is sent automatically via HTTP cookie.
 */
export async function submitForm(data: {
  nonce: string;
  insuranceTier: string;
  carBrand: string;
  carModel: string;
  carYear: string;
  carSubModel?: string;
}): Promise<FormSubmitResponse> {
  const res = await fetch(`${API_BASE}/api/form/submit`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    let error: ApiError;
    try {
      error = await res.json();
    } catch {
      throw new Error(`Form submit failed: ${res.status}`);
    }
    
    // Throw an error object containing the rotated nonce if returned on failure
    const errObj = new Error(error.error || 'Form submit failed') as any;
    if (error.nonce) {
      errObj.nonce = error.nonce;
    }
    throw errObj;
  }

  return res.json();
}
