function DoctorPanel() {
  return (
    <main className="page page-wide doctor-page">
      <header className="page-heading">
        <div>
          <span className="eyebrow">CLINIC WORKSPACE</span>
          <h1>Doctor dashboard</h1>
          <p>A clear view of your clinic work, in one place.</p>
        </div>
      </header>

      <section className="surface doctor-placeholder">
        <span className="placeholder-icon" aria-hidden="true">+</span>
        <div>
          <span className="eyebrow">COMING SOON</span>
          <h2>Appointment status updates</h2>
          <p>
            This space will help you move visits through check-in,
            consultation, and completion.
          </p>
        </div>
      </section>
    </main>
  );
}

export default DoctorPanel;