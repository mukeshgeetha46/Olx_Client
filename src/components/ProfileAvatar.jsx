import { useState } from 'react';
import { mediaUrl } from '../api/http.js';

export default function ProfileAvatar({ user, className = '' }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const photo = user.avatarUrl;
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join('').toLocaleUpperCase();

  return (
    <span className={`account-avatar ${className}`} aria-hidden="true">
      {photo && photo !== failedUrl
        ? <img src={mediaUrl(photo)} alt="" onError={() => setFailedUrl(photo)} />
        : initials}
    </span>
  );
}
