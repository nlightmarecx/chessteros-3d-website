import { useState } from "react";

import SocialIcons from "../components/SocialIcons";

// Contact form, styled after Luka's "Sign-Up Form" (The Odin Project):
// a dark card with a glowing cyan border, fieldsets with cyan legends and a
// cyan button that turns green on hover.
//
// Messages are sent with Web3Forms (https://web3forms.com). The access key is
// public by design (it only allows sending to the inbox it was created for)
// and comes from VITE_WEB3FORMS_KEY at build time (repo variable
// WEB3FORMS_KEY in GitHub Actions). Without it the form explains that it's
// being set up and can't be submitted.

const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY;
const LINKEDIN = "https://www.linkedin.com/company/103666551";

const inputClass =
  "mt-1.5 w-full rounded-[3px] border border-cyan-400/30 bg-transparent px-3 py-2.5 font-medium text-white placeholder:text-white/[0.35] focus:border-cyan-300/80 focus:outline-none focus:ring-1 focus:ring-cyan-300/50";
const inputFill = {
  backgroundImage:
    "radial-gradient(rgba(65, 105, 225, 0.05), rgba(65, 105, 225, 0.24))",
};

const Fieldset = ({ legend, children }) => (
  <fieldset className="mb-5 rounded-lg border border-cyan-400/[0.35] bg-black/[0.85] px-4 pb-4 pt-1 sm:px-5">
    <legend className="px-1 text-lg font-semibold text-cyan-400/70">
      {legend}
    </legend>
    {children}
  </fieldset>
);

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [honeypot, setHoneypot] = useState(false);
  // idle | sending | sent | error
  const [status, setStatus] = useState("idle");

  const onChange = ({ target: { name, value } }) =>
    setForm((f) => ({ ...f, [name]: value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!WEB3FORMS_KEY || status === "sending") return;
    // Bots tick hidden boxes; pretend it worked and send nothing.
    if (honeypot) {
      setStatus("sent");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          name: form.name,
          email: form.email,
          message: form.message,
          subject: "New message from doorinsideyourbrain.com",
          from_name: "DIYB website",
          botcheck: false,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error(data.message);
      setStatus("sent");
      setForm({ name: "", email: "", message: "" });
    } catch {
      setStatus("error");
    }
  };

  return (
    <section
      className="relative min-h-screen bg-black bg-cover bg-center px-5 sm:bg-fixed pb-16 pt-28 font-poppins text-white sm:px-10"
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.55)), url(${import.meta.env.BASE_URL}space-background.jpg)`,
      }}
    >
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col-reverse items-center gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="text-center sm:text-left">
            <h1
              className="text-4xl font-bold sm:text-5xl"
              style={{ textShadow: "0 0 1px cyan, 0 0 22px royalblue" }}
            >
              Let&apos;s create something
            </h1>
            <p className="mt-2 text-sm uppercase tracking-[0.2em] text-cyan-300/80">
              Door Inside Your Brain Studio
            </p>
          </div>
          <SocialIcons className="sm:pt-3" size={20} />
        </div>

        <div className="mt-10 rounded-lg border-2 border-[rgba(0,255,255,0.65)] bg-black/40 p-4 shadow-[0_0_7.5px_4px_royalblue] backdrop-blur-[2px] sm:p-6">
          {!WEB3FORMS_KEY && (
            <p className="mb-5 rounded-lg border border-cyan-400/[0.35] bg-black/[0.85] p-4 text-white/[0.85]">
              Contact form is being set up, please reach us on{" "}
              <a
                href={LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-cyan-300 underline-offset-2 hover:underline"
              >
                LinkedIn
              </a>
              .
            </p>
          )}

          {status === "sent" ? (
            <div
              role="status"
              className="rounded-lg border border-cyan-400/[0.35] bg-black/[0.85] p-8 text-center text-lg"
            >
              Thank you! We&apos;ll get back to you soon.
            </div>
          ) : (
            <form onSubmit={onSubmit}>
              <Fieldset legend="About you">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-white/[0.85]">
                    Your name
                    <input
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={onChange}
                      className={inputClass}
                      style={inputFill}
                    />
                  </label>
                  <label className="block text-sm text-white/[0.85]">
                    Your email
                    <input
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={onChange}
                      className={inputClass}
                      style={inputFill}
                    />
                    <span className="mt-1 block text-xs text-white/[0.45]">
                      So we can reply to you.
                    </span>
                  </label>
                </div>
              </Fieldset>

              <Fieldset legend="Your message">
                <label className="block text-sm text-white/[0.85]">
                  <span className="sr-only">Your message</span>
                  <textarea
                    name="message"
                    required
                    rows={6}
                    value={form.message}
                    onChange={onChange}
                    className={`${inputClass} resize-y`}
                    style={inputFill}
                  />
                </label>
              </Fieldset>

              {/* Honeypot: hidden from people, filled in by spam bots. */}
              <input
                type="checkbox"
                name="botcheck"
                tabIndex={-1}
                autoComplete="off"
                checked={honeypot}
                onChange={(e) => setHoneypot(e.target.checked)}
                className="hidden"
                aria-hidden="true"
              />

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={!WEB3FORMS_KEY || status === "sending"}
                  className="contact-send min-h-[44px] rounded px-6 py-2 font-bold"
                >
                  {status === "sending" ? "Sending…" : "Send message"}
                </button>
                {status === "error" && (
                  <p role="alert" className="text-sm text-red-300">
                    Sorry, that didn&apos;t go through. Please try again, or
                    reach us on{" "}
                    <a
                      href={LINKEDIN}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      LinkedIn
                    </a>
                    .
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default Contact;
