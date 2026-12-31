import { Link } from 'react-router-dom';

export default function EbookDetailPage({ onNavigateHome }) {
  const pageTitle = 'The True Divinity – Volume I';

  return (
    <div className="ebooks-page">
      <section className="author-banner">
        <div className="author-banner-content">
          <h1>{pageTitle}</h1>
          <p className="breadcrumb">
            <button type="button" className="breadcrumb-link" onClick={onNavigateHome}>
              Home
            </button>{' '}
            &gt;{' '}
            <Link to="/ebooks" className="breadcrumb-link">
              Ebooks
            </Link>{' '}
            &gt; {pageTitle}
          </p>
        </div>
      </section>

      <section style={{ maxWidth: '100%', margin: '48px auto', padding: '0 32px' }}>
        <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#14194a', marginBottom: '12px' }}>
          Introduction
        </h2>
        <p style={{ fontSize: '15px', lineHeight: 1.8, color: '#1f2937', marginBottom: '28px' }}>
          Humans have coined the word, GOD. The cosmos did not say to call it a god. We can worship
          or call anybody or anything god. Some people worship different eternal human souls as
          gods, and others worship various forms of cosmic energy (i.e., atom particles) in nature
          such as planets’ radiation or earth’s five elements of energy such as air, fire, water,
          etc. as gods.
        </p>

        <button
          type="button"
          className="btn-read-more"
          onClick={() => alert('Downloading Volume I Preface...')}
        >
          ⬇ DOWNLOAD PREFACE
        </button>
      </section>
    </div>
  );
}
