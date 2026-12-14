import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiErrorMessage } from '../api/http.js';
import { socialApi } from '../api/social.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import { useToast } from '../hooks/useToast.js';

export function FollowButton({ profile, onChange }) {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const showToast = useToast();
  const [choice, setChoice] = useState(null);
  const [pending, setPending] = useState(false);
  const following = choice ?? profile.isFollowing;

  if (loading || user?.id === profile.id) return null;
  if (!user) return <Link className="button-secondary stitch-seller-follow" to="/login" state={{ from: location }}>{t('Follow')}</Link>;

  async function toggle() {
    setPending(true);
    try {
      const save = following ? socialApi.unfollow : socialApi.follow;
      const { isFollowing } = await save(profile.id);
      setChoice(isFollowing);
      onChange?.(isFollowing);
    } catch (error) {
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    } finally {
      setPending(false);
    }
  }

  return (
    <button type="button" className="button-secondary stitch-seller-follow" aria-label={t(following ? 'Unfollow seller' : 'Follow seller')}
      aria-pressed={following} disabled={pending} onClick={toggle}>
      {t(following ? 'Following' : 'Follow')}
    </button>
  );
}

export default function FollowSeller({ sellerId }) {
  const { user } = useAuth();
  const { data } = useMarketplaceQuery(socialApi.profile, sellerId, user?.id ?? 0);
  return data ? <FollowButton profile={data} /> : null;
}
