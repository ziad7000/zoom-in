import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ChevronLeft, ChevronRight, X } from 'lucide-react';
import JobCard from '../components/JobCard';
import CustomDropdown from '../components/CustomDropdown';
import ErrorAlert from '../components/ErrorAlert';
import EmptyState from '../components/EmptyState';
import { JobGridSkeleton } from '../components/Skeleton';
import api from '../services/api';

const CATEGORY_OPTIONS = [
  { value: '', label: 'All domains' },
  { value: 'Backend', label: 'Backend' },
  { value: 'Frontend', label: 'Frontend' },
  { value: 'AI/ML', label: 'AI/ML' },
  { value: 'DevOps', label: 'DevOps' },
  { value: 'Data Engineering', label: 'Data Engineering' },
  { value: 'Other', label: 'Other' }
];

const TYPE_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'internship', label: 'Internship' }
];

function JobListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(parseInt(searchParams.get('page'), 10) || 1);

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    location: searchParams.get('location') || '',
    type: searchParams.get('type') || '',
    category: searchParams.get('category') || ''
  });

  const [inputKeywords, setInputKeywords] = useState(searchParams.get('keyword') || '');
  const [inputLocation, setInputLocation] = useState(searchParams.get('location') || '');

  const fetchJobs = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (filters.keyword.trim()) params.append('keyword', filters.keyword.trim());
      if (filters.location.trim()) params.append('location', filters.location.trim());
      if (filters.type.trim()) params.append('type', filters.type.trim());
      if (filters.category.trim() && filters.category !== 'All') params.append('category', filters.category.trim());
      params.append('page', page);
      params.append('limit', 12);

      const response = await api.get(`/jobs?${params.toString()}`);
      const jobList = Array.isArray(response.data?.jobs) ? response.data.jobs : [];
      setJobs(jobList);
      setTotal(response.data?.total ?? jobList.length);
      setError('');

      const cleanParams = {};
      if (filters.keyword) cleanParams.keyword = filters.keyword;
      if (filters.location) cleanParams.location = filters.location;
      if (filters.type) cleanParams.type = filters.type;
      if (filters.category && filters.category !== 'All') cleanParams.category = filters.category;
      if (page > 1) cleanParams.page = String(page);
      setSearchParams(cleanParams, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to fetch open roles.');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [filters, page, setSearchParams]);

  useEffect(() => {
    Promise.resolve().then(() => fetchJobs());
  }, [fetchJobs]);

  const handleDropdownChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters((prev) => ({
      ...prev,
      keyword: inputKeywords,
      location: inputLocation
    }));
    setPage(1);
  };

  const handleResetFilters = () => {
    setInputKeywords('');
    setInputLocation('');
    setFilters({ keyword: '', location: '', type: '', category: '' });
    setPage(1);
  };

  const hasFilters = Boolean(filters.keyword || filters.location || filters.type || filters.category);
  const totalPages = Math.max(1, Math.ceil(total / 12));

  return (
    <div className="zi-page">
      <div className="zi-container">
        <div className="zi-page-header">
          <div>
            <h1 className="zi-page-title">Open positions</h1>
            <p className="zi-page-subtitle zi-tabular">
              {loading
                ? 'Loading open roles...'
                : `${total} verified ${total === 1 ? 'opening' : 'openings'} with live slot capacity`}
            </p>
          </div>
          {hasFilters && (
            <button type="button" className="zi-btn zi-btn-sm zi-btn-secondary" onClick={handleResetFilters}>
              <X size={14} strokeWidth={1.75} aria-hidden="true" />
              Reset filters
            </button>
          )}
        </div>

        <form onSubmit={handleSearch} className="zi-toolbar" role="search" aria-label="Filter openings">
          <div className="zi-field zi-toolbar-grow">
            <label htmlFor="jobs-keyword" className="zi-label">Keyword or skill</label>
            <input
              id="jobs-keyword"
              className="zi-input"
              type="text"
              placeholder="Title, skill, or company"
              value={inputKeywords}
              onChange={(e) => setInputKeywords(e.target.value)}
            />
          </div>

          <div className="zi-field zi-toolbar-grow">
            <label htmlFor="jobs-location" className="zi-label">Location</label>
            <input
              id="jobs-location"
              className="zi-input"
              type="text"
              placeholder="City or Remote"
              value={inputLocation}
              onChange={(e) => setInputLocation(e.target.value)}
            />
          </div>

          <div className="zi-toolbar-fixed">
            <CustomDropdown
              id="jobs-category"
              label="Domain"
              options={CATEGORY_OPTIONS}
              value={filters.category}
              onChange={(e) => handleDropdownChange('category', e.target.value)}
              placeholder="All domains"
            />
          </div>

          <div className="zi-toolbar-fixed">
            <CustomDropdown
              id="jobs-type"
              label="Employment"
              options={TYPE_OPTIONS}
              value={filters.type}
              onChange={(e) => handleDropdownChange('type', e.target.value)}
              placeholder="All types"
            />
          </div>

          <button type="submit" className="zi-btn zi-btn-primary">
            <Search size={16} strokeWidth={1.75} aria-hidden="true" />
            Search
          </button>
        </form>

        <ErrorAlert message={error} onRetry={() => { setLoading(true); fetchJobs(); }} />

        {loading ? (
          <JobGridSkeleton count={6} />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No positions match these criteria"
            description="Adjust your keywords, location, or domain filter to view all open roles."
            action={
              hasFilters && (
                <button type="button" className="zi-btn zi-btn-primary" onClick={handleResetFilters}>
                  Clear filters
                </button>
              )
            }
          />
        ) : (
          <>
            <div className="zi-jobs-grid">
              {jobs.map((job, idx) => (
                <JobCard key={job._id} job={job} index={idx} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="zi-pagination">
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }} className="zi-tabular">
                  Page {page} of {totalPages}
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="zi-btn zi-btn-sm zi-btn-secondary"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft size={15} strokeWidth={1.75} aria-hidden="true" />
                    Previous
                  </button>
                  <button
                    type="button"
                    className="zi-btn zi-btn-sm zi-btn-secondary"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                    <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default JobListPage;
