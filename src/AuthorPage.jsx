import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const EVENT_PHOTOS = ['/images/author-event.jpg', '/images/author-event-2.jpg'];

export default function AuthorPage({ onNavigateHome }) {
  const navigate = useNavigate();
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % EVENT_PHOTOS.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="author-page">
      <section className="author-banner">
        <div className="author-banner-content">
          <h1>Author</h1>
          <p className="breadcrumb">
            <button type="button" className="breadcrumb-link" onClick={onNavigateHome}>
              Home
            </button>{' '}
            &gt; Author
          </p>
        </div>
      </section>

      <style>{`@media (max-width: 768px) { .author-two-col { grid-template-columns: 1fr !important; } }`}</style>
      <section style={{ maxWidth: '100%', margin: '48px auto 72px', padding: '0 24px' }}>
        <div
          className="author-two-col"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(280px, 320px) 1fr',
            gap: '36px',
            alignItems: 'start',
          }}
        >
          <aside
            style={{
              background: '#ffffff',
              border: '1px solid #eef0f4',
              borderRadius: '8px',
              padding: '24px',
              textAlign: 'center',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.06)',
            }}
          >
            <div
              style={{
                width: '100%',
                borderRadius: '6px',
                overflow: 'hidden',
                marginBottom: '18px',
              }}
            >
              <img
                src="/images/author-portrait.jpg"
                alt="Srichakra Gnaneswar"
                style={{ width: '100%', display: 'block', objectFit: 'cover' }}
              />
            </div>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#1f2937', marginBottom: '10px' }}>
              SRICHAKRA GNANESWAR
            </h2>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#1f2937', marginBottom: '6px' }}>
              AUTHOR
            </p>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#1f2937', marginBottom: '6px' }}>
              EDUCATIONALIST
            </p>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#1f2937', marginBottom: '18px' }}>
              DIVINE MASTER
            </p>
            <button
              type="button"
              onClick={() => {
                navigate('/contact');
                window.scrollTo(0, 0);
              }}
              style={{
                backgroundColor: '#f46a1f',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '13px',
                padding: '11px 24px',
                borderRadius: '6px',
              }}
            >
              CONTACT NOW
            </button>
          </aside>

          <div
            style={{
              background: '#ffffff',
              border: '1px solid #eef0f4',
              borderRadius: '8px',
              padding: '32px',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.06)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              lineHeight: 1.8,
              fontSize: '15px',
              color: '#1f2937',
            }}
          >
            <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#14194a' }}>About Author</h2>
            <p>
              Author <strong>Srichakra Gnaneswar</strong> (Birth name: Senthil Kumar) aged 59 years
              (DOB: 1st November 1967) is an educationalist and graduated BE in electronics and
              telecommunication. He established a marine college at the age of 22 years in the name
              of International Maritime Academy and he is the Founder and Chairman of International
              Maritime Academy Trust, Chennai. International Maritime Academy is a leading marine
              college in India which imparts training for merchant navy crews, marine engineers,
              nautical cadet officers. He is also the founder of Srichakra Devalok Temple Trust, and
              the Trust has constructed Sri Vidhya Maha Ganapathy Temple at Pudhuchatiram, Chennai.
              He is also the founder of Srichakra Mahameru Seva Trust which is a charitable trust
              performing various social activities for the welfare of humanity. He is also the
              Director of Online Point Private Limited, and SQ Consultancy services Private Limited.
              Srichakra Gnaneswar’s family comprises of his wife and three Children. He has
              established business organizations in Dubai and is giving divine guidance and personal
              consultation for occult science related issues globally. Through his divine book, he
              is also giving guidance for establishing energized worship centres all around the
              world.
            </p>
            <div style={{ fontSize: '14.5px' }}>
              <div>Phone1: <strong>+91-9176080640</strong> (India)</div>
              <div>Phone2: <strong>+91-9841073757</strong> (India)</div>
              <div>Phone: <strong>+971505604250</strong> (International)</div>
            </div>

            <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#14194a', marginTop: '12px' }}>
              Achievements in the path to Divinity:
            </h2>
            <p>
              Srichakra Gnaneswar (Senthil Kumar J) had spent more than 25 years in the path of
              divinity by performing Agni Homam (fire rituals) while running many successful business
              firms and living a happy family life. Chakra means the rotation or movement of cosmic
              energy. Cosmic energy (atom) is everywhere in different forms. Srichakra (or Sri
              Yantra) is a divine yantra that can bless to obtain divine knowledge about cosmic
              energy that revolves around the human body and the entire cosmos. The worship of
              Srichakra will reveal the secrets of the divine hierarchy of eternal human souls
              (various gods) and their cosmic energy handling skills, and the worship of Siva Linga
              will reveal the secrets about different cosmic energy vibrations like earth’s five
              elements’ energy (Na Ma Si Va Ya). Brahma(n) means cosmic energy or cosmos and Vidya
              means skills. Cosmic energy handling skills are called Brahma Vidya. The knowledge
              about the characteristics and skills of cosmic energy is called Brahma Gnana (Gnana
              means wisdom).
            </p>
          </div>
        </div>

        <div
          style={{
            background: '#ffffff',
            border: '1px solid #eef0f4',
            borderRadius: '8px',
            padding: '32px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.06)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            lineHeight: 1.8,
            fontSize: '15px',
            color: '#1f2937',
            marginTop: '36px',
          }}
        >
          <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#14194a' }}>
            Specialized cosmic skills:
          </h2>
          <p>
            Srichakra Gnaneswar is well versed with various mantra vibrations and fire rituals and
            guides humanity to obtain divine connection with various skilled gods. By the blessings
            of various gods, Srichakra Gnaneswar was able to understand their cosmic powers, their
            divine retinue and divine hierarchy, secrets about getting a godly soul status for
            human souls under their favourite gods. He guides to train our brain memory through
            various practices that can help to energize our souls in the afterlife for eternity. He
            reveals the secrets of accommodating human souls with the godly souls in a
            temple/worship place. He is well versed with the various skills of cosmic energy and
            shares the wisdom of various occult sciences such as astrology, nameology, numerology,
            Vasthu, gemmology, etc. He reveals the disturbances caused by evil souls and tantric
            forces to the mankind to safeguard from Dhusta devatas and evil souls in life and
            afterlife.
          </p>

          <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#14194a', marginTop: '12px' }}>
            Divine research and Books:
          </h2>
          <p>
            Srichakra Gnaneswar has made detailed research about the cosmic energy (atoms) and
            eternal human souls (gods). He scientifically explains that after the death of humans,
            the formation of the human soul energy from the human body is an automatic process.
            Every cell in a body has stored energy, called the life energy of that cell, and they
            create a link among themselves. This invisible cosmic energy from all the cells of a
            human body comes out after death and forms the human soul’s energy in an invisible human
            shape similar to a dead person with the same height and other features.
          </p>
          <p>
            The human soul is like a newborn baby and its energy level will be fragile. People do
            rituals only for a few days. Without continuous food, a human soul cannot keep its
            invisible human-shaped energy form intact for a long time, and its energy particles
            will slowly disperse in the air which is called death of a human soul. Most human souls
            will fully disperse in the air by nature’s forces within 3 to 6 months. Some human
            souls could withstand intact soul with the help of some other eternal human souls’
            support and rituals’ energy. When a human soul can exist a strong soul without its energy
            dispersal, it is referred to as salvation, Mukti, Moksha, etc. But on the contra, many
            spiritual leaders describe the dispersal of soul energy as salvation / liberation, etc.
            This great wisdom will lead the human souls to attain salvation (eternal life) and to
            become a godly soul.
          </p>
          <p>
            Humans imagined that after death, their souls rest in peace or merge with the gods or
            will obtain a place in the heaven etc. In the past 3000 years, nobody explained the
            afterlife secrets of human souls, their afterlife struggles in earth, their gradual
            energy dispersal called the death of a human soul, etc. In the afterlife, firstly your
            soul needs to survive for its own existence and develop further skills to become an
            eternal human soul. Your soul needs to learn many cosmic energy handling skills for the
            afterlife survival. The Brahma vidya and Brahma Gnana required for a human soul to
            become an eternal human soul are given by Srichakra Gnaneswar in this True Divinity
            collection of books to the entire mankind. Srichakra Gnaneswar has explained
            scientifically the secrets of attaining an eternal human soul status (Salvation) for
            your soul through the help of various gods in your region, free-roaming cosmic energy
            particles, energizing rituals, various other human life practices, etc. in this The True
            Divinity collection.
          </p>
            <blockquote
              style={{
                backgroundColor: '#f8f9fa',
                padding: '24px 32px',
                borderRadius: '6px',
                fontStyle: 'italic',
                color: '#1f2937',
                marginTop: '12px',
              }}
            >
              <div style={{ fontSize: '36px', lineHeight: 1, color: '#d1d5db', fontStyle: 'normal', marginBottom: '6px' }}>
                “
              </div>
              <p>Humanity means a group of humans exist as a society.</p>
              <p>Divinity means a group of gods that exist as a retinue in worship places</p>
              <p style={{ color: '#f46a1f', fontWeight: 700, fontStyle: 'normal', marginTop: '8px' }}>
                – Srichakra Gnaneswar
              </p>
            </blockquote>

            <div style={{ marginTop: '12px', position: 'relative', maxWidth: '480px' }}>
              <img
                src={EVENT_PHOTOS[slideIdx]}
                alt="Srichakra Gnaneswar Event"
                style={{
                  width: '100%',
                  borderRadius: '8px',
                  display: 'block',
                  objectFit: 'cover',
                }}
              />
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setSlideIdx((prev) => (prev - 1 + EVENT_PHOTOS.length) % EVENT_PHOTOS.length)
                }
                style={{
                  position: 'absolute',
                  left: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  backgroundColor: 'rgba(0,0,0,0.65)',
                  color: '#ffffff',
                  width: '34px',
                  height: '44px',
                  fontSize: '18px',
                  fontWeight: 700,
                }}
              >
                &lt;
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setSlideIdx((prev) => (prev + 1) % EVENT_PHOTOS.length)}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  backgroundColor: 'rgba(0,0,0,0.65)',
                  color: '#ffffff',
                  width: '34px',
                  height: '44px',
                  fontSize: '18px',
                  fontWeight: 700,
                }}
              >
                &gt;
              </button>
            </div>
        </div>
      </section>
    </div>
  );
}
