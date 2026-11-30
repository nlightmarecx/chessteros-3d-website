import { Link } from "react-router-dom";

import { arrow } from "../assets/icons";
import CTA from "./CTA";
import { VISITOR_NAME_KEY } from "../constants/social";

// The name typed on the landing page, if any (plain text; React escapes it).
const visitorName = () => {
  try {
    return window.sessionStorage.getItem(VISITOR_NAME_KEY) || "";
  } catch {
    return "";
  }
};

const HomeInfo = ({ currentStage }) => {
  if (currentStage === 1) {
    const name = visitorName();
    return (
      <h1 className='sm:text-xl sm:leading-snug text-center neo-brutalism-blue py-4 px-8 text-white mx-5'>
        Welcome to the World of <span className='font-semibold mx-1 text-white'>DIYB</span>
        {name && <>, <span className='font-semibold'>{name}</span></>}
      </h1>
    );
  }

  if (currentStage === 2) {
    return (
      <div className='info-box'>
        <p className='font-medium sm:text-xl text-center'>
          Worked with many companies <br /> and picked up many skills along the way
        </p>

        <Link to='/about' className='neo-brutalism-white neo-btn'>
          Learn more
          <img src={arrow} alt='arrow' className='w-4 h-4 object-contain' />
        </Link>
      </div>
    );
  }

  if (currentStage === 3) {
    return (
      <div className='info-box'>
        <p className='font-medium text-center sm:text-xl'>
          Led multiple projects to success over the years. <br /> Curious about the impact?
        </p>

        <Link to='/projects' className='neo-brutalism-white neo-btn'>
          Visit my portfolio
          <img src={arrow} alt='arrow' className='w-4 h-4 object-contain' />
        </Link>
      </div>
    );
  }

  if (currentStage === 4) {
    return (
      <div className='info-box !pb-6'>
        {/* DIYB: the site-wide call to action in place of the dev prompt. */}
        <CTA tone='dark' />
      </div>
    );
  }

  return null;
};

export default HomeInfo;
