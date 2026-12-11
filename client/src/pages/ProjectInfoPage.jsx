import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, RefreshCw, Activity } from 'lucide-react';
import api from '../services/api';

const PILLARS = [
  {
    code: 'AI MATCHING',
    title: 'Hugging Face NLP & Semantic Ranking',
    desc: 'Uses zero-shot domain classification (facebook/bart-large-mnli) with keyword fallback heuristics to classify new openings, extracts technical skills from candidate bios, and scores role alignment via cosine similarity.',
    stack: 'BART-MNLI · Bio Skill Extraction · Cosine Vector Ranking'
  },
  {
    code: 'CONCURRENCY',
    title: 'Atomic Condition-Based Slot Allocation',
    desc: 'Guarantees zero oversubscription during burst application traffic using atomic MongoDB findOneAndUpdate predicates (remainingSlots > 0) with compensation rollbacks on downstream errors.',
    stack: '25 parallel requests / 5 slots -> 5 created (201), 20 rejected (409)'
  },
  {
    code: 'DATA & AUTH',
    title: 'Stateless JWT RBAC & Versioned Migrations',
    desc: 'Enforces jobSeeker, recruiter, and admin boundaries via signed JWT claims and bcrypt password hashing, backed by MongoDB 7, Mongoose 9, and migrate-mongo schema migrations.',
    stack: 'Express 5 · Zod Validation · RFC 7807 Problem Details'
  },
  {
    code: 'DELIVERY',
    title: 'Multi-Stage Docker & Automated CI',
    desc: 'Builds lean Alpine images running as unprivileged USER node for the API and Nginx for the React 19 SPA, verified by GitHub Actions integration and race-condition stress suites.',
    stack: 'Node 22 LTS · Docker Multi-Stage · GitHub Actions CI'
  }
];

const ADRS = [
  {
    id: 'ADR-001',
    title: 'Decoupled Express Application and Server Lifecycle',
    summary: 'Separates app.js middleware and route definitions from server.js socket binding so Supertest executes in-memory HTTP integration tests with graceful SIGTERM shutdown.'
  },
  {
    id: 'ADR-002',
    title: 'Version-Controlled Database Migrations',
    summary: 'Uses migrate-mongo to apply compound unique indexes (user + job) deterministically across CI and production deployments before server boot.'
  },
  {
    id: 'ADR-003',
    title: 'Atomic Condition-Based Concurrency Control',
    summary: 'Replaces read-modify-write application checks with document-level atomic decrements so simultaneous submissions never exceed totalSlots.'
  },
  {
    id: 'ADR-004',
    title: 'RFC 7807 Problem Details Protocol',
    summary: 'Standardizes API error payloads (type, title, status, detail, code, invalidParams) for predictable client-side validation and error recovery.'
  }
];

