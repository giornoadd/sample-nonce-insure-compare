import InsuranceForm from '@/components/InsuranceForm';

export default function Home() {
  return (
    <div className="app-container">
      <header className="page-header">
        <h1>เช็กเบี้ยประกันรถยนต์</h1>
        <p className="subtitle">
          Sample Form Submit with{' '}
          <span className="highlight">Session Nonce Verification</span>
          {' '}— Bot Protection Demo
        </p>
      </header>

      <main>
        <InsuranceForm />
      </main>
    </div>
  );
}
