import {useRef, useState} from "react";
import {PageHero, SectionHeading} from "../components/PageShell";
import {Reveal, StaggerGroup, StaggerItem} from "../components/motionPrimitives";
import {useContentList} from "../hooks/useContent";
import {programCatalog} from "../data/programCatalog";
import {adaptProgram} from "../lib/contentAdapters";
import {submitLead} from "../lib/publicApi";
import {leadTrackingPayload, trackAdsConversion, trackFormStart} from "../lib/analytics";
import {useTurnstile} from "../lib/useTurnstile";
import "./hire-from-us.css";

// Same choices as HIRING_POSITIONS / RECRUITMENT_MODES in backend/src/models/Lead.js.
const POSITIONS = ["1-5", "6-15", "16-30", "Other"];
const MODES = ["On-campus Interview", "Virtual Interview", "Internship placement", "Direct Hire"];

const HIRING_EMAIL = "Info@careerveda.in";

// A prefilled draft to us, so the employer can add anything the form didn't
// cover. Three ways to open it, because a bare mailto: does nothing on the many
// machines with no desktop mail app set up — most people use webmail.
const composeLinks = (values) => {
  const subject = `Hiring enquiry — ${values.organization}`;
  const body = [
    "Hi CareerVeda team,",
    "",
    `We'd like to hire from your ${values.program} program.`,
    "",
    `Organization: ${values.organization}`,
    `Contact person: ${values.name}`,
    `Phone: ${values.mobile}`,
    `Positions: ${values.positions}`,
    `Recruitment mode: ${values.recruitmentMode}`,
    values.message ? `Comments: ${values.message}` : "",
    "",
    "",
  ].join("\n");
  const to = encodeURIComponent(HIRING_EMAIL);
  const su = encodeURIComponent(subject);
  const bd = encodeURIComponent(body);
  return {
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${su}&body=${bd}`,
    outlook: `https://outlook.office.com/mail/deeplink/compose?to=${to}&subject=${su}&body=${bd}`,
    mailto: `mailto:${HIRING_EMAIL}?subject=${su}&body=${bd}`,
  };
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE_PATTERN = /^(\+?91)?[6-9]\d{9}$/;

const EMPTY = {
  organization: "",
  name: "",
  email: "",
  mobile: "",
  program: "",
  positions: "",
  recruitmentMode: "",
  message: "",
  company: "", // honeypot — see EnrollPage
};

const validate = (values) => {
  const errors = {};
  if (!values.organization.trim()) errors.organization = "Please enter your organization name.";
  if (!values.name.trim()) errors.name = "Please enter the contact person's name.";
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "Please enter a valid email.";
  if (!MOBILE_PATTERN.test(values.mobile.replace(/[-\s]/g, ""))) {
    errors.mobile = "Please enter a valid mobile number.";
  }
  if (!values.program) errors.program = "Please choose a program.";
  if (!values.positions) errors.positions = "Please choose one.";
  if (!values.recruitmentMode) errors.recruitmentMode = "Please choose one.";
  return errors;
};

const steps = [
  [
    "Share your requirements",
    "Tell us your organization details, the program you want to recruit from and how many positions you need to fill.",
  ],
  [
    "We shortlist candidates",
    "Our placement team matches your requirements with learners trained through live projects and mentor-led sessions.",
  ],
  [
    "Interview your way",
    "Choose an on-campus interview, a virtual interview, an internship placement or a direct hire.",
  ],
  [
    "Hire with confidence",
    "We coordinate the next steps with you and the shortlisted candidates until the role is filled.",
  ],
];

const HireFromUsPage = () => {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [message, setMessage] = useState("");
  const [mailLinks, setMailLinks] = useState(null);
  const captcha = useTurnstile();
  const formStarted = useRef(false);

  const {items: programs} = useContentList("programs", {
    fallback: programCatalog,
    adapt: adaptProgram,
  });

  const update = (event) => {
    const {name, value} = event.target;
    if (!formStarted.current && name !== "company" && String(value).trim()) {
      formStarted.current = true;
      trackFormStart({
        formType: "hiring",
        source: "hire-from-us-page",
        program: name === "program" ? value : values.program,
      });
    }
    setValues((current) => ({...current, [name]: value}));
    setErrors((current) => ({...current, [name]: undefined}));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus("error");
      setMessage("Please fix the highlighted fields.");
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const result = await submitLead({
        ...values,
        ...leadTrackingPayload(),
        type: "hiring",
        source: "hire-from-us-page",
        consent: true,
        sourcePage: window.location.pathname,
        turnstileToken: captcha.token,
      });
      captcha.reset(); // tokens are single-use

      if (!result.ok) {
        if (result.errors) setErrors(result.errors);
        setStatus("error");
        setMessage(result.message);
        return;
      }

      setMailLinks(composeLinks(values));
      trackAdsConversion({type: "hiring", source: "hire-from-us-page"});
      setStatus("success");
      setMessage("Thank you! Our placement team will contact you shortly. A copy has been sent to your email.");
      setValues(EMPTY);
      formStarted.current = false;
    } catch {
      captcha.reset();
      setStatus("error");
      setMessage("We couldn't reach the server. Please check your connection and try again.");
    }
  };

  const resetForm = () => {
    setMailLinks(null);
    setStatus("idle");
    setMessage("");
    setErrors({});
  };

  const field = (name, label, props = {}) => (
    <label className="form-field">
      {label}
      <input
        name={name}
        value={values[name]}
        onChange={update}
        aria-invalid={Boolean(errors[name])}
        required
        {...props}
      />
      {errors[name] && <small className="field-error">{errors[name]}</small>}
    </label>
  );

  const choices = (name, legend, options) => (
    <fieldset className="hire-choice-group" aria-invalid={Boolean(errors[name])}>
      <legend>{legend}</legend>
      <div className="hire-chips">
        {options.map((option) => (
          <label key={option} className="hire-chip">
            <input
              type="radio"
              name={name}
              value={option}
              checked={values[name] === option}
              onChange={update}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
      {errors[name] && <small className="field-error">{errors[name]}</small>}
    </fieldset>
  );

  return (
    <main className="spline-page page-shell">
      <PageHero
        eyebrow="Hire From Us"
        title={<>Build your team with <span className="accent">CareerVeda talent</span></>}
        lead="Share your organization details and the program you'd like to recruit candidates from."
      />

      <section className="page-section">
        <div className="ps-inner">
          <div className="page-split">
            <StaggerGroup>
              <SectionHeading
                label="Hiring with us"
                title="From your requirement to your next teammate"
              >
                Tell us what your team needs and our placement team will take it from there.
              </SectionHeading>
              {steps.map(([title, body], i) => (
                <StaggerItem className="contact-line" key={title}>
                  <span className="ic" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <strong>{title}</strong>
                    <span>{body}</span>
                  </span>
                </StaggerItem>
              ))}
            </StaggerGroup>

            <Reveal as="form" className="page-form hire-page-form" amount={0.15} onSubmit={handleSubmit} noValidate>
              <h3>Share your hiring enquiry</h3>
              <p className="hire-page-form__intro">
                Tell us what role you are hiring for and we&apos;ll connect you with suitable CareerVeda talent.
              </p>

              {status === "success" ? (
                <div className="hire-success" role="status">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M7.5 12.5l3 3 6-6" />
                  </svg>
                  <p>{message}</p>
                  <p className="hire-mail-label">Want to add more? Email us your requirements:</p>
                  <div className="hire-mail-options">
                    <a className="page-btn page-btn--primary" href={mailLinks.gmail} target="_blank" rel="noopener noreferrer">
                      Gmail
                    </a>
                    <a className="page-btn page-btn--primary" href={mailLinks.outlook} target="_blank" rel="noopener noreferrer">
                      Outlook
                    </a>
                    <a className="page-btn page-btn--ghost" href={mailLinks.mailto}>
                      Mail app
                    </a>
                  </div>
                  <p className="hire-mail-label">
                    Or write to <a href={`mailto:${HIRING_EMAIL}`}>{HIRING_EMAIL}</a>
                  </p>
                  <div className="page-hero__actions">
                    <button type="button" className="page-btn page-btn--ghost" onClick={resetForm}>
                      Send another enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="form-grid">
                    {field("organization", "Organization Name", {autoComplete: "organization"})}
                    {field("name", "Contact Person Name", {autoComplete: "name"})}
                    {field("email", "Email Address", {type: "email", autoComplete: "email"})}
                    {field("mobile", "Phone Number", {
                      type: "tel",
                      autoComplete: "tel",
                      placeholder: "+91 98765 43210",
                    })}

                    <label className="form-field full">
                      Which program are you interested in hiring from?
                      <select
                        name="program"
                        value={values.program}
                        onChange={update}
                        aria-invalid={Boolean(errors.program)}
                        required
                      >
                        <option value="" disabled>Select a program</option>
                        {programs.map(({id, title}) => (
                          <option key={id} value={title}>{title}</option>
                        ))}
                      </select>
                      {errors.program && <small className="field-error">{errors.program}</small>}
                    </label>
                  </div>

                  {choices("positions", "How many positions are you looking to fill?", POSITIONS)}
                  {choices("recruitmentMode", "Preferred recruitment mode", MODES)}

                  <label className="form-field" style={{marginTop: 20}}>
                    Additional Requirements or Comments
                    <textarea name="message" rows={3} value={values.message} onChange={update} />
                  </label>

                  {/* Honeypot, as in EnrollPage. Bots that fill it in are dropped. */}
                  <input
                    type="text"
                    name="company"
                    value={values.company}
                    onChange={update}
                    className="hire-honeypot"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                  />

                  {captcha.widget}

                  <div className="page-hero__actions">
                    <button type="submit" className="page-btn page-btn--primary" disabled={status === "submitting"}>
                      {status === "submitting" ? "Submitting…" : "Submit Enquiry"}
                    </button>
                  </div>

                  <p className="hire-consent">
                    By submitting, you agree to be contacted about your enquiry and to our{" "}
                    <a href="/privacy-policy">Privacy Policy</a>.
                  </p>

                  {message && (
                    <p className={`hire-status hire-status--${status}`} role="status" aria-live="polite">
                      {message}
                    </p>
                  )}
                </>
              )}
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
};

export default HireFromUsPage;
