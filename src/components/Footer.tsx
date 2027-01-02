import './footer.css';

const GITHUB_URL = 'https://github.com/edina96/BackLit';

export default function Footer() {
  const toTop = () => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
  };

  return (
    <>
      <div className="to-top-row">
        <button type="button" className="to-top" onClick={toTop}>
          Back to top <span className="to-top-arrow" aria-hidden="true">↑</span>
        </button>
      </div>
      <footer className="site-footer">
        <div className="site-footer-row">
          <p>Copyright © 2026-2027 BackLit</p>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </footer>
    </>
  );
}
