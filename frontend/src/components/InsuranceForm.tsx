'use client';

import React, { useState } from 'react';
import InsuranceTierSelector from './InsuranceTierSelector';
import CarBrandSelector from './CarBrandSelector';
import NonceDebugPanel from './NonceDebugPanel';
import SubmitResult from './SubmitResult';
import { useNonce } from '@/hooks/useNonce';
import { FormSubmitResponse } from '@/lib/api';

// Car data for dropdowns
const carModels: Record<string, string[]> = {
  Toyota: ['Camry', 'Corolla Altis', 'Yaris', 'Vios', 'Hilux Revo', 'Fortuner', 'C-HR', 'RAV4', 'Corolla Cross'],
  Honda: ['Civic', 'City', 'Accord', 'CR-V', 'HR-V', 'Jazz', 'BR-V', 'WR-V'],
  Nissan: ['Almera', 'March', 'Note', 'Kicks', 'X-Trail', 'Navara', 'Terra'],
  Mazda: ['Mazda 2', 'Mazda 3', 'CX-3', 'CX-5', 'CX-30', 'CX-8', 'BT-50'],
  Mitsubishi: ['Mirage', 'Attrage', 'Xpander', 'Outlander', 'Pajero Sport', 'Triton'],
  Isuzu: ['D-Max', 'MU-X', 'D-Max V-Cross'],
  Suzuki: ['Swift', 'Ciaz', 'Ertiga', 'XL7', 'Jimny', 'Carry'],
  BMW: ['3 Series', '5 Series', 'X1', 'X3', 'X5', 'Z4', '1 Series'],
  'Mercedes-Benz': ['C-Class', 'E-Class', 'A-Class', 'GLA', 'GLC', 'GLE', 'S-Class'],
  Ford: ['Ranger', 'Everest', 'Territory', 'Focus', 'Mustang'],
  MG: ['MG3', 'MG5', 'ZS', 'HS', 'EP', 'MG4'],
  Hyundai: ['Creta', 'Stargazer', 'Ioniq 5', 'Tucson', 'Santa Fe', 'H-1'],
};

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 15 }, (_, i) => String(currentYear - i));

