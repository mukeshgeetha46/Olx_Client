import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { socialApi } from '../api/social.js';
import { FollowButton } from '../components/FollowSeller.jsx';
import ProfileAvatar from '../components/ProfileAvatar.jsx';
import SellerCounts from '../components/SellerCounts.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import { AccountHeading } from './Account.jsx';

function SellerCard({ profile }) {
  const { t, language } = useLanguage();
  const [following, setFollowing] = useState(profile.isFollowing);
  const date = new Intl.DateTimeFormat(language === 'en' ? 'en-IN' : language, { month: 'short', year: 'numeric' });
  const followers = profile.followers + Number(following) - Number(profile.isFollowing);

  return (
    <section className="account-page account-narrow account-seller">
      <div className="account-card account-seller-card">
        <ProfileAvatar user={profile} />
        <h1>{profile.name}</h1>
        <p>{t('Member since {date}', { date: date.format(new Date(profile.createdAt)) })}</p>
        <SellerCounts profile={{ ...profile, followers }} />
        <FollowButton profile={profile} onChange={setFollowing} />
      </div>
    </section>
  );
}

export default function SellerProfile() {
  const { id } = useParams();
  const { user, loading: checkingUser } = useAuth();
  const { t } = useLanguage();
  const { data, loading, error } = useMarketplaceQuery(socialApi.profile, id, user?.id ?? 0);
  if (user?.id === Number(id)) return <Navigate to="/profile" replace />;
  if (loading || checkingUser) return <p role="status">{t('Loading profile…')}</p>;
  if (error) return <p role="alert">{error}</p>;
  return <SellerCard key={data.id} profile={data} />;
}

export function Connections({ followers }) {
  const { t } = useLanguage();
  const { data, loading, error } = useMarketplaceQuery(followers ? socialApi.followers : socialApi.following);
  return (
    <section className="account-page account-narrow">
      <AccountHeading title={t(followers ? 'Followers' : 'Following')} />
      {loading && <p role="status">{t('Loading profiles…')}</p>}
      {error && <p role="alert">{error}</p>}
      {data?.length > 0 && (
        <ul className="account-card account-connections">
          {data.map((user) => <li key={user.id}>
            <Link to={`/sellers/${user.id}`}><ProfileAvatar user={user} />{user.name}</Link>
          </li>)}
        </ul>
      )}
      {data?.length === 0 && <p className="account-card">{t(followers ? 'You have no followers yet.' : 'You aren’t following anyone yet.')}</p>}
    </section>
  );
}
