import ContactForm from "../components/ContactForm";
import "../style/pages/contactpage.css"
import { useLanguage } from "../i18n/LanguageContext";
import { usePageMeta } from "../seo/usePageMeta";

const Contact = () => {
  const { t } = useLanguage();
  usePageMeta({ ...t.seo.contact, path: "/contact" });
  return (
    <div className="contact-page-wrapper">
      <h1>{t.contact.title}</h1>
        <div className="contact-form-overlay">
          <ContactForm />
      </div>
    </div>
  );
};

export default Contact;