export default function InsuranceForm() {
  const nonce = useNonce();

  // Form state
  const [insuranceTier, setInsuranceTier] = useState('type-1');
  const [carBrand, setCarBrand] = useState('');
  const [carModel, setCarModel] = useState('');
  const [carYear, setCarYear] = useState('');
  const [carSubModel, setCarSubModel] = useState('');

  // Result state
  const [submitResult, setSubmitResult] = useState<FormSubmitResponse | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const availableModels = carBrand ? carModels[carBrand] || [] : [];
  const isFormValid = carBrand && carModel && carYear;

  const handleBrandChange = (brand: string) => {
    setCarBrand(brand);
    setCarModel('');
    setCarSubModel('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitResult(null);
    setSubmitError(null);

    const result = await nonce.submit({
      insuranceTier,
      carBrand,
      carModel,
      carYear,
      carSubModel: carSubModel || undefined,
    });

    if (result) {
      setSubmitResult(result);
    } else if (nonce.error) {
      setSubmitError(nonce.error);
    }
  };

  const handleDismiss = () => {
    setSubmitResult(null);
    setSubmitError(null);
  };

  return (
    <div className="main-layout">
      {/* Main form card */}
      <div>
        <form onSubmit={handleSubmit} id="insurance-form">
          <div className="glass-card animate-scale-in">
            {/* Insurance Tier */}
            <div className="section-header">
              <div className="section-icon">🛡️</div>
              <h2>เลือกชั้นประกันภัย</h2>
              <span className="section-badge">Step 1</span>
            </div>
            <InsuranceTierSelector
              value={insuranceTier}
              onChange={setInsuranceTier}
            />
          </div>

          <div className="glass-card animate-scale-in" style={{ marginTop: '20px' }}>
            {/* Car Brand */}
            <div className="section-header">
              <div className="section-icon">🚗</div>
              <h2>ระบุข้อมูลรถ</h2>
              <span className="section-badge">Step 2</span>
            </div>
            <CarBrandSelector value={carBrand} onChange={handleBrandChange} />
          </div>

          <div className="glass-card animate-scale-in" style={{ marginTop: '20px' }}>
            {/* Car Details */}
            <div className="section-header">
              <div className="section-icon">📋</div>
              <h2>รายละเอียดรถยนต์</h2>
              <span className="section-badge">Step 3</span>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="car-model">รุ่นรถ (Model)</label>
                <select
                  id="car-model"
                  className="form-select"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  disabled={!carBrand}
                >
                  <option value="">— Select model —</option>
                  {availableModels.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="car-year">ปีรถ (Year)</label>
                <select
                  id="car-year"
                  className="form-select"
                  value={carYear}
                  onChange={(e) => setCarYear(e.target.value)}
                >
                  <option value="">— Select year —</option>
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row single">
              <div className="form-group">
                <label htmlFor="car-submodel">รุ่นย่อย (Sub-model, optional)</label>
                <input
                  id="car-submodel"
                  type="text"
                  className="form-input"
                  placeholder="e.g. 1.8 Hybrid, 2.0 Turbo"
                  value={carSubModel}
                  onChange={(e) => setCarSubModel(e.target.value)}
                />
              </div>
            </div>

            {/* Hidden nonce field */}
            <input type="hidden" name="nonce" value={nonce.nonce || ''} />

            {/* Submit */}
            <button
              type="submit"
              className="submit-btn"
              disabled={!isFormValid || nonce.isLoading || !nonce.nonce}
              id="submit-car-detail"
              style={{ marginTop: '8px' }}
            >
              <span className="btn-content">
                {nonce.isLoading ? (
                  <>
                    <span className="spinner" />
                    Processing...
                  </>
                ) : (
                  <>🔒 คำนวณเบี้ยประกันเลย</>
                )}
              </span>
            </button>

            <div className="form-caution">
              หากระบุข้อมูลไม่ถูกต้อง ราคาและความคุ้มครองอาจเปลี่ยนแปลง
              <br />
              <span style={{ color: 'var(--accent)', fontSize: '0.7rem' }}>
                Protected by Session Nonce Verification
              </span>
            </div>
          </div>

          {/* Result */}
          <SubmitResult
            result={submitResult}
            error={submitError}
            onDismiss={handleDismiss}
          />
        </form>
      </div>

      {/* Debug panel sidebar */}
      <div>
        <div className="glass-card" style={{ position: 'sticky', top: '24px' }}>
          <div className="section-header" style={{ borderBottom: 'none', marginBottom: '0', paddingBottom: '0' }}>
            <div className="section-icon" style={{ background: 'linear-gradient(135deg, var(--accent-dark), var(--accent))' }}>🔐</div>
            <h2>Security</h2>
            <span className="section-badge" style={{ color: 'var(--accent)', borderColor: 'rgba(0, 212, 170, 0.2)' }}>
              Nonce
            </span>
          </div>
          <NonceDebugPanel
            sessionId={nonce.sessionId}
            nonce={nonce.nonce}
            expiresAt={nonce.expiresAt}
            countdown={nonce.countdown}
            ttlSeconds={nonce.ttlSeconds}
            isLoading={nonce.isLoading}
            error={nonce.error}
            logs={nonce.logs}
          />
          <button
            type="button"
            onClick={() => nonce.initialize()}
            style={{
              marginTop: '12px',
              width: '100%',
              padding: '10px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-glass)',
              background: 'var(--bg-glass)',
              color: 'var(--text-secondary)',
              fontFamily: "'Inter', sans-serif",
              fontSize: '0.8rem',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
            }}
            id="refresh-nonce"
          >
            🔄 Reset Session & Nonce
          </button>
        </div>
      </div>
    </div>
  );
}
