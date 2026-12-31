const AUDIOBOOK_LANGS = ['ENGLISH', 'தமிழ்', 'हिंदी', 'മലയാളം', 'తెలుగు', 'ಕನ್ನಡ', 'বাংলা'];

const AUDIOBOOK_VOLUMES = [
  { id: 1, title: 'The True Divinity - Volume I (Audio Book)', volLabel: 'VOLUME I' },
  { id: 2, title: 'The True Divinity - Volume II (Audio Book)', volLabel: 'VOLUME II' },
  { id: 3, title: 'The True Divinity - Volume III (Audio Book)', volLabel: 'VOLUME III' },
  { id: 4, title: 'The True Divinity - Volume IV (Audio Book)', volLabel: 'VOLUME IV' },
];

export default function AudiobooksPage({ onNavigateHome }) {
  return (
    <main className="ebooks-page">
      <section className="author-banner">
        <div className="author-banner-content">
          <h1>Audio Books</h1>
          <p className="breadcrumb">
            <button type="button" className="breadcrumb-link" onClick={onNavigateHome}>
              Home
            </button>
            <span> &gt; </span>
            <span>Audio Books</span>
          </p>
        </div>
      </section>

      <section className="volumes-section">
        <h2 className="section-heading">
          The True Divinity
          <br />
          Audio Books (Volumes I-IV)
        </h2>

        <div className="volumes-grid">
          {AUDIOBOOK_VOLUMES.map((vol) => (
            <div key={vol.id} className="volume-card">
              <div className={`book-cover cover-vol-${vol.id}`}>
                <div className="book-cover-overlay" />
                <div className="cover-author">SRICHAKRA GNANESWAR</div>
                <div className="cover-center">
                  <div className="cover-title">THE TRUE DIVINITY</div>
                </div>
                <div className="cover-vol-label">{vol.volLabel} • AUDIO</div>
              </div>
              <h3 className="volume-title">{vol.title}</h3>
              <div className="volume-langs">
                {AUDIOBOOK_LANGS.map((lang) => (
                  <button key={lang} type="button" className="volume-lang-btn">
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
