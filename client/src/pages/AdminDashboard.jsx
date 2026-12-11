import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import ErrorAlert from '../components/ErrorAlert';
import PermissionNotice from '../components/PermissionNotice';
import { TableSkeleton } from '../components/Skeleton';

function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(Boolean(isAuthenticated && user?.role === 'admin'));
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    try {
      const response = await api.get('/admin/stats');
      setStats(response.data.stats);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load platform overview metrics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      Promise.resolve().then(() => fetchStats());
    }
  }, [isAuthenticated, user?.role, fetchStats]);

  if (!isAuthenticated) {
    return <PermissionNotice mode="auth" title="Sign in to access Admin Overview" />;
  }

  if (user?.role !== 'admin') {
    return (
      <PermissionNotice
        mode="role"
        title="Administrator access required"
        description="Platform overview and moderation controls are restricted to admin accounts."
      />
    );
  }

  return (
    <div className="zi-page">
      <div className="zi-container">
        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">Admin overview</h1>
            <p className="zi-page-subtitle">
              Platform activity, recruiter verification queue, and governance controls for ZoomIn.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Link to="/admin/recruiters" className="zi-btn zi-btn-sm zi-btn-primary">
              Recruiter approvals
            </Link>
            <Link to="/admin/users" className="zi-btn zi-btn-sm zi-btn-secondary">
              Users
            </Link>
            <Link to="/admin/jobs" className="zi-btn zi-btn-sm zi-btn-secondary">
              Jobs
            </Link>
          </div>
        </div>

        <ErrorAlert message={error} onRetry={() => { setLoading(true); fetchStats(); }} />

        {loading ? (
          <TableSkeleton rows={4} cols={4} />
        ) : (
          <>
            {/* High-density KPI band with hairline dividers */}
            <div className="zi-kpi-strip">
              <div className="zi-kpi-cell">
                <span className="zi-kpi-label">Candidates</span>
                <span className="zi-kpi-value">{stats?.usersByRole?.jobSeeker ?? 0}</span>
              </div>
              <div className="zi-kpi-cell">
                <span className="zi-kpi-label">Recruiters</span>
                <span className="zi-kpi-value">{stats?.usersByRole?.recruiter ?? 0}</span>
              </div>
              <div className="zi-kpi-cell">
                <span className="zi-kpi-label">Open roles</span>
                <span className="zi-kpi-value zi-kpi-value-accent">{stats?.jobsByStatus?.open ?? 0}</span>
              </div>
              <div className="zi-kpi-cell">
                <span className="zi-kpi-label">Pending applications</span>
                <span className="zi-kpi-value">{stats?.appsByStatus?.pending ?? 0}</span>
              </div>
            </div>

            {/* Most Active Openings */}
            {Array.isArray(stats?.topJobs) && stats.topJobs.length > 0 && (
              <section style={{ marginBottom: 'var(--space-8)' }}>
                <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>
                  Most active openings
                </h2>
                <div className="zi-table-wrap">
                  <table className="zi-table">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Role</th>
                        <th>Company</th>
                        <th>Submissions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.topJobs.map((job, idx) => (
                        <tr key={`${job.title}-${idx}`}>
                          <td className="zi-mono" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                            #{idx + 1}
                          </td>
                          <td style={{ fontWeight: 600 }}>{job.title}</td>
                          <td style={{ color: 'var(--text-secondary)' }}>{job.company}</td>
                          <td className="zi-mono zi-tabular">{job.applicationCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Governance Directory (Hairline list, not 3-icon-card row) */}
            <section>
              <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>
                Governance modules
              </h2>
              <div className="zi-adr-list">
                <div className="zi-adr-row" style={{ alignItems: 'center', gridTemplateColumns: 'minmax(0, 1fr) auto' }}>
                  <div>
                    <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>User directory</h3>
                    <p style={{ marginTop: 2, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                      Audit registered candidates, recruiters, and admins; approve, revoke, or remove accounts.
                    </p>
                  </div>
                  <Link to="/admin/users" className="zi-btn zi-btn-sm zi-btn-secondary">
                    Manage users <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>

                <div className="zi-adr-row" style={{ alignItems: 'center', gridTemplateColumns: 'minmax(0, 1fr) auto' }}>
                  <div>
                    <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Recruiter verification queue</h3>
                    <p style={{ marginTop: 2, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                      Review pending employer signups before granting permission to publish openings.
                    </p>
                  </div>
                  <Link to="/admin/recruiters" className="zi-btn zi-btn-sm zi-btn-secondary">
                    Review queue <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>

                <div className="zi-adr-row" style={{ alignItems: 'center', gridTemplateColumns: 'minmax(0, 1fr) auto' }}>
                  <div>
                    <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>All platform openings</h3>
                    <p style={{ marginTop: 2, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                      Inspect open and closed roles across all employers and remove policy violations.
                    </p>
                  </div>
                  <Link to="/admin/jobs" className="zi-btn zi-btn-sm zi-btn-secondary">
                    Inspect jobs <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
