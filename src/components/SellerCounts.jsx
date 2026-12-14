import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function SellerCounts({ profile, link = false }) {
  const { t, language } = useLanguage();
  const number = new Intl.NumberFormat(language);
  return (
    <div className="account-social-counts">
      {['followers', 'following'].map((key) => {
        const label = <><strong>{number.format(profile[key])}</strong> {t(key === 'followers' ? 'Followers' : 'Following')}</>;
        return link ? <Link className="stitch-link" key={key} to={`/profile/${key}`}>{label}</Link> : <span key={key}>{label}</span>;
      })}
    </div>
  );
}
