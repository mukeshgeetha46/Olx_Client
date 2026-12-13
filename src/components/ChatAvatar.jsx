export default function ChatAvatar({ peer }) {
  const names = peer.name.trim().split(/\s+/);
  const initials = names.length > 1 ? `${names[0][0]}${names.at(-1)[0]}` : Array.from(names[0]).slice(0, 2).join('');

  return <span className={`stitch-chat-avatar stitch-chat-avatar-${peer.id % 3}`} aria-hidden="true">{initials.toUpperCase()}</span>;
}
