export default function LegalPage({ title, breadcrumb, sections, onNavigateHome }) {
  return (
    <main style={{ backgroundColor: '#f8fafc', paddingBottom: '72px' }}>
      <section className="author-banner">
        <div className="author-banner-content">
          <h1>{title}</h1>
          <p className="breadcrumb">
            <button type="button" className="breadcrumb-link" onClick={onNavigateHome}>
              Home
            </button>
            <span> &gt; </span>
            <span>{breadcrumb}</span>
          </p>
        </div>
      </section>

      <section style={{ maxWidth: '900px', margin: '48px auto 0', padding: '0 24px' }}>
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            padding: '36px 40px',
            boxShadow: '0 6px 24px rgba(15, 23, 42, 0.06)',
            border: '1px solid #e2e8f0',
          }}
        >
          {sections.map((section) => (
            <div key={section.heading} style={{ marginBottom: '26px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#14194a', marginBottom: '8px' }}>
                {section.heading}
              </h2>
              <p style={{ fontSize: '15px', lineHeight: 1.75, color: '#334155' }}>{section.body}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
