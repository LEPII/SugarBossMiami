import { useEffect } from "react";
import { Link } from "react-router-dom";
import "../style/pages/notfound.css";
import { useLanguage } from "../i18n/LanguageContext";

const NotFound = () => {
  const { t } = useLanguage();

  // Netlify serves the home page HTML for unknown URLs (status 200), so tell
  // Google not to index this URL, and drop the canonical so it doesn't point at a real page.
  useEffect(() => {
    document.title = t.notFound.pageTitle;
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    document.head.querySelector('link[rel="canonical"]')?.remove();
    return () => robots.remove();
  }, [t.notFound.pageTitle]);

  return (
    <section className="not-found-page">
      <h1 className="not-found-title">{t.notFound.title}</h1>
      <p className="not-found-text">{t.notFound.text}</p>
      <Link to="/" className="not-found-button btn btn--primary">
        {t.notFound.backHome}
      </Link>
    </section>
  );
};

export default NotFound;
