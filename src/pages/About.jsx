import {
  VerticalTimeline,
  VerticalTimelineElement,
} from "react-vertical-timeline-component";

import { CTA } from "../components";
import {
  education,
  experiences,
  GITHUB_URL,
  COMPANY_LINKEDIN_URL,
  projects,
  skillGroups,
} from "../constants";

import "react-vertical-timeline-component/style.min.css";

const About = () => {
  return (
    <section className="max-container">
      <h1 className="head-text">
        Aloha, we&apos;re{" "}
        <span className="blue-gradient_text font-semibold drop-shadow">
          Door Inside Your Brain Studio
        </span>
      </h1>

      <div className="mt-5 flex flex-col gap-3 text-slate-500">
        <p>
          We&apos;re a non-profit creative studio from Tbilisi. We turn physical
          objects into stories: hand-cast chess pieces, smart toys with NFC
          tags, and interactive 3D web experiences.
        </p>
        <p className="flex gap-4 font-medium">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            GitHub
          </a>
          <a
            href={COMPANY_LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            LinkedIn
          </a>
        </p>
      </div>

      <h2 className="mt-16 font-poppins text-2xl font-semibold sm:text-3xl">
        Founder: <span className="blue-gradient_text">Luka Bagdavadze</span>
      </h2>

      <div className="py-10 flex flex-col">
        <h3 className="subhead-text">Skills</h3>

        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          {skillGroups.map((group) => (
            <div key={group.title}>
              <h4 className="font-poppins font-semibold text-black-500">
                {group.title}
              </h4>
              <ul className="mt-3 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-600 shadow-card"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="py-16">
        <h3 className="subhead-text">Experience</h3>
        <div className="mt-5 flex flex-col gap-3 text-slate-500">
          <p>
            Workshops, volunteering across Europe, teaching and proposal
            writing. Here&apos;s the rundown:
          </p>
        </div>

        <div className="mt-12 flex">
          <VerticalTimeline>
            {experiences.map((experience) => (
              <VerticalTimelineElement
                key={`${experience.date}-${experience.title}`}
                date={experience.date}
                iconStyle={{ background: experience.iconBg }}
                icon={
                  <div className="flex justify-center items-center w-full h-full font-poppins text-xs font-semibold text-black-500">
                    {experience.date.slice(2, 4)}
                  </div>
                }
                contentStyle={{
                  borderBottom: "8px",
                  borderStyle: "solid",
                  borderBottomColor: experience.iconBg,
                  boxShadow: "none",
                }}
              >
                <div>
                  <h3 className="text-black text-xl font-poppins font-semibold">
                    {experience.title}
                  </h3>
                  <p
                    className="text-black-500 font-medium text-base"
                    style={{ margin: 0 }}
                  >
                    {experience.company_name}
                  </p>
                </div>

                <ul className="my-5 list-disc ml-5 space-y-2">
                  {experience.points.map((point) => (
                    <li
                      key={point}
                      className="text-black-500/50 font-normal pl-1 text-sm"
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              </VerticalTimelineElement>
            ))}
          </VerticalTimeline>
        </div>
      </div>

      <div className="pb-16">
        <h3 className="subhead-text">Projects</h3>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {projects.map((project) => (
            <div
              key={project.name}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-card"
            >
              <h4 className="font-poppins text-lg font-semibold">
                {project.name}
              </h4>
              <p className="mt-2 text-sm text-slate-500">
                {project.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="pb-16 text-slate-500">
        <h3 className="subhead-text text-black">Education</h3>
        <ul className="mt-5 space-y-2">
          <li>{education.degree}</li>
          <li>
            <span className="font-medium text-black-500">Certifications: </span>
            {education.certifications}
          </li>
          <li>
            <span className="font-medium text-black-500">Languages: </span>
            {education.languages}
          </li>
          <li>
            <span className="font-medium text-black-500">Fun facts: </span>
            {education.funFacts.join(" · ")}
          </li>
        </ul>
      </div>

      <hr className="border-slate-200" />

      <CTA text="Want to build something together?" className="py-16" />
    </section>
  );
};

export default About;
