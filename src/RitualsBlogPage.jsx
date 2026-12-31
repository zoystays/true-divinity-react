import { Link } from 'react-router-dom';

export default function RitualsBlogPage({ onNavigateHome }) {
  return (
    <div className="blogs-page">
      <section className="author-banner">
        <div className="author-banner-content">
          <h1>Interesting facts about various rituals to strengthen the gods</h1>
          <p className="breadcrumb">
            <button type="button" className="breadcrumb-link" onClick={onNavigateHome}>
              Home
            </button>{' '}
            &gt;{' '}
            <Link to="/blogs" className="breadcrumb-link">
              Blog
            </Link>{' '}
            &gt; Interesting facts about various rituals to strengthen the gods
          </p>
        </div>
      </section>

      <section style={{ maxWidth: '100%', margin: '48px auto', padding: '0 24px' }}>
        <h2 className="blog-detail-heading">Rituals</h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
            gap: '28px',
            alignItems: 'start',
            marginBottom: '24px',
          }}
        >
          <img
            src="/images/rituals-1.jpg"
            alt="Agni Homa Ritual"
            style={{ width: '100%', borderRadius: '8px', objectFit: 'cover', display: 'block' }}
          />
          <p style={{ lineHeight: 1.85, fontSize: '15.5px' }}>
            Rituals can make a human soul as an eternal human soul. Agni means fire. Puja means
            rituals. Agni puja means fire ritual. From ancient times, gods and goddesses have been
            worshipped by rishis through Agni Homa (fire rituals).
          </p>
        </div>
        <img
          src="/images/rituals-2.jpg"
          alt="Fire Rituals"
          style={{
            width: '100%',
            maxWidth: '560px',
            borderRadius: '8px',
            objectFit: 'cover',
            display: 'block',
            marginBottom: '16px',
          }}
        />
        <p>
          <Link to="/ebooks" style={{ color: '#f46a1f', fontWeight: 700 }}>
            Read more ….. The True Divinity Volume III
          </Link>
        </p>
      </section>
    </div>
  );
}
