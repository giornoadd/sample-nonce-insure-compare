'use client';

import React from 'react';
import { FormSubmitResponse } from '@/lib/api';

interface SubmitResultProps {
  result: FormSubmitResponse | null;
  error: string | null;
  onDismiss: () => void;
}

export default function SubmitResult({
  result,
  error,
  onDismiss,
}: SubmitResultProps) {
  if (!result && !error) return null;

  if (error) {
    return (
      <div className="result-container">
        <div className="result-card error">
          <div className="result-header">
            <div className="result-icon error">❌</div>
            <h3 className="error">Submission Failed</h3>
          </div>
          <div className="result-details">
            <div className="result-detail-item" style={{ gridColumn: '1 / -1' }}>
              <div className="detail-label">Error</div>
              <div className="detail-value" style={{ color: 'var(--error)' }}>
                {error}
              </div>
            </div>
          </div>
          <button className="result-dismiss" onClick={onDismiss} type="button" id="dismiss-error">
            Dismiss & Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="result-container">
      <div className="result-card success">
        <div className="result-header">
          <div className="result-icon success">✅</div>
          <h3 className="success">{result.message}</h3>
        </div>
        <div className="result-details">
          <div className="result-detail-item">
            <div className="detail-label">Estimated Premium</div>
            <div className="detail-value premium">
              ฿{result.estimatedPremium.toLocaleString()}
            </div>
          </div>
          <div className="result-detail-item">
            <div className="detail-label">Currency</div>
            <div className="detail-value">{result.currency}</div>
          </div>
          <div className="result-detail-item">
            <div className="detail-label">Insurance Tier</div>
            <div className="detail-value">
              {result.submittedData.insuranceTier}
            </div>
          </div>
          <div className="result-detail-item">
            <div className="detail-label">Car Brand</div>
            <div className="detail-value">{result.submittedData.carBrand}</div>
          </div>
          <div className="result-detail-item">
            <div className="detail-label">Car Model</div>
            <div className="detail-value">{result.submittedData.carModel}</div>
          </div>
          <div className="result-detail-item">
            <div className="detail-label">Year</div>
            <div className="detail-value">{result.submittedData.carYear}</div>
          </div>
          <div className="result-detail-item">
            <div className="detail-label">Nonce Consumed</div>
            <div className="detail-value" style={{ color: 'var(--warning)' }}>
              ✓ Rotated
            </div>
          </div>
          <div className="result-detail-item">
            <div className="detail-label">Timestamp</div>
            <div className="detail-value" style={{ fontSize: '0.75rem' }}>
              {new Date(result.timestamp).toLocaleString()}
            </div>
          </div>
        </div>
        <button className="result-dismiss" onClick={onDismiss} type="button" id="dismiss-result">
          Submit Another
        </button>
      </div>
    </div>
  );
}
