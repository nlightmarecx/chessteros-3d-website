import { NavLink, useLocation } from "react-router-dom";

const Navbar = () => {
  // DIYB: the contact page is dark, so the links switch to light text there.
  const onDark = useLocation().pathname.endsWith("/contact");
  const idle = onDark ? "text-white/[0.85] hover:text-white" : "text-black";
  return (
    <header className='header'>
      <NavLink
        to='/'
        aria-label='DIYB home'
        className='w-12 h-12 rounded-lg bg-white flex items-center justify-center font-bold text-sm tracking-widest shadow-md text-blue-500'
      >
        DIYB
      </NavLink>
      <nav className='flex text-lg gap-7 font-medium'>
        <NavLink to='/about' className={({ isActive }) => isActive ? "text-blue-600" : idle }>
          About
        </NavLink>
        <NavLink to='/projects' className={({ isActive }) => isActive ? "text-blue-600" : idle}>
          Projects
        </NavLink>
      </nav>
    </header>
  );
};

export default Navbar;