export default function ProjectInfoPage() {
  const [healthData, setHealthData] = useState(null);
  const [latency, setLatency] = useState(null);
  const [loadingHealth, setLoadingHealth] = useState(true);
  const [healthError, setHealthError] = useState(false);

  const fetchHealth = async () => {
    const start = Date.now();
    const activeBase = api.defaults.baseURL.replace(/\/api\/v1\/?$/, '');
    try {
      const res = await api.get('/health', { baseURL: activeBase, timeout: 4000 });
      setLatency(Date.now() - start);
      setHealthData(res.data);
      setHealthError(false);
    } catch {
      try {
        const fallbackRes = await api.get('/health', {
          baseURL: 'https://nexus-api-ullk.onrender.com',
          timeout: 4000
        });
        setLatency(Date.now() - start);
        setHealthData(fallbackRes.data);
        setHealthError(false);
      } catch {
        setHealthError(true);
        setHealthData(null);
      }
    } finally {
      setLoadingHealth(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(() => fetchHealth());
  }, []);

  return (
    <div className="zi-page">
      <div className="zi-container">
        <Link to="/" className="zi-back-link">
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          Back to ZoomIn home
        </Link>

        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">ZoomIn System Architecture</h1>
            <p className="zi-page-subtitle">
              Engineering design, concurrency guarantees, and live runtime diagnostics authored by Ziad Islam.
            </p>
          </div>
          <a
            href="https://nexus-api-ullk.onrender.com/api/v1/docs"
            target="_blank"
            rel="noreferrer"
            className="zi-btn zi-btn-secondary"
          >
            OpenAPI 3.0 Docs
            <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>

        {/* Live Telemetry Band */}
        <section aria-label="Live service diagnostics" style={{ marginBottom: 'var(--space-10)' }}>
          <div className="zi-surface-padded">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 'var(--space-4)',
                flexWrap: 'wrap',
                marginBottom: 'var(--space-5)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Activity size={18} strokeWidth={1.75} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <div>
                  <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>Service health probe</h2>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                    Live check against the ZoomIn REST API /health endpoint
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="zi-btn zi-btn-sm zi-btn-secondary"
                onClick={() => { setLoadingHealth(true); fetchHealth(); }}
                disabled={loadingHealth}
              >
                <RefreshCw size={14} strokeWidth={1.75} aria-hidden="true" />
                {loadingHealth ? 'Pinging...' : 'Ping health'}
              </button>
            </div>

            <div className="zi-kpi-strip" style={{ marginBottom: 0 }}>
              <div className="zi-kpi-cell">
                <span className="zi-kpi-label">API status</span>
                <span className="zi-kpi-value zi-kpi-value-accent" style={{ fontSize: 'var(--text-lg)' }}>
                  {loadingHealth
                    ? 'Checking...'
                    : healthError
                      ? 'Offline (local)'
                      : healthData?.status === 'UP'
                        ? 'Operational'
                        : healthData?.status || 'Online'}
                </span>
              </div>
              <div className="zi-kpi-cell">
                <span className="zi-kpi-label">Database</span>
                <span className="zi-kpi-value" style={{ fontSize: 'var(--text-lg)' }}>
                  {loadingHealth
                    ? 'Checking...'
                    : healthData?.database?.status || (healthError ? 'Unreachable' : 'Connected')}
                </span>
              </div>
              <div className="zi-kpi-cell">
                <span className="zi-kpi-label">Round-trip latency</span>
                <span className="zi-kpi-value zi-mono" style={{ fontSize: 'var(--text-lg)' }}>
                  {loadingHealth ? '...' : latency !== null ? `${latency} ms` : 'N/A'}
                </span>
              </div>
              <div className="zi-kpi-cell">
                <span className="zi-kpi-label">Service version</span>
                <span className="zi-kpi-value zi-mono" style={{ fontSize: 'var(--text-lg)' }}>
                  {healthData?.version || '1.0.0'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Core System Pillars (2-column editorial spec list, not 3-card icon row) */}
        <section style={{ marginBottom: 'var(--space-12)' }}>
          <h2 className="zi-section-title" style={{ marginBottom: 'var(--space-5)' }}>
            Core engineering subsystems
          </h2>
          <div className="zi-jobs-grid">
            {PILLARS.map((item) => (
              <div key={item.code} className="zi-surface-padded" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <span className="zi-adr-code">{item.code}</span>
                <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>{item.title}</h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)' }}>
                  {item.desc}
                </p>
                <div
                  className="zi-mono"
                  style={{
                    marginTop: 'auto',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--text-muted)'
                  }}
                >
                  {item.stack}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Architecture Decision Records */}
        <section>
          <h2 className="zi-section-title" style={{ marginBottom: 'var(--space-5)' }}>
            Architecture decision records
          </h2>
          <div className="zi-adr-list">
            {ADRS.map((adr) => (
              <div key={adr.id} className="zi-adr-row">
                <span className="zi-adr-code">{adr.id}</span>
                <div>
                  <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>{adr.title}</h3>
                  <p style={{ marginTop: '0.35rem', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                    {adr.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
