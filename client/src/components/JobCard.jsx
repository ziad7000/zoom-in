import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Briefcase, Focus } from 'lucide-react';
import CategoryBadge from './CategoryBadge';
import SaveJobButton from './SaveJobButton';
import { navigateWithTransition } from '../utils/viewTransition';

function formatJobType(type) {
  if (!type) return '';
  return type
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('-');
}

function JobCard({ job, index = 0, onSaveToggle = null }) {
  const navigate = useNavigate();
  const headerRef = useRef(null);

  const remaining = job.remainingSlots !== undefined ? job.remainingSlots : job.totalSlots;
  const isFilled = remaining === 0 || job.status === 'closed';
  const matchPercent =
    job.score !== undefined ? Math.min(100, Math.max(0, Math.round(job.score * 100))) : null;

  const openJob = () => {
    navigateWithTransition(navigate, `/jobs/${job._id}`, { sourceEl: headerRef.current });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openJob();
    }
  };

  return (
    <article
      className="zi-job-card zi-stagger-item"
      style={{ '--stagger-i': index }}
      onClick={openJob}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="link"
      aria-label={`${job.title} at ${job.company}`}
    >
      <div className="zi-job-card-top" ref={headerRef}>
        <div className="zi-job-card-company-wrap">
          <div className="zi-company-mark" aria-hidden="true">
            {job.company?.[0]?.toUpperCase() || 'Z'}
          </div>
          <div style={{ minWidth: 0 }}>
            <h3 className="zi-job-card-title">{job.title}</h3>
            <p className="zi-job-card-company">{job.company}</p>
          </div>
        </div>

        <div onClick={(e) => e.stopPropagation()}>
          <SaveJobButton jobId={job._id} initialSaved={job.isSaved} onToggle={onSaveToggle} />
        </div>
      </div>

      <div className="zi-job-card-meta">
        <CategoryBadge category={job.category} />

        {job.location && (
          <span className="zi-meta-chip">
            <MapPin size={13} strokeWidth={1.75} aria-hidden="true" />
            <span>{job.location}</span>
          </span>
        )}

        {job.type && (
          <span className="zi-meta-chip">
            <Briefcase size={13} strokeWidth={1.75} aria-hidden="true" />
            <span>{formatJobType(job.type)}</span>
          </span>
        )}

        {job.salary > 0 && (
          <span className="zi-meta-chip zi-meta-salary zi-tabular">
            ${Number(job.salary).toLocaleString()}/yr
          </span>
        )}

        <span className={`zi-pill ${isFilled ? 'zi-pill-danger' : 'zi-pill-open'} zi-tabular`}>
          <span className="zi-pill-dot" aria-hidden="true" />
          {isFilled ? 'Filled' : `${remaining} ${remaining === 1 ? 'slot' : 'slots'} open`}
        </span>
      </div>

      {Array.isArray(job.requirements) && job.requirements.length > 0 && (
        <div className="zi-job-card-skills">
          {job.requirements.slice(0, 4).map((req, i) => (
            <span key={`${req}-${i}`} className="zi-skill-tag">
              {req}
            </span>
          ))}
          {job.requirements.length > 4 && (
            <span className="zi-skill-tag zi-tabular">
              +{job.requirements.length - 4} more
            </span>
          )}
        </div>
      )}

      {matchPercent !== null && (
        <div className="zi-job-card-match">
          <div className="zi-match-row">
            <span className="zi-match-label">
              <Focus size={13} strokeWidth={1.75} aria-hidden="true" />
              AI skill match
            </span>
            <span className="zi-match-pct">{matchPercent}%</span>
          </div>
          <div className="zi-match-track" aria-hidden="true">
            <div
              className="zi-match-fill"
              style={{ transform: `scaleX(${matchPercent / 100})` }}
            />
          </div>
        </div>
      )}
    </article>
  );
}

export default JobCard;
