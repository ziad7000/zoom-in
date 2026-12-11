import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import ZoomInLogo from './ZoomInLogo';

const Footer = () => {
  return (
    <footer className="zi-footer">
      <div className="zi-container">
        <div className="zi-footer-grid">
          <div>
            <ZoomInLogo size="sm" />
            <p className="zi-footer-desc">
              ZoomIn brings engineering openings and candidate skills into sharp focus with
              AI skill extraction, vector matching, and atomic slot allocation.
            </p>
          </div>

          <div>
            <h3 className="zi-footer-heading">Platform</h3>
            <ul className="zi-footer-list">
              <li>
                <Link to="/jobs" className="zi-footer-link">Browse openings</Link>
              </li>
              <li>
                <Link to="/jobs/recommended" className="zi-footer-link">AI skill matches</Link>
              </li>
              <li>
                <Link to="/login" className="zi-footer-link">Sign in</Link>
              </li>
              <li>
                <Link to="/register" className="zi-footer-link">Get started</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="zi-footer-heading">Engineering</h3>
            <ul className="zi-footer-list">
              <li>
                <Link to="/project-info" className="zi-footer-link">System architecture</Link>
              </li>
              <li>
                <a
                  href="https://nexus-api-ullk.onrender.com/api/v1/docs"
                  target="_blank"
                  rel="noreferrer"
                  className="zi-footer-link"
                >
                  OpenAPI 3 reference
                  <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://nexus-api-ullk.onrender.com/health"
                  target="_blank"
                  rel="noreferrer"
                  className="zi-footer-link"
                >
                  API health monitor
                  <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/ziad7000/nexus"
                  target="_blank"
                  rel="noreferrer"
                  className="zi-footer-link"
                >
                  Source repository
                  <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="zi-footer-bottom">
          <p>
            © {new Date().getFullYear()} ZoomIn. Engineered by{' '}
            <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Ziad Islam</strong>. MIT License.
          </p>
          <div className="zi-footer-stack" aria-label="Technology stack">
            <span className="zi-footer-chip">React 19</span>
            <span className="zi-footer-chip">Node 22</span>
            <span className="zi-footer-chip">Express 5</span>
            <span className="zi-footer-chip">MongoDB 7</span>
            <span className="zi-footer-chip">Hugging Face</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
