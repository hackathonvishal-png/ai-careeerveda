import {BRAND_LOGO_URL} from "../config/brand";

// The lockup renders in the navbar, the mobile menu and the footer. It lives in
// one component because brand.js already warns what happens otherwise: a mark
// updated in two of the three places is how these drift apart.
//
// No <span> anywhere — see the comment at the top of brand-wordmark.css.
export default function BrandLockup({stacked = false}) {
  return (
    <img
      className={`brand-mark${stacked ? " brand-mark--stacked" : ""}`}
      src={BRAND_LOGO_URL}
      alt="CareerVeda — Learn. Analyze. Lead."
      width={600}
      height={230}
      decoding="async"
    />
  );
}
