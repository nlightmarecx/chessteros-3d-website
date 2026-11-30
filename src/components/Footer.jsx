import { Link, useLocation } from "react-router-dom";

import { socialLinks } from "../constants";

const Footer = () => {
  // DIYB: the dark contact page has its own social icons and no footer.
  if (useLocation().pathname.endsWith("/contact")) return null;
  return (
    <footer className='footer font-poppins'>
      <hr className='border-slate-200' />

      <div className='footer-container'>
        <p>
          © 2026 <strong>DIYB Studio</strong> · Luka Bagdavadze
        </p>

        <div className='flex gap-3 justify-center items-center'>
          {socialLinks.map((link) => (
            <Link key={link.name} to={link.link} target='_blank'>
              <img
                src={link.iconUrl}
                alt={link.name}
                className='w-6 h-6 object-contain'
              />
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
