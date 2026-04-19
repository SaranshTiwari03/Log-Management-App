import React, { useEffect, useState } from 'react';

function Filters({ filters, searchTerm, onSearch, onFilter, onClear }) {
  const [localFilters, setLocalFilters] = useState({
    level: filters.level || '',
    resourceId: filters.resourceId || '',
    traceId: filters.traceId || '',
    spanId: filters.spanId || '',
    commit: filters.commit || '',
    parentResourceId: filters.parentResourceId || '',
    timestampStart: filters.timestampStart || '',
    timestampEnd: filters.timestampEnd || ''
  });

  useEffect(() => {
    setLocalFilters({
      level: filters.level || '',
      resourceId: filters.resourceId || '',
      traceId: filters.traceId || '',
      spanId: filters.spanId || '',
      commit: filters.commit || '',
      parentResourceId: filters.parentResourceId || '',
      timestampStart: filters.timestampStart || '',
      timestampEnd: filters.timestampEnd || ''
    });
  }, [filters]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...localFilters, [name]: value };
    setLocalFilters(updated);
    onFilter(updated);
  };

  const openDatePicker = (fieldId) => {
    const field = document.getElementById(fieldId);
    if (field) {
      field.focus();
      field.showPicker?.();
    }
  };

  return (
    <div className="card filters-card">
      <div className="filters-header">
        <div>
          <h2 className="filters-title">Search & filters</h2>
          <p className="filters-description">Find logs quickly using search terms and field filters.</p>
        </div>
        <button type="button" onClick={onClear} className="btn btn-secondary clear-btn">
          Clear Filters
        </button>
      </div>

      <div className="filter-group">
        <label className="filter-label" htmlFor="search-input">Search</label>
        <input
          id="search-input"
          type="text"
          placeholder="Search logs..."
          value={searchTerm}
          onChange={(e) => onSearch(e.target.value)}
          className="filter-input full-width"
        />
      </div>

      <div className="filters-grid">
        <div className="filter-group">
          <label className="filter-label" htmlFor="level-select">Level</label>
          <select
            id="level-select"
            name="level"
            value={localFilters.level}
            onChange={handleChange}
            className="filter-input"
          >
            <option value="">All Levels</option>
            <option value="error">Error</option>
            <option value="warn">Warn</option>
            <option value="info">Info</option>
            <option value="debug">Debug</option>
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label" htmlFor="resource-input">Resource ID</label>
          <input
            id="resource-input"
            type="text"
            name="resourceId"
            placeholder="Enter resource ID"
            value={localFilters.resourceId}
            onChange={handleChange}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label className="filter-label" htmlFor="trace-input">Trace ID</label>
          <input
            id="trace-input"
            type="text"
            name="traceId"
            placeholder="Enter trace ID"
            value={localFilters.traceId}
            onChange={handleChange}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label className="filter-label" htmlFor="span-input">Span ID</label>
          <input
            id="span-input"
            type="text"
            name="spanId"
            placeholder="Enter span ID"
            value={localFilters.spanId}
            onChange={handleChange}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label className="filter-label" htmlFor="commit-input">Commit</label>
          <input
            id="commit-input"
            type="text"
            name="commit"
            placeholder="Enter commit hash"
            value={localFilters.commit}
            onChange={handleChange}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label className="filter-label" htmlFor="parent-resource-input">Parent Resource</label>
          <input
            id="parent-resource-input"
            type="text"
            name="parentResourceId"
            placeholder="Enter parent resource ID"
            value={localFilters.parentResourceId}
            onChange={handleChange}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label className="filter-label" htmlFor="start-date">Start Date</label>
          <div className="date-picker-wrapper" onClick={() => openDatePicker('start-date')}>
            <input
              id="start-date"
              type="datetime-local"
              name="timestampStart"
              value={localFilters.timestampStart}
              onChange={handleChange}
              className="filter-input"
            />
          </div>
        </div>

        <div className="filter-group">
          <label className="filter-label" htmlFor="end-date">End Date</label>
          <div className="date-picker-wrapper" onClick={() => openDatePicker('end-date')}>
            <input
              id="end-date"
              type="datetime-local"
              name="timestampEnd"
              value={localFilters.timestampEnd}
              onChange={handleChange}
              className="filter-input"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Filters;