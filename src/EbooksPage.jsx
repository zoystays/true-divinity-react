import { useNavigate } from 'react-router-dom';

const EBOOK_LANGS = ['ENGLISH', 'தமிழ்', 'हिंदी', 'മലയാളം', 'తెలుగు', 'ಕನ್ನಡ', 'বাংলা'];

const EBOOK_VOLUMES = [
  {
    id: 1,
    title: 'The True Divinity - Volume I',
    volLabel: 'VOLUME I',
    desc: "Amazing secrets of Gods & Cosmic Energy, Humans' beliefs about cosmic energy as God, various status of human souls & godly souls — never told before scientifically.",
  },
  {
    id: 2,
    title: 'The True Divinity - Volume II',
    volLabel: 'VOLUME II',
    desc: "Amazing secrets of cosmic energy's reflection in worshipping various Gods, Ancestor souls, Planets, Gods' Idols, Temples, and Mantras — never told before scientifically.",
  },
  {
    id: 3,
    title: 'The True Divinity - Volume III',
    volLabel: 'VOLUME III',
    desc: "Amazing secrets of human soul formation, energy's impact in fire rituals, home prayer room, the difference between divinity and spirituality — never told before scientifically.",
  },
  {
    id: 4,
    title: 'The True Divinity - Volume IV',
    volLabel: 'VOLUME IV',
    desc: 'Impacts of death rituals on human soul formation, false beliefs vs true divinity, occult science in tantric, astrology, numerology, gemology & vasthu — never told before scientifically.',
  },
];

export default function EbooksPage({ onNavigateHome }) {
  const navigate = useNavigate();

  return (
    <main className="ebooks-page">
      <section className="author-banner">
        <div className="author-banner-content">
          <h1>eBooks</h1>
          <p className="breadcrumb">
            <button type="button" className="breadcrumb-link" onClick={onNavigateHome}>
              Home
            </button>
            <span> &gt; </span>
            <span>eBooks</span>
          </p>
        </div>
      </section>

      <section className="volumes-section">
        <h2 className="section-heading">
          The True Divinity
          <br />
          eBooks (Volumes I-IV)
        </h2>

        <div className="volumes-grid">
          {EBOOK_VOLUMES.map((vol) => (
            <div key={vol.id} className="volume-card">
              <div className={`book-cover cover-vol-${vol.id}`}>
                <div
                  className="book-cover-img"
                  role="img"
                  aria-label={vol.title}
                  style={{
                    backgroundImage: "url('/images/volumes-banner.jpg')",
                    backgroundSize: '425% 135%',
                    backgroundPosition:
                      vol.id === 1
                        ? '4% 50%'
                        : vol.id === 2
                          ? '34.5% 50%'
                          : vol.id === 3
                            ? '65.5% 50%'
                            : '96% 50%',
                    backgroundRepeat: 'no-repeat',
                  }}
                />
                <div className="book-cover-overlay" />
                <div className="cover-author">SRICHAKRA GNANESWAR</div>
                <div className="cover-center">
                  <div className="cover-title">THE TRUE DIVINITY</div>
                  <p className="cover-desc">{vol.desc}</p>
                </div>
                <div className="cover-vol-label">{vol.volLabel}</div>
              </div>

              <h3 className="volume-title">{vol.title}</h3>

              <div className="volume-langs">
                {EBOOK_LANGS.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    className="volume-lang-btn"
                    onClick={() => {
                      const slugMap = {
                        ENGLISH: 'english',
                        'தமிழ்': 'tamil',
                        'हिंदी': 'hindi',
                        'മലയാളം': 'malayalam',
                        'తెలుగు': 'telugu',
                        'ಕನ್ನಡ': 'kannada',
                        'বাংলা': 'bengali',
                      };
                      navigate(`/ebooks/volume-${vol.id}/${slugMap[lang] || 'english'}`);
                    }}
                  >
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
