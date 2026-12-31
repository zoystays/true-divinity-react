import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export const BLOG_POSTS = [
  {
    id: 1,
    slug: 'what-is-cosmic-energy',
    title: 'Interesting facts about What is Cosmic Energy?',
    img: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=900&q=80',
    summary:
      'This blog explains about cosmic energy (atom) and how the energy radiated from various planets are called as Surya Dev, Chandra Dev, Sukra Dev, etc.',
    fullText:
      'Cosmic energy is present everywhere in the universe in atomic and sub-atomic forms. Ancient Rishis understood how planetary radiations interact with human energy fields and named those specific energy frequencies.',
  },
  {
    id: 2,
    slug: 'is-the-god-omnipotent-omniscient-and-omnipresent',
    title: 'Interesting facts about Who is called almighty god?',
    img: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
    summary:
      "This blog explains about how the cosmos and its cosmic energy particles are considered as almighty god, Humans' belief in Almighty God who is watching them.",
    fullText:
      'Cosmic energy is omnipresent, omnipotent, and omniscient in its atomic form. Understanding this distinction clarifies the relationship between widespread cosmic energy and eternal human souls.',
  },
  {
    id: 3,
    slug: 'where-does-the-soul-reside-in-the-human-body',
    title: 'Where does the Soul reside in the human body?',
    img: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80',
    summary:
      'This blog explains about human soul formation from the whole body, Where does the soul go after the death? What is an eternal soul? Do Animals have souls?',
    fullText:
      'Every cell in the human body holds stored life energy. After death, these linked energy particles form an invisible human-shaped energy body.',
  },
  {
    id: 4,
    slug: 'what-is-salvation-or-moksha-or-mukthi-or-liberation',
    title: 'What is salvation or Moksha or Mukthi or Liberation?',
    img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
    summary:
      'This blog explains the difference between liberation & enlightenment. How does a layperson achieve enlightenment?',
    fullText:
      'Salvation or Moksha refers to the ability of a human soul to remain intact and energized in the afterlife without dispersing into the atmosphere.',
  },
  {
    id: 101,
    page: 2,
    slug: 'what-does-mantra-chanting-do-to-the-brain',
    title: 'Amazing secrets of Mantra chanting and its impacts on human brain',
    img: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=900&q=80',
    summary:
      "A blog about What does mantra chanting do to the brain, Brain chambers' activation by various mantras, Mantra meditation on brain...",
    fullText:
      'Mantra chanting produces specific sound vibrations that activate chambers of the human brain and align free-roaming cosmic energy particles with the practitioner’s intent.',
  },
  {
    id: 102,
    page: 2,
    slug: 'lingam-or-worship-of-cosmic-energy',
    title: 'Interesting facts about Siva Linga which is cosmic energy (atom)',
    img: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
    summary:
      'A blog about what is a Siva Linga, Lingam worship or worship of cosmic energy, Meaning of Swayambhu Linga...',
    fullText:
      'Lingam worship represents the worship of widespread cosmic energy (atom particles) in nature, boosting human life skills and capabilities.',
  },
];

export default function BlogsPage({ onNavigateHome }) {
  const { page } = useParams();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(() => {
    const parsed = Number(page);
    return parsed >= 1 && parsed <= 5 ? parsed : 1;
  });

  useEffect(() => {
    const parsed = Number(page);
    setCurrentPage(parsed >= 1 && parsed <= 5 ? parsed : 1);
  }, [page]);

  const goToPage = (pageNum) => {
    setCurrentPage(pageNum);
    navigate(pageNum === 1 ? '/blogs' : `/blogs/${pageNum}`);
    window.scrollTo(0, 0);
  };

  return (
    <div className="blogs-page">
      <section className="author-banner">
        <div className="author-banner-content">
          <h1>Our Blog</h1>
          <p className="breadcrumb">
            <button type="button" className="breadcrumb-link" onClick={onNavigateHome}>
              Home
            </button>{' '}
            &gt; Blog
          </p>
        </div>
      </section>

      <section className="blog-list-container">
        {BLOG_POSTS.filter((p) => (p.page || 1) === currentPage).map((post) => (
          <article key={post.id} className="blog-list-card">
            <h2
              className="blog-list-title"
              style={{ cursor: 'pointer' }}
              onClick={() => {
                navigate(`/blog/${post.slug}`);
                window.scrollTo(0, 0);
              }}
            >
              {post.title}
            </h2>
            <div
              className="blog-list-img-wrap"
              style={{ cursor: 'pointer' }}
              onClick={() => {
                navigate(`/blog/${post.slug}`);
                window.scrollTo(0, 0);
              }}
            >
              <img src={post.img} alt={post.title} className="blog-list-img" />
            </div>
            <p className="blog-list-summary">{post.summary}</p>
            <button
              type="button"
              className="btn-read-more"
              onClick={() => {
                navigate(`/blog/${post.slug}`);
                window.scrollTo(0, 0);
              }}
            >
              READ MORE
            </button>
          </article>
        ))}
      </section>

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px',
          margin: '16px auto 56px',
        }}
        aria-label="Blog pagination"
      >
        {[1, 2, 3, 4, 5].map((pageNum) => (
          <button
            key={pageNum}
            type="button"
            onClick={() => goToPage(pageNum)}
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '6px',
              border: '1px solid #e2e8f0',
              backgroundColor: currentPage === pageNum ? '#f46a1f' : '#f8fafc',
              color: currentPage === pageNum ? '#ffffff' : '#1e293b',
              fontWeight: 700,
              fontSize: '14px',
            }}
          >
            {pageNum}
          </button>
        ))}
      </div>
    </div>
  );
}
