import { useState, useEffect, useRef } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import AuthorPage from './AuthorPage.jsx';
import EbooksPage from './EbooksPage.jsx';
import EbookDetailPage from './EbookDetailPage.jsx';
import BlogsPage from './BlogsPage.jsx';
import BlogDetailPage from './BlogDetailPage.jsx';
import RitualsBlogPage from './RitualsBlogPage.jsx';
import ContactPage from './ContactPage.jsx';
import RegisterPage from './RegisterPage.jsx';
import AudiobooksPage from './AudiobooksPage.jsx';
import LegalPage from './LegalPage.jsx';
import {
  hasOfflineKnowledge,
  saveChunksToIndexedDB,
  initOfflineModel,
  isOfflineModelReady,
  isWebGPUSupported,
  generateOfflineReply,
} from './offlineChat.js';

const LANG_SLUGS = {
  ENGLISH: 'english',
  'TAMIL / தமிழ்': 'tamil',
  'HINDI / हिंदी': 'hindi',
  'MALAYALAM / മലയാളം': 'malayalam',
  'TELUGU / తెలుగు': 'telugu',
  'KANNADA / ಕನ್ನಡ': 'kannada',
  'BENGALI / বাংলা': 'bengali',
};

const LANGUAGES = Object.keys(LANG_SLUGS);

const VOLUMES = [
  {
    id: 1,
    title: 'Volume I - Chapters (1-6)',
    volLabel: 'VOLUME I',
    desc: "Amazing secrets of Gods & Cosmic Energy, Humans' beliefs about cosmic energy as God, various status of human souls & godly souls — never told before scientifically.",
  },
  {
    id: 2,
    title: 'Volume II - Chapters (7-15)',
    volLabel: 'VOLUME II',
    desc: "Amazing secrets of cosmic energy's reflection in worshipping various Gods, Ancestor souls, Planets, Gods' Idols, Temples, and Mantras — never told before scientifically.",
  },
  {
    id: 3,
    title: 'Volume III - Chapters (16-25)',
    volLabel: 'VOLUME III',
    desc: "Amazing secrets of human soul formation, energy's impact in fire rituals, home prayer room, the difference between divinity and spirituality — never told before scientifically.",
  },
  {
    id: 4,
    title: 'Volume IV - Chapters (26-33)',
    volLabel: 'VOLUME IV',
    desc: 'Impacts of death rituals on human soul formation, false beliefs vs true divinity, occult science in tantric, astrology, numerology, gemology & vasthu — never told before scientifically.',
  },
];

