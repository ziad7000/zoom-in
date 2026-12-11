import React from 'react';

export function JobCardSkeleton() {
  return (
    <div className="zi-surface-padded" aria-hidden="true">
      <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
        <div className="zi-skeleton" style={{ width: 42, height: 42, flexShrink: 0 }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="zi-skeleton" style={{ width: '64%', height: 18 }} />
          <div className="zi-skeleton" style={{ width: '38%', height: 14 }} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: '1rem', flexWrap: 'wrap' }}>
        <div className="zi-skeleton" style={{ width: 76, height: 24 }} />
        <div className="zi-skeleton" style={{ width: 92, height: 24 }} />
        <div className="zi-skeleton" style={{ width: 84, height: 24 }} />
      </div>
      <div style={{ display: 'flex', gap: 6, marginTop: '0.85rem' }}>
        <div className="zi-skeleton" style={{ width: 58, height: 22 }} />
        <div className="zi-skeleton" style={{ width: 68, height: 22 }} />
        <div className="zi-skeleton" style={{ width: 52, height: 22 }} />
      </div>
    </div>
  );
}

export function JobGridSkeleton({ count = 6 }) {
  return (
    <div className="zi-jobs-grid" aria-label="Loading openings">
      {Array.from({ length: count }).map((_, i) => (
        <JobCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="zi-table-wrap" aria-label="Loading table data">
      <table className="zi-table">
        <thead>
          <tr>
            {Array.from({ length: cols }).map((_, c) => (
              <th key={c}>
                <div className="zi-skeleton" style={{ width: 72, height: 12 }} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r}>
              {Array.from({ length: cols }).map((_, c) => (
                <td key={c}>
                  <div className="zi-skeleton" style={{ width: c === 0 ? '78%' : '56%', height: 16 }} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="zi-container-reading zi-page" aria-label="Loading details">
      <div className="zi-skeleton" style={{ width: 140, height: 20, marginBottom: '1.25rem' }} />
      <div className="zi-surface-padded">
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div className="zi-skeleton" style={{ width: 54, height: 54 }} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="zi-skeleton" style={{ width: '58%', height: 26 }} />
            <div className="zi-skeleton" style={{ width: '32%', height: 16 }} />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="zi-skeleton" style={{ width: '100%', height: 15 }} />
          <div className="zi-skeleton" style={{ width: '94%', height: 15 }} />
          <div className="zi-skeleton" style={{ width: '80%', height: 15 }} />
        </div>
      </div>
    </div>
  );
}

export default JobCardSkeleton;
