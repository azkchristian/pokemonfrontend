import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="hud-footer" role="contentinfo">
      <p>© {new Date().getFullYear()} PokéPC</p>
      <Link to="/about" aria-label="À propos">À propos</Link>
    </footer>
  );
};

export default Footer;
