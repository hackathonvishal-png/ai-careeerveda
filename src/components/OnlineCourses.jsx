import {Link} from "react-router-dom";

import {Reveal, StaggerGroup, StaggerItem} from "./motionPrimitives";
import {onlineCourses} from "../data/onlineCourses";
import "./online-courses.css";

// Certificate mark — inline so the section adds no icon-library weight to the
// entry chunk. Purely decorative; the text beside it carries the meaning.
const CertificateIcon = () => (
  <svg className="oc-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M12 3 4.5 6v5.2c0 4.4 3 8.2 7.5 9.8 4.5-1.6 7.5-5.4 7.5-9.8V6L12 3Z" />
    <path d="m8.6 12 2.2 2.2 4.6-4.6" />
  </svg>
);

/* The home page's certificate section.
 *
 * It sits after the press strip and before the consultation form, and it is
 * rendered eagerly rather than behind DeferUntilVisible on purpose. Googlebot
 * renders the page but does not scroll it the way a reader does, so a section
 * gated on intersection can be absent from what Google actually indexes. The
 * snapshot step in the build writes the same markup for non-JS crawlers; this
 * component staying in the tree is what keeps the two views consistent.
 */
const OnlineCourses = () => (
  <section
    id="online-courses"
    className="online-courses-section"
    aria-labelledby="online-courses-title"
  >
    <div className="oc-panel">
      <Reveal className="oc-head">
        <p className="oc-eyebrow">
          <CertificateIcon />
          Certified Online Learning
        </p>
        <h2 id="online-courses-title">Online Courses with Certificate</h2>
        <p className="oc-lead">
          Learn live online with industry mentors and earn a program certificate on
          completion. Every CareerVeda PG course combines hands-on projects, career
          support and a curriculum built around the skills employers are hiring for.
        </p>
      </Reveal>

      <StaggerGroup className="oc-grid" stagger={0.06}>
        {onlineCourses.map((course) => (
          <StaggerItem as="article" className="oc-card" key={course.id}>
            <div className="oc-card__top">
              <span className="oc-card__certificate">
                <CertificateIcon />
                Certificate
              </span>
              <span className="oc-card__duration">{course.duration}</span>
            </div>

            <h3 className="oc-card__title">{course.title}</h3>
            <p className="oc-card__subtitle">{course.subtitle}</p>
            <p className="oc-card__desc">{course.description}</p>

            <ul className="oc-card__meta">
              <li>{course.format}</li>
              <li>{course.certificate}</li>
            </ul>

            <Link
              className="oc-card__cta"
              to={`/programs/${course.id}`}
              aria-label={`Explore ${course.title}`}
            >
              Explore course
              <span aria-hidden="true">→</span>
            </Link>
          </StaggerItem>
        ))}
      </StaggerGroup>

      <Reveal className="oc-footer">
        <p>
          Not sure which course fits? Compare every online program and certificate
          track on the programs page, or speak to an admissions counsellor.
        </p>
        <Link className="oc-all" to="/programs">
          Browse all online courses with certificate
          <span aria-hidden="true">→</span>
        </Link>
      </Reveal>
    </div>
  </section>
);

export default OnlineCourses;
