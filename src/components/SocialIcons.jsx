import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
  FaYoutube,
} from "react-icons/fa";

import { SOCIAL_LINKS } from "../constants/social";

const ICONS = {
  facebook: FaFacebookF,
  instagram: FaInstagram,
  tiktok: FaTiktok,
  youtube: FaYoutube,
  linkedin: FaLinkedinIn,
};

// Small monochrome social icons (links from src/constants/social.js).
const SocialIcons = ({ className = "", size = 18 }) => (
  <ul className={`flex items-center gap-4 ${className}`}>
    {SOCIAL_LINKS.map(({ id, label, url }) => {
      const Icon = ICONS[id];
      return (
        <li key={id}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className="block text-white/60 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none"
          >
            <Icon style={{ width: size, height: size }} aria-hidden="true" />
          </a>
        </li>
      );
    })}
  </ul>
);

export default SocialIcons;