const BLOGS = [
  {
    id: 1,
    slug: 'what-is-cosmic-energy',
    title: 'Interesting facts about What is Cosmic Energy?',
    img: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    slug: 'is-the-god-omnipotent-omniscient-and-omnipresent',
    title: 'Interesting facts about Who is called almighty god?',
    img: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 3,
    slug: 'where-does-the-soul-reside-in-the-human-body',
    title: 'Where does the Soul reside in the human body?',
    img: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 4,
    slug: 'lingam-or-worship-of-cosmic-energy',
    title: 'Interesting facts about Siva Linga which is cosmic energy (atom)',
    img: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=800&q=80',
  },
];

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMinimized, setChatMinimized] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatLang, setChatLang] = useState('Auto');
  const [listening, setListening] = useState(false);
  const chatEndRef = useRef(null);

  const SPEECH_LANG_MAP = {
    Auto: 'en-IN',
    English: 'en-IN',
    Tamil: 'ta-IN',
    Hindi: 'hi-IN',
    Malayalam: 'ml-IN',
    Telugu: 'te-IN',
    Kannada: 'kn-IN',
    Bengali: 'bn-IN',
  };

  const handleMicClick = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || listening || chatLoading) return;
    const recognition = new SpeechRecognition();
    recognition.lang = SPEECH_LANG_MAP[chatLang] || 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) setQuestion((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const CHAT_LANGUAGES = [
    { value: 'Auto', label: 'Auto', placeholder: 'Type a question or speak...' },
    { value: 'English', label: 'English', placeholder: 'Ask about True Divinity...' },
    { value: 'Tamil', label: 'தமிழ்', placeholder: 'True Divinity பற்றி கேளுங்கள்...' },
    { value: 'Hindi', label: 'हिंदी', placeholder: 'True Divinity के बारे में पूछें...' },
    { value: 'Malayalam', label: 'മലയാളം', placeholder: 'True Divinity-യെക്കുറിച്ച് ചോദിക്കൂ...' },
    { value: 'Telugu', label: 'తెలుగు', placeholder: 'True Divinity గురించి అడగండి...' },
    { value: 'Kannada', label: 'ಕನ್ನಡ', placeholder: 'True Divinity ಬಗ್ಗೆ ಕೇಳಿ...' },
    { value: 'Bengali', label: 'বাংলা', placeholder: 'True Divinity সম্পর্কে জিজ্ঞাসা করুন...' },
  ];
  const activePlaceholder =
    CHAT_LANGUAGES.find((l) => l.value === chatLang)?.placeholder || 'Type a question or speak...';
  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'Author',
      text: 'Hello! I have memorized all 4 volumes of my books. Ask me anything about my prefaces, chapters, or FAQs!',
    },
  ]);

  useEffect(() => {
    if (chatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, chatOpen]);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    fetch('/api/auth/profile', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setCurrentUser(data.user);
      })
      .catch(() => {});
  }, []);

  const isHome =
    location.pathname === '/' ||
    location.pathname === '/home' ||
    location.pathname.startsWith('/home/');

  const handleSelectLanguage = (lang) => {
    setShowLangMenu(false);
    const slug = LANG_SLUGS[lang] || 'english';
    navigate(`/home/${slug}`);
  };

  const [aiStatus, setAiStatus] = useState(
    typeof navigator !== 'undefined' && !navigator.onLine ? 'Offline AI Not Ready' : 'Online AI'
  );
  const [offlineProgress, setOfflineProgress] = useState('');

  useEffect(() => {
    const syncAndPrepare = async () => {
      const kbReady = await hasOfflineKnowledge();
      const modelReady = isOfflineModelReady() || !isWebGPUSupported();
      if (navigator.onLine) {
        setAiStatus('Online AI');
        if (!kbReady || !modelReady) {
          handlePrepareOffline();
        }
      } else {
        setAiStatus(kbReady && modelReady ? 'Offline AI' : 'Offline AI unavailable');
      }
    };
    syncAndPrepare();
    window.addEventListener('online', syncAndPrepare);
    window.addEventListener('offline', syncAndPrepare);
    return () => {
      window.removeEventListener('online', syncAndPrepare);
      window.removeEventListener('offline', syncAndPrepare);
    };
  }, []);

  const handlePrepareOffline = async () => {
    if (
      aiStatus === 'Downloading Knowledge' ||
      aiStatus === 'Downloading AI Model' ||
      aiStatus === 'Initializing Local AI'
    ) {
      return;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setAiStatus('Offline AI Failed');
      setOfflineProgress('Connect to internet to download.');
      return;
    }
    try {
      setAiStatus('Downloading Knowledge');
      setOfflineProgress('Fetching 413 chunks...');
      const API_BASE = import.meta.env.VITE_API_URL || '';
      const res = await fetch(`${API_BASE}/api/ai/offline-knowledge`).catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        if (Array.isArray(data.chunks) && data.chunks.length >= 400) {
          await saveChunksToIndexedDB(data.chunks);
        }
      }
      if (isWebGPUSupported() && navigator.onLine) {
        setAiStatus('Downloading AI Model');
        setOfflineProgress('Starting WebLLM...');
        await initOfflineModel((report) => {
          const pct = typeof report?.progress === 'number' ? `${Math.round(report.progress * 100)}% ` : '';
          const txt = report?.text || 'Loading model...';
          if (/loading|init/i.test(txt) && !/fetching/i.test(txt)) {
            setAiStatus('Initializing Local AI');
          }
          setOfflineProgress(`${pct}${txt}`);
        });
      }
      setOfflineProgress('');
      setAiStatus('Offline AI Ready');
    } catch (err) {
      console.error('[Offline AI Prepare Error]', err);
      setOfflineProgress(err?.message || 'Offline prep failed');
      setAiStatus('Offline AI Failed');
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || chatLoading) return;

    setChatOpen(true);
    setChatMessages((prev) => [...prev, { sender: 'You', text: trimmed }]);
    setQuestion('');
    setChatLoading(true);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      try {
        const offlineRes = await generateOfflineReply(trimmed, chatMessages);
        setChatMessages((prev) => [...prev, { sender: 'Author', text: offlineRes.reply }]);
      } finally {
        setChatLoading(false);
      }
      return;
    }

    try {
      const API_BASE = import.meta.env.VITE_API_URL || '';
      const res = await fetch(`${API_BASE}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        signal: AbortSignal.timeout(120000),
        body: JSON.stringify({ message: trimmed, stream: true, language: chatLang }),
      });

      if (res.status === 502 || res.status === 503 || res.status === 504) {
        throw new Error('BACKEND_UNREACHABLE');
      }

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('text/event-stream') || !res.body) {
        const data = await res.json().catch(() => ({}));
        setChatMessages((prev) => [
          ...prev,
          {
            sender: 'Author',
            text: res.ok ? data.reply : data?.error || 'Unable to get AI response.',
          },
        ]);
        return;
      }

      setChatMessages((prev) => [...prev, { sender: 'Author', text: '' }]);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';
        for (const evt of events) {
          const line = evt.split('\n').find((l) => l.startsWith('data: '));
          if (!line) continue;
          try {
            const payload = JSON.parse(line.slice(6));
            if (payload.token) {
              if (!accumulated) setChatLoading(false);
              accumulated += payload.token;
              setChatMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = { sender: 'Author', text: accumulated };
                return updated;
              });
            } else if (payload.error && !accumulated) {
              setChatMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = { sender: 'Author', text: payload.error };
                return updated;
              });
            }
          } catch {
            // Ignore malformed SSE chunk
          }
        }
      }

      if (!accumulated) {
        setChatMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            sender: 'Author',
            text: 'Unable to get AI response.',
          };
          return updated;
        });
      }
    } catch (err) {
      const isConnErr =
        err?.message === 'BACKEND_UNREACHABLE' ||
        err?.name === 'AbortError' ||
        err?.name === 'TimeoutError' ||
        err?.name === 'TypeError';
      if (isConnErr) {
        setAiStatus('Offline AI');
        const offlineRes = await generateOfflineReply(trimmed, chatMessages);
        setChatMessages((prev) => [...prev, { sender: 'Author', text: offlineRes.reply }]);
        return;
      }
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'Author',
          text: 'Unable to reach the AI server. Please make sure the backend is running.',
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/home" className="brand" onClick={() => window.scrollTo(0, 0)}>
            <div className="brand-logo" aria-hidden="true" style={{ background: 'transparent', padding: 0 }}>
              <svg width="32" height="32" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <radialGradient id="divinityGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="55%" stopColor="#bfe2ff" />
                    <stop offset="85%" stopColor="#6eb4f7" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.85" />
                  </radialGradient>
                </defs>
                <circle cx="32" cy="32" r="30" fill="url(#divinityGlow)" stroke="#7dd3fc" strokeWidth="1.5" />
                <ellipse cx="32" cy="32" rx="22" ry="9" stroke="#1e3a8a" strokeWidth="1.5" strokeOpacity="0.7" transform="rotate(0 32 32)" />
                <ellipse cx="32" cy="32" rx="22" ry="9" stroke="#1e3a8a" strokeWidth="1.5" strokeOpacity="0.7" transform="rotate(60 32 32)" />
                <ellipse cx="32" cy="32" rx="22" ry="9" stroke="#1e3a8a" strokeWidth="1.5" strokeOpacity="0.7" transform="rotate(120 32 32)" />
                <circle cx="32" cy="32" r="4" fill="#1e3a8a" />
              </svg>
            </div>
            <span className="brand-text">THE TRUE DIVINITY</span>
          </Link>

          <button
            type="button"
            className="nav-toggle"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>

          <ul className={mobileMenuOpen ? 'nav-links open' : 'nav-links'}>
            <li>
              <Link
                to="/home"
                className={isHome ? 'active' : ''}
                onClick={() => {
                  setMobileMenuOpen(false);
                  window.scrollTo(0, 0);
                }}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                to="/author"
                className={location.pathname === '/author' ? 'active' : ''}
                onClick={() => {
                  setMobileMenuOpen(false);
                  window.scrollTo(0, 0);
                }}
              >
                Author
              </Link>
            </li>
            <li
              className="nav-dropdown"
              onMouseEnter={() => setShowLangMenu(true)}
              onMouseLeave={() => setShowLangMenu(false)}
            >
              <a
                href="#volumes"
                onClick={(e) => {
                  e.preventDefault();
                  setShowLangMenu((prev) => !prev);
                }}
              >
                Books (Languages)
              </a>
              {showLangMenu && (
                <ul className="dropdown-menu">
                  {LANGUAGES.map((lang) => (
                    <li key={lang}>
                      <button
                        type="button"
                        className="dropdown-item"
                        onClick={() => handleSelectLanguage(lang)}
                      >
                        {lang}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
            <li>
              <Link
                to="/ebooks"
                className={location.pathname.startsWith('/ebooks') ? 'active' : ''}
                onClick={() => {
                  setMobileMenuOpen(false);
                  window.scrollTo(0, 0);
                }}
              >
                eBooks
              </Link>
            </li>
            <li>
              <Link
                to="/blogs"
                className={location.pathname.startsWith('/blog') ? 'active' : ''}
                onClick={() => {
                  setMobileMenuOpen(false);
                  window.scrollTo(0, 0);
                }}
              >
                Blogs
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                className={location.pathname === '/contact' ? 'active' : ''}
                onClick={() => {
                  setMobileMenuOpen(false);
                  window.scrollTo(0, 0);
                }}
              >
                Contact Us
              </Link>
            </li>
          </ul>

          {currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '14px', fontWeight: 600, color: '#14194a' }}>
                Hi, {currentUser.firstName}
              </span>
              <button
                type="button"
                className="btn-login"
                onClick={async () => {
                  await fetch('/api/auth/logout', {
                    method: 'POST',
                    credentials: 'include',
                  }).catch(() => {});
                  setCurrentUser(null);
                }}
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn-login"
              onClick={() => {
                setLoginError('');
                setShowLoginModal(true);
              }}
            >
              Login
            </button>
          )}
        </div>
      </header>

      {isHome ? (
        <>
          <section className="languages-section" aria-label="Available Languages">
            <p className="languages-label">Available Languages:</p>
            <div className="languages-row">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  className="lang-btn"
                  onClick={() => handleSelectLanguage(lang)}
                >
                  {lang}
                </button>
              ))}
            </div>
          </section>

          <section id="home" className="hero-section">
            <h2 className="hero-subtitle">
              A GREAT EYE OPENER
              <br />
              TO HUMANITY ABOUT DIVINITY
            </h2>
            <p className="hero-welcome">WELCOME TO</p>
            <h1 className="hero-title">THE TRUE DIVINITY</h1>
            <p className="hero-body">
              People worship the gods based on their beliefs but without any scientific
              clarification. The True Divinity books scientifically clarify the energy impacts
              behind such various worships. People worship the gods intending to attain salvation in
              the afterlife (or moksha or eternity) apart from human life needs. Attaining an
              eternal soul status or godly soul status or immortal or avoiding rebirth is called
              salvation/moksha. How humans (i.e., human souls) can become gods (eternal human
              souls) is explained in this book. People believe that after death their souls will
              join with their gods and depending upon their good and bad actions in life, god will
              bless them with a place either in heaven or hell in the afterlife. The worshippers
              believe in the human soul and its afterlife with their gods whereas some people
              believe in the dust-to-dust concept. Both are possible. Whether people believe it or
              not, the formation of a human soul in an invisible human-shaped energy form is an
              automatic process for every human after their death which is scientifically explained
              in the True Divinity books. The question is whether such a human soul will survive in
              the afterlife as an eternal human soul or simply disperse, i.e., dust-to-dust.
            </p>
            {showMore && (
              <div className="hero-extra">
                <p>
                  So far, no scriptures and books about souls have explained scientifically what is
                  a soul, what is the soul made of, after death what happens to the soul, where does
                  the soul go after death, etc. Ordinary human souls and their invisible
                  human-shaped soul energy form are generally dispersed within 6-12 months after
                  death. Till they fully disperse, human souls roam around their homes, graveyards
                  and streets, and such deformed human souls are referred to as ghosts. Some human
                  souls can exist in an intact and invisible human-shaped energy form who are called
                  eternal human souls or immortals. Such eternal human souls are worshipped as gods
                  and reside in the worship places constructed on the earth. People perform various
                  rituals to strengthen such godly souls and seek a similar eternal soul status
                  through them. Thus, we must understand that the gods or immortals do not reside in
                  the sky but live only on the earth. How to exist such an intact form of soul
                  energy in the afterlife i.e., how a human soul can become a godly soul is a great
                  divine secret that is explained in the True Divinity books by Srichakra Gnaneswar
                  for the benefit of mankind for their afterlife. Some people worship eternal human
                  souls as gods and some people worship cosmic energy (i.e., widespread atom
                  particles in the cosmos) as an almighty god. The True Divinity books also explain
                  how to use cosmic energy in our surrounding to improve our skills and hence the
                  betterment of human life and afterlife.
                </p>
                <p style={{ marginTop: '12px' }}>
                  People have developed various beliefs about journey of soul after death such as
                  heaven in the sky and hell in the underworld. But in reality, what comes after
                  death for the human souls is totally different. If a human soul gets a place to
                  reside in the worship place, then it is a heavenly afterlife. If a human soul
                  roams around the graveyard and streets without any place to reside, then it is a
                  hellish afterlife. After death, the formation of the human soul energy from a dead
                  body is an automatic process for everybody.
                </p>
                <p style={{ marginTop: '12px' }}>
                  Ancient scripts describe the size of Atman (i.e., human soul) is in micrometer.
                  Such imagination was based on the size of a sperm cell and ovum which together
                  create a fetus. When the cells of a fetus grow as a child and human, the human
                  body develops billions of cells. Now, the atman or soul of the human body is not
                  life energy in one cell when it was in a sperm or ovum. The size of the atman or
                  soul (i.e., life energy in all the cells) of a human body also increases and it is
                  fully spread out in the entire body of a human. Similarly, the size of soul energy
                  for animals and birds was in micrometers when they were in fetus form and their
                  soul energy grows depending on the number of cells and size of their bodies.
                </p>
                <p style={{ marginTop: '12px' }}>
                  Every cell in a life form has a life energy in it, and it is the soul energy of
                  that cell. When a cell dies, its life energy comes out of it. When a life form
                  dies, the life energy of all the cells comes out together due to their energy
                  link. Life energy in the body cells of the human body has created an energy link
                  among themselves in one’s lifetime. When a human dies, the life energy of all the
                  cells comes out of one’s body and they form an invisible human-shaped soul energy
                  of that particular human due to their energy link. Thus, atman or soul energy of a
                  human is a combination of life energy of all the cells of the human body at the
                  time of death and it is not in micrometer as it was in the fetus.
                </p>
                <p style={{ marginTop: '12px' }}>
                  This invisible cosmic energy from all the cells of a human body (from head to toe)
                  comes out after death and forms the human soul’s energy in an invisible human
                  shape. Your soul’s energy form will be a mirror image of you but in an invisible
                  form. Your soul carries your human life memories and skills. Do not think that the
                  human’s soul energy is an ample light coming out of a human’s heart center. Cosmic
                  energy particles (atoms) in a human body may be in billions, and hence collectively
                  they are in a visible form. The human soul may have only a few millions of energy
                  particles and hence it is invisible.
                </p>
                <p style={{ marginTop: '12px' }}>
                  A human soul can slowly grow when its dead body is buried safely. A human soul
                  disperses quickly when a dead body is cremated. A human soul is like a newborn
                  baby in the afterlife. Human soul and the energy link among its invisible energy
                  particles will be fragile. People perform rituals to strengthen their relatives’
                  souls only for a few days. Without continuous rituals and a safe place to reside, a
                  human soul cannot hold its invisible human-shaped energy form for a long time and
                  it is also affected by nature’s forces such as heavy wind and rain. Thus, the
                  energy particles of a human soul will slowly disperse. A human soul (called Atman)
                  can also withstand in its invisible human-shaped soul energy form (intact human
                  soul) with the help of already existing eternal human souls (called gods or
                  Paramatman) and rituals. When a human soul can exist without its energy dispersal,
                  it is called an eternal soul (or immortal soul) and such a status is referred to
                  as Salvation, Mukti, Moksha, Liberation, etc. The meaning of eternal soul is that
                  it does not lose its invisible human-shaped energy form and exist as an intact
                  human shaped-energy form forever with its human life memories and skills. Such an
                  eternal human soul does not take rebirth in any forms.
                </p>
                <p style={{ marginTop: '12px' }}>
                  But on the contra, many spiritual leaders describe the dispersal of human soul
                  into individual energy particles as salvation / liberation, etc. Millions of
                  dispersed energy particles from a human soul may take millions of rebirths as
                  grass, worms, etc. or float in the air or fall on the ground which is not
                  salvation. People around the world think that they could attain salvation if they
                  praise/promote their god as a great god. They forgot to analyse how their gods
                  attained such an eternal human soul status through their self-skills, worshippers’
                  rituals, mantra vibrations, etc.
                </p>
                <p style={{ marginTop: '12px' }}>
                  People worship the eternal human souls as gods. Such eternal souls’ human life
                  success and victory over bad humans (asuras) or evil souls are narrated in
                  mythological stories (puranas). These eternal human souls learned many cosmic
                  energy secrets such as cosmic energy manipulation and how to absorb cosmic energy
                  particles to strengthen their souls in their afterlife. Gods’ various divine names
                  represent their cosmic energy handling skills. Gods are many such as higher-level
                  gods, protective gods, village gods, clan gods, etc. They are residing in the
                  worship places and their hierarchy is based on their individual cosmic energy
                  handling skills. The purpose of worshipping gods and visiting the temples/worship
                  places is to understand the eternal souls’ afterlife. Ancestor worship and how to
                  energize your ancestors’ souls to become your clan gods (Kula devatas) is
                  explained. Your soul can also become an eternal human soul. If you think that God is
                  one, your soul cannot get a godly soul status (i.e., salvation). If you accept that
                  gods are many, your soul may also get an eternal soul or godly soul status through
                  one of the gods in your region. A single god cannot grant salvation to millions of
                  worshippers.
                </p>
                <p style={{ marginTop: '12px' }}>
                  Some people worship widespread atom particles as the almighty god. Atom particles
                  (also known as Cosmic energy, Prapancha sakthi, Brahman, etc.) create everything
                  in the cosmos including animals, humans, human souls, earth, stars, planets,
                  invisible radiations, vibrations, etc. and they are widespread in the entire
                  cosmos. Energy can neither be created nor destroyed. So, there is no creator for
                  cosmic energy (atoms) and they are self-created. Atom particles create everything
                  (creator), exist everywhere (omnipresent), can do any actions in their various
                  forms (omnipotent), have various skills and knowledge in their various forms
                  (omniscient). Thus, people misunderstood the widespread existence of cosmic energy
                  as almighty god or god is omniscient (or god is omnipotent, omnipresent,
                  omniscient). Humans are accumulation of cosmic energy (atoms in the cells) and
                  human form of cosmic energy creates another human baby which is falsely understood
                  as almighty god created humans. You are the creator of your life, your family, and
                  your children. You must know how to create the comfortable afterlife for your
                  soul. Otherwise, your soul will just disperse. This book guides you how to design
                  your soul’s afterlife and exist as an eternal human soul.
                </p>
                <p style={{ marginTop: '12px' }}>
                  Over the last 3000 years, people confused about who is the real god. Some people
                  worship the widespread cosmic energy in nature as almighty god and some people
                  worship eternal human souls as gods. Worship of the cosmos and its free-roaming
                  cosmic energy particles as almighty god can boost our existing human life skills
                  and capabilities. Worship of cosmic energy is called Lingam worship. Worship of
                  planets and worship of nature (earth’s energy) can boost some specialized
                  characteristics. Worship of the souls of the saints will develop their human life
                  characteristics such as love, mercy, etc. due to reflection characteristics of
                  cosmic energy. Worship of skilled eternal human souls (gods) with various divine
                  names will help us to develop their human life skills and various cosmic energy
                  handling skills which help our soul to attain similar eternal soul status. Once a
                  human soul attains the eternal soul status, it is called god and a god will not
                  take further rebirth as reincarnation or avatar. Reincarnation meaning is not
                  properly understood by mankind. Gods’ blessing to beget children of their
                  characters and skills were considered as gods’ reincarnation. How to beget
                  knowledgeable children through worshipping various gods and cosmic energy is
                  explained.
                </p>
                <p style={{ marginTop: '12px' }}>
                  In The True Divinity collection, Srichakra Gnaneswar scientifically explains the
                  powers of cosmic energy, eternal laws of cosmic energy, and eternal human souls.
                  He explains afterlife secrets such as how to get salvation (mukthi or moksha or
                  liberation), formation of a human soul, various states of human souls in the
                  afterlife, the impacts of after death rituals (burial or cremation) for the
                  formation of initial level human soul energy, a human soul&apos;s afterlife
                  struggles without food and shelter to survive, how to become an eternal soul
                  (Salvation) in the afterlife by using cosmic energy, fire rituals, mantra
                  vibrations and worshipping already existing eternal souls in the temples / worship
                  places. How much you know to energize your soul using free-roaming energy
                  particles and rituals is more important than whom you are worshipping.
                </p>
                <p style={{ marginTop: '12px' }}>
                  How the free-roaming atom particles floating in the air act as a god through their
                  energy reflection characteristics in home prayer room, how to enhance cosmic energy
                  abundantly in our home puja room to fulfill our desires using various gods’
                  portraits, idol worship, divine symbols and yantras, om chanting and various mantra
                  meditations on brain, etc. are explained. These secrets are never told before
                  scientifically. The truth behind various occult sciences such as Astrology,
                  Nameology, Numerology, Gemology, Vasthu, Tantric, evil souls, ghosts and their
                  energy impact on human body and mind, how to utilize the knowledge of occult
                  sciences to upgrade our life and safeguard from evil forces, karma and curse, path
                  to enlightenment and misguided beliefs in the path to salvation, the difference
                  between the divine enlightenment and the spiritual enlightenment etc. are
                  scientifically clarified.
                </p>
                <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    'The True Divinity – Volume I (Book about cosmic energy and soul)',
                    'The True Divinity – Volume II (Book about gods)',
                    'The True Divinity – Volume III (Book about human soul and spirituality)',
                    'The True Divinity – Volume IV (Book about Life after death and occult sciences)',
                  ].map((volTitle) => (
                    <div key={volTitle}>
                      <div style={{ fontWeight: 700, fontSize: '18px', color: '#f46a1f' }}>
                        📖 {volTitle}
                      </div>
                      <Link
                        to="/ebooks"
                        onClick={() => window.scrollTo(0, 0)}
                        style={{
                          display: 'inline-block',
                          marginTop: '4px',
                          fontWeight: 700,
                          fontSize: '17px',
                          color: '#15803d',
                          textDecoration: 'none',
                        }}
                      >
                        Download free trial
                      </Link>
                    </div>
                  ))}
                </div>
                <p style={{ marginTop: '18px' }}>
                  The Author suggests to read THE TRUE DIVINITY (Volume I - IV){' '}
                  <strong>in sequence</strong> for better understanding of cosmic energy, human
                  souls, godly souls and how your soul can exist as an eternal human soul
                  (Salvation) in the afterlife.
                </p>
              </div>
            )}
            <button
              type="button"
              className="btn-read-more"
              onClick={() => setShowMore((prev) => !prev)}
            >
              {showMore ? 'READ LESS' : 'READ MORE'}
            </button>
          </section>

          <section id="volumes" className="volumes-section">
            <h2 className="section-heading">
              The True Divinity
              <br />
              Volumes (I-IV)
            </h2>
            <div className="volumes-grid">
              {VOLUMES.map((vol) => (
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
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        className="volume-lang-btn"
                        onClick={() => {
                          navigate(`/home/volume-${vol.id}/${LANG_SLUGS[lang] || 'english'}`);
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

          <section style={{ textAlign: 'center', padding: '72px 24px', backgroundColor: '#f8fafc' }}>
            <h2 style={{ fontSize: '44px', fontWeight: 800, color: '#14194a', marginBottom: '14px' }}>
              Download Our App
            </h2>
            <p style={{ fontSize: '17px', color: '#475569', marginBottom: '34px' }}>
              Ebooks can be downloaded for Android &amp; IOS devices through our app.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <a
                href="#appstore"
                className="store-badge"
                style={{
                  padding: '16px 28px',
                  borderRadius: '10px',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: '14px',
                }}
              >
                <svg width="36" height="36" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.79-.96 2.84 1.04.08 2.08-.52 2.72-1.3z" />
                </svg>
                <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                  <span style={{ fontSize: '12px', opacity: 0.9 }}>Download on the</span>
                  <strong style={{ fontSize: '24px', fontWeight: 600 }}>App Store</strong>
                </div>
              </a>
              <a
                href="#playstore"
                className="store-badge"
                style={{
                  padding: '16px 28px',
                  borderRadius: '10px',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: '14px',
                }}
              >
                <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#00d2ff" d="M3 2.5v19l10.5-9.5L3 2.5z" />
                  <path fill="#00f076" d="M3 2.5l10.5 9.5 3.2-3.2L4.8 2.1C4 1.6 3 2 3 2.5z" />
                  <path fill="#ff3a44" d="M3 21.5c0 .5 1 .9 1.8.4l11.9-6.7-3.2-3.2L3 21.5z" />
                  <path fill="#ffd800" d="M16.7 8.8L13.5 12l3.2 3.2 3.8-2.1c.8-.5.8-1.7 0-2.2l-3.8-2.1z" />
                </svg>
                <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                  <span style={{ fontSize: '12px', opacity: 0.9 }}>ANDROID APP ON</span>
                  <strong style={{ fontSize: '24px', fontWeight: 600 }}>Google play</strong>
                </div>
              </a>
            </div>
          </section>

          <section id="blogs" className="blogs-section">
            <p className="blogs-kicker">BLOG</p>
            <h2 className="blogs-heading">Latest Blogs</h2>
            <div className="blogs-grid">
              {BLOGS.map((blog) => (
                <article
                  key={blog.id}
                  className="blog-card"
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    navigate(`/blog/${blog.slug}`);
                    window.scrollTo(0, 0);
                  }}
                >
                  <h3 className="blog-title">{blog.title}</h3>
                  <div className="blog-thumb">
                    <img src={blog.img} alt={blog.title} className="blog-img" />
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      ) : (
        <Routes>
          <Route path="/author" element={<AuthorPage onNavigateHome={() => navigate('/home')} />} />
          <Route path="/ebooks" element={<EbooksPage onNavigateHome={() => navigate('/home')} />} />
          <Route
            path="/ebooks/volume-1/english"
            element={<EbookDetailPage onNavigateHome={() => navigate('/home')} />}
          />
          <Route path="/ebooks/*" element={<EbooksPage onNavigateHome={() => navigate('/home')} />} />
          <Route
            path="/audiobooks"
            element={<AudiobooksPage onNavigateHome={() => navigate('/home')} />}
          />
          <Route
            path="/audio-books"
            element={<Navigate to="/audiobooks" replace />}
          />
          <Route path="/blogs" element={<BlogsPage onNavigateHome={() => navigate('/home')} />} />
          <Route path="/blogs/:page" element={<BlogsPage onNavigateHome={() => navigate('/home')} />} />
          <Route path="/blog" element={<Navigate to="/blogs" replace />} />
          <Route
            path="/blog/rituals"
            element={<RitualsBlogPage onNavigateHome={() => navigate('/home')} />}
          />
          <Route
            path="/blog/:slug"
            element={<BlogDetailPage onNavigateHome={() => navigate('/home')} />}
          />
          <Route path="/contact" element={<ContactPage onNavigateHome={() => navigate('/home')} />} />
          <Route path="/contact-us" element={<Navigate to="/contact" replace />} />
          <Route path="/register" element={<RegisterPage onNavigateHome={() => navigate('/home')} />} />
          <Route path="/login" element={<Navigate to="/register" replace />} />
          <Route
            path="/privacy-policy"
            element={
              <LegalPage
                title="Privacy Policy"
                breadcrumb="Privacy Policy"
                onNavigateHome={() => navigate('/home')}
                sections={[
                  {
                    heading: '1. Information We Collect',
                    body: 'We collect only the information you voluntarily provide when contacting us or registering.',
                  },
                ]}
              />
            }
          />
          <Route
            path="/terms-and-conditions"
            element={
              <LegalPage
                title="Terms & Conditions"
                breadcrumb="Terms & Conditions"
                onNavigateHome={() => navigate('/home')}
                sections={[
                  {
                    heading: '1. Acceptance of Terms',
                    body: 'By accessing The True Divinity website, you agree to these Terms & Conditions.',
                  },
                ]}
              />
            }
          />
          <Route
            path="/disclaimer"
            element={
              <LegalPage
                title="Disclaimer"
                breadcrumb="Disclaimer"
                onNavigateHome={() => navigate('/home')}
                sections={[
                  {
                    heading: '1. General Information',
                    body: 'Content on this website is for educational and informational purposes.',
                  },
                ]}
              />
            }
          />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      )}

      <footer id="contact">
        <div className="footer-main">
          <div className="footer-grid">
            <div className="footer-col">
              <h4>Follow Us</h4>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '14px', fontSize: '15px', color: '#111827' }}>
                <a href="https://www.facebook.com/srichakragnaneswar" target="_blank" rel="noreferrer" aria-label="Facebook" style={{ fontWeight: 700 }}>f</a>
                <a href="#instagram" aria-label="Instagram" style={{ display: 'inline-flex' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></svg>
                </a>
                <a href="#twitter" aria-label="Twitter" style={{ display: 'inline-flex' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M22 5.92a8.2 8.2 0 0 1-2.36.65 4.12 4.12 0 0 0 1.8-2.27 8.2 8.2 0 0 1-2.6 1 4.1 4.1 0 0 0-7 3.74A11.65 11.65 0 0 1 3.4 4.8a4.1 4.1 0 0 0 1.27 5.47 4.07 4.07 0 0 1-1.86-.51v.05a4.1 4.1 0 0 0 3.29 4.02 4.1 4.1 0 0 1-1.85.07 4.1 4.1 0 0 0 3.83 2.85A8.23 8.23 0 0 1 2 18.43a11.62 11.62 0 0 0 6.29 1.84c7.55 0 11.68-6.25 11.68-11.67 0-.18 0-.35-.01-.53A8.35 8.35 0 0 0 22 5.92z" /></svg>
                </a>
              </div>
              <div className="store-badges" style={{ display: 'flex', flexDirection: 'row', gap: '10px', flexWrap: 'nowrap' }}>
                <a href="#appstore" className="store-badge" style={{ display: 'inline-flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '132px', height: '40px', padding: '0 10px', borderRadius: '6px' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.12-1.94.99-3.07-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1 2.97 1.07.08 2.16-.54 2.83-1.35z" /></svg>
                  <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15, textAlign: 'left' }}>
                    <span style={{ fontSize: '9px' }}>Download on the</span>
                    <strong style={{ fontSize: '14px' }}>App Store</strong>
                  </div>
                </a>
                <a href="https://play.google.com/store/apps/details?id=com.app.ttd&hl=en_US" target="_blank" rel="noreferrer" className="store-badge" style={{ display: 'inline-flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '132px', height: '40px', padding: '0 10px', borderRadius: '6px' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" style={{ flexShrink: 0 }}><path fill="#4285F4" d="M3.6 2.2c-.3.3-.5.8-.5 1.4v16.8c0 .6.2 1.1.5 1.4l.1.1 9.4-9.4v-.2L3.7 2.1l-.1.1z" /><path fill="#34A853" d="M16.2 15.6l-3.1-3.1v-.2l3.1-3.1.1.1 3.7 2.1c1.1.6 1.1 1.6 0 2.2l-3.7 2.1-.1-.1z" /><path fill="#FBBC05" d="M16.3 15.5L13.1 12.3 3.6 21.8c.4.4 1 .4 1.7 0l11-6.3z" /><path fill="#EA4335" d="M16.3 8.5L5.3 2.2c-.7-.4-1.3-.4-1.7 0l9.5 9.5 3.2-3.2z" /></svg>
                  <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15, textAlign: 'left' }}>
                    <span style={{ fontSize: '9px' }}>ANDROID APP ON</span>
                    <strong style={{ fontSize: '14px' }}>Google play</strong>
                  </div>
                </a>
              </div>
            </div>
            <div className="footer-col">
              <h4>Books</h4>
              <ul className="footer-links">
                <li><Link to="/ebooks">&gt; The True Divinity - Volume I</Link></li>
                <li><Link to="/ebooks">&gt; The True Divinity - Volume II</Link></li>
                <li><Link to="/ebooks">&gt; The True Divinity - Volume III</Link></li>
                <li><Link to="/ebooks">&gt; The True Divinity - Volume IV</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Quick Links</h4>
              <ul className="footer-links">
                <li><Link to="/ebooks">&gt; e-Books</Link></li>
                <li><Link to="/audiobooks">&gt; Audio Books</Link></li>
                <li><Link to="/author">&gt; Author</Link></li>
                <li><Link to="/contact">&gt; Contact Us</Link></li>
                <li><Link to="/blogs">&gt; Blogs</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Contact Us</h4>
              <div className="contact-item" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontWeight: 700, fontFamily: 'serif', fontSize: '15px' }}>i</span>
                <strong>INFINIA VENTURA FZ LLC.</strong>
              </div>
              <div className="contact-item" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span>🗺️</span>
                <span>RAS AL KAIMAH, UAE.</span>
              </div>
              <div className="contact-item" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <span style={{ fontWeight: 700, fontFamily: 'serif', fontSize: '15px' }}>i</span>
                <div>
                  <div>Distributor :</div>
                  <strong>ONLINE POINT PRIVATE LIMITED</strong>
                </div>
              </div>
              <div className="contact-item" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <span>🗺️</span>
                <span>
                  33, Ramanujam Street,
                  <br />
                  T. Nagar, Chennai,
                  <br />
                  Tamil Nadu, India,
                  <br />
                  Pincode - 600017.
                </span>
              </div>
              <div className="contact-item" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span>✉️</span>
                <span>contact@thetruedivinity.com</span>
              </div>
              <div className="contact-item" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span>📞</span>
                <span>Mobile : <strong>+91-7418248999</strong></span>
              </div>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="footer-legal">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>
            <Link to="/disclaimer">Disclaimer</Link>
          </div>
          <p className="footer-copy">© Copy 2026. All Rights Reserved</p>
          <p className="footer-visitors">Visitors : 0002648876</p>
          <p className="footer-ip">IP:2401:4900:1ce2:d039:3de7:fb2e:f5a2:cb8d</p>
        </div>
      </footer>

      {!chatOpen && (
        <>
          <button
            type="button"
            className="td-chat-fab"
            onClick={() => {
              setChatOpen(true);
              setChatMinimized(false);
            }}
            aria-label="Open True Divinity AI Chat"
            style={{
              position: 'fixed',
              bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))',
              right: '16px',
              zIndex: 210,
              backgroundColor: '#ea580c',
              color: '#ffffff',
              border: 'none',
              borderRadius: '999px',
              padding: '12px 18px',
              fontWeight: 700,
              fontSize: '14px',
              boxShadow: '0 8px 24px rgba(234, 88, 12, 0.35)',
              cursor: 'pointer',
              display: 'none',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span>💬</span>
            <span>Chat AI</span>
          </button>
          <form
            className="td-chat-bottom-bar"
            onSubmit={(e) => {
            setChatOpen(true);
            handleSend(e);
          }}
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 210,
            backgroundColor: '#ffffff',
            borderTop: '1px solid #e5e7eb',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 -4px 16px rgba(0, 0, 0, 0.06)',
          }}
        >
          <input
            type="text"
            value={question}
            onClick={() => setChatOpen(true)}
            onFocus={() => setChatOpen(true)}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Type a question or speak..."
            style={{
              flex: 1,
              padding: '10px 18px',
              borderRadius: '999px',
              border: '1px solid #d1d5db',
              fontSize: '14.5px',
              color: '#111827',
              backgroundColor: '#ffffff',
              outline: 'none',
            }}
          />
          <button
            type="button"
            onClick={() => {
              setChatOpen(true);
              handleMicClick();
            }}
            aria-label="Voice input"
            style={{
              backgroundColor: listening ? '#ef4444' : '#f3f4f6',
              color: listening ? '#ffffff' : '#4b5563',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            🎤
          </button>
          <button
            type="submit"
            disabled={chatLoading}
            style={{
              backgroundColor: '#ea580c',
              color: '#ffffff',
              border: 'none',
              borderRadius: '999px',
              padding: '10px 22px',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            Send
          </button>
          </form>
        </>
      )}

      {chatOpen && (
        <div
          className={`td-chat-overlay${chatMinimized ? ' td-chat-minimized' : ''}`}
          style={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: '#FFF9F2',
            zIndex: 210,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          <style>{`
            @keyframes tdFadeSlideUp {
              from { opacity: 0; transform: translateY(8px); }
              to { opacity: 1; transform: translateY(0); }
            }
            @keyframes tdDotPulse {
              0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
              40% { transform: scale(1); opacity: 1; }
            }
            .td-msg-enter {
              animation: tdFadeSlideUp 0.22s ease-out both;
            }
            .td-chip:hover {
              background-color: #FFEDD5 !important;
              border-color: #EA580C !important;
            }
          `}</style>

          {/* Top Navigation Bar */}
          <header
            style={{
              backgroundColor: '#FFFFFF',
              borderBottom: '2px solid #EA580C',
              padding: '12px 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '20px', color: '#1F2937', letterSpacing: '-0.02em' }}>
                  true<span style={{ color: '#EA580C' }}>divinity</span>.com
                </div>
                <div style={{ fontSize: '9.5px', fontWeight: 600, color: '#6B7280', letterSpacing: '0.08em' }}>
                  AI FOR BOOKS &amp; AUTHOR
                </div>
              </div>
              <div style={{ height: '28px', width: '1px', backgroundColor: '#E5E7EB' }} />
              <div style={{ fontStyle: 'italic', fontFamily: 'Georgia, serif', fontSize: '14.5px', color: '#374151' }}>
                Explore the wisdom of our four books
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
              {!chatMinimized ? (
                <button
                  type="button"
                  onClick={() => setChatMinimized(true)}
                  aria-label="Minimize chat"
                  title="Minimize"
                  style={{
                    backgroundColor: '#F3F4F6',
                    color: '#374151',
                    border: 'none',
                    borderRadius: '8px',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  ─
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setChatMinimized(false)}
                  aria-label="Restore chat"
                  title="Restore"
                  style={{
                    backgroundColor: '#F3F4F6',
                    color: '#374151',
                    border: 'none',
                    borderRadius: '8px',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  ▢
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setChatOpen(false);
                  setChatMinimized(false);
                }}
                aria-label="Close chat"
                title="Close"
                style={{
                  backgroundColor: '#FEE2E2',
                  color: '#DC2626',
                  border: 'none',
                  borderRadius: '8px',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>
          </header>

          {!chatMinimized && (
            <>
              {/* Conversation Area */}
              <main
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '24px 20px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: '860px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              {chatMessages.map((msg, idx) => {
                const isUser = msg.sender === 'You';
                if (isUser) {
                  return (
                    <div
                      key={idx}
                      className="td-msg-enter"
                      style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px' }}
                    >
                      <div
                        style={{
                          maxWidth: '75%',
                          padding: '11px 18px',
                          borderRadius: '20px',
                          fontSize: '14.5px',
                          lineHeight: 1.5,
                          backgroundColor: '#EA580C',
                          color: '#FFFFFF',
                          boxShadow: '0 3px 10px rgba(234, 88, 12, 0.22)',
                          whiteSpace: 'pre-wrap',
                        }}
                      >
                        {msg.text}
                      </div>
                      <div
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '50%',
                          backgroundColor: '#FFEDD5',
                          color: '#EA580C',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '14px',
                          flexShrink: 0,
                        }}
                      >
                        👤
                      </div>
                    </div>
                  );
                }
                return (
                  <div
                    key={idx}
                    className="td-msg-enter"
                    style={{ display: 'flex', justifyContent: 'flex-start' }}
                  >
                    <div
                      style={{
                        maxWidth: '76%',
                        padding: '14px 18px',
                        borderRadius: '16px',
                        fontSize: '14.5px',
                        lineHeight: 1.55,
                        backgroundColor: '#F5F0EB',
                        color: '#1F2937',
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#EA580C', marginBottom: '4px' }}>
                        True Divinity AI
                      </div>
                      {msg.text}
                    </div>
                  </div>
                );
              })}

              {chatLoading && (
                <div className="td-msg-enter" style={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <div
                    style={{
                      backgroundColor: '#F5F0EB',
                      borderRadius: '16px',
                      padding: '14px 18px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#EA580C', animation: 'tdDotPulse 1.4s infinite ease-in-out both', animationDelay: '0s' }} />
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#EA580C', animation: 'tdDotPulse 1.4s infinite ease-in-out both', animationDelay: '0.2s' }} />
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#EA580C', animation: 'tdDotPulse 1.4s infinite ease-in-out both', animationDelay: '0.4s' }} />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          </main>

          {/* Bottom Input Bar */}
          <footer
            style={{
              width: '100%',
              background: 'linear-gradient(180deg, #FFF9F2 0%, #FFF9F2 82%, #F97316 100%)',
              padding: '8px 20px 42px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <form
              onSubmit={handleSend}
              style={{
                width: '100%',
                maxWidth: '860px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '6px 8px 6px 16px',
                borderRadius: '999px',
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.06)',
              }}
            >
              <span style={{ color: '#EA580C', fontSize: '16px', display: 'flex', alignItems: 'center' }}>💬</span>
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Type a question or speak..."
                className="td-chat-input"
                style={{
                  flex: 1,
                  minWidth: 0,
                  border: 'none',
                  fontSize: '14.5px',
                  color: '#111827',
                  backgroundColor: 'transparent',
                  outline: 'none',
                }}
              />
              <button
                type="button"
                onClick={handleMicClick}
                disabled={chatLoading}
                aria-label="Voice input"
                className="td-chat-mic"
                style={{
                  flexShrink: 0,
                  backgroundColor: listening ? '#ef4444' : '#F1F5F9',
                  color: listening ? '#ffffff' : '#475569',
                  border: 'none',
                  borderRadius: '14px',
                  width: '38px',
                  height: '38px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                🎤
              </button>
              <button
                type="submit"
                disabled={chatLoading}
                aria-label="Send message"
                className="td-chat-send"
                style={{
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                  backgroundColor: '#EA580C',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '0 18px',
                  height: '38px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                {chatLoading ? '…' : 'Send ➤'}
              </button>
            </form>
          </footer>
            </>
          )}
        </div>
      )}

      {showLoginModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
          onClick={() => setShowLoginModal(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '380px',
              padding: '24px 32px 32px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowLoginModal(false)}>
                close
              </button>
            </div>
            <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Hi, Welcome back!</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({
                      email: loginEmail.trim().toLowerCase(),
                      password: loginPassword,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setLoginError(data.error || 'Invalid email or password.');
                    return;
                  }
                  setCurrentUser(data.user);
                  setShowLoginModal(false);
                  setLoginPassword('');
                } catch {
                  setLoginError('Unable to reach the server.');
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              {loginError && <div style={{ color: '#991b1b', fontSize: '13px' }}>{loginError}</div>}
              <input
                type="email"
                placeholder="Email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
                style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#eef4ff', border: '1px solid #dbe4f3' }}
              />
              <input
                type="password"
                placeholder="Password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
                style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#eef4ff', border: '1px solid #dbe4f3' }}
              />
              <button
                type="submit"
                style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#ff6600', color: '#ffffff', fontWeight: 700 }}
              >
                SIGN IN
              </button>
            </form>
            <p style={{ textAlign: 'center', marginTop: '14px', fontSize: '13px' }}>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setShowLoginModal(false);
                  navigate('/register');
                }}
                style={{ color: '#ff6600', fontWeight: 700, background: 'none' }}
              >
                Register Now
              </button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
