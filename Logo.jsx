import { Link } from 'react-router-dom';

export default function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Chirag Communication Online - Home">
      <img src="/logo.svg" alt="" width="40" height="40" />
      <span className="logo-text">
        <strong>Chirag</strong>
        <small>Communication Online</small>
      </span>
    </Link>
  );
}
