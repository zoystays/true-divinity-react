export default function ContactPage({ onNavigateHome }) {
  return (
    <div className="contact-page">
      <section className="author-banner">
        <div className="author-banner-content">
          <h1>Contact</h1>
          <p className="breadcrumb">
            <button type="button" className="breadcrumb-link" onClick={onNavigateHome}>
              Home
            </button>{' '}
            &gt; Contact
          </p>
        </div>
      </section>

      <section className="contact-section">
        <div className="contact-cards-grid">
          <div className="contact-card">
            <div className="contact-card-header">
              <span className="contact-card-icon" aria-hidden="true">✉</span>
              <div>
                <h3>For worldwide distribution of books</h3>
                <p>Interested book stores / distributors from</p>
              </div>
            </div>
            <p>various countries contact us at</p>
            <p>
              <a href="mailto:contact@thetruedivinity.com" className="contact-email">
                contact@thetruedivinity.com
              </a>
            </p>
            <p>Mobile : +91-7418248999</p>
          </div>

          <div className="contact-card">
            <div className="contact-card-header">
              <span className="contact-card-icon" aria-hidden="true">📍</span>
              <div>
                <p className="contact-sub">Book Distributor :</p>
                <h3>ONLINE POINT PRIVATE LIMITED</h3>
              </div>
            </div>
            <p>33, Ramanujam Street, T. Nagar,</p>
            <p>Chennai, Tamil Nadu, India,</p>
            <p>Pincode - 600017.</p>
            <p>Mobile : +91-7418248999</p>
          </div>

          <div className="contact-card">
            <div className="contact-card-header">
              <span className="contact-card-icon" aria-hidden="true">📍</span>
              <div>
                <h3>INFINIA VENTURA FZ LLC.</h3>
                <p>RAS AL KAIMAH, UAE.</p>
              </div>
            </div>
            <p>
              Email :{' '}
              <a href="mailto:contact@thetruedivinity.com" className="contact-email">
                contact@thetruedivinity.com
              </a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
