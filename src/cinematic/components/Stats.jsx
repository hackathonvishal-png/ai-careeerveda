import {useCinematic} from "../content";
import {SectionLabel} from "./Atmosphere";

export const StatisticsSection = () => {
  const {stats} = useCinematic();
  return (
    <section className="ga-stats" id="ga-stats">
      <div className="ga-stats-inner">
        <SectionLabel index="10">{stats.label}</SectionLabel>
        <div className="ga-stats-grid">
          {stats.items.map((s) => (
            <StatCell key={s.label} {...s} />
          ))}
        </div>
      </div>
    </section>
  );
};

const StatCell = ({value, suffix, label, note}) => {
  return (
    <div className="ga-stat" data-cursor>
      <span className="ga-stat-value">
        {value}
        <span className="ga-stat-suffix">{suffix}</span>
      </span>
      <span className="ga-stat-label">{label}</span>
      <span className="ga-stat-note">{note}</span>
      <span className="ga-stat-rule" aria-hidden="true" />
    </div>
  );
};

export default StatisticsSection;
