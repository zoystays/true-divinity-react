import { useParams, useNavigate, Link } from 'react-router-dom';
import { BLOG_POSTS } from './BlogsPage.jsx';

export default function BlogDetailPage({ onNavigateHome }) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const post = BLOG_POSTS.find((p) => p.slug === slug) || BLOG_POSTS[0];

  return (
    <div className="blogs-page">
      <section className="author-banner">
        <div className="author-banner-content">
          <h1>{post.title}</h1>
          <p className="breadcrumb">
            <button type="button" className="breadcrumb-link" onClick={onNavigateHome}>
              Home
            </button>{' '}
            &gt;{' '}
            <Link to="/blogs" className="breadcrumb-link">
              Blog
            </Link>{' '}
            &gt; {post.title}
          </p>
        </div>
      </section>

      <section style={{ maxWidth: '100%', margin: '48px auto', padding: '0 24px' }}>
        <h2 className="blog-detail-heading">{post.title}</h2>
        <div style={{ lineHeight: 1.85, fontSize: '15.5px' }}>
          <img
            src={post.img}
            alt={post.title}
            style={{
              width: '100%',
              maxWidth: '560px',
              borderRadius: '8px',
              objectFit: 'cover',
              float: 'left',
              marginRight: '32px',
              marginBottom: '20px',
            }}
          />
          <p style={{ marginBottom: '16px' }}>{post.summary}</p>
          <p style={{ marginBottom: '16px' }}>{post.fullText}</p>
          <div style={{ clear: 'both', paddingTop: '12px' }}>
            <button
              type="button"
              className="btn-read-more"
              onClick={() => {
                navigate('/blogs');
                window.scrollTo(0, 0);
              }}
            >
              ← BACK TO BLOGS
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
