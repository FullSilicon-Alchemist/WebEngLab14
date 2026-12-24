import React from 'react';

const TAGS = [
  { id: 'all', label: 'All' },
  { id: 'study', label: 'Study' },
  { id: 'code', label: 'Build' },
  { id: 'work', label: 'Work' },
  { id: 'personal', label: 'Personal' },
  { id: 'health', label: 'Health' }
];

export function ControlStrip({
  counts,
  filterStatus,
  filterCategory,
  searchQuery,
  sortBy,
  onChangeStatus,
  onChangeCategory,
  onChangeSearch,
  onChangeSort,
  onOpenFocus,
  onClearDone
}) {
  return (
    <section className="control-strip" aria-label="Filter and sort tasks">
      <div className="strip-row">
        <div className="seg-tabs" role="tablist" aria-label="Filter by status">
          {[
            { id: 'all', label: 'All', count: counts.all },
            { id: 'active', label: 'Open', count: counts.active },
            { id: 'completed', label: 'Done', count: counts.done }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filterStatus === tab.id}
              className={`seg-tab${filterStatus === tab.id ? ' is-active' : ''}`}
              onClick={() => onChangeStatus(tab.id)}
            >
              {tab.label} <span>{tab.count}</span>
            </button>
          ))}
        </div>

        <div className="strip-right">
          <label htmlFor="search-input" className="sr-only">Search tasks</label>
          <input
            id="search-input"
            type="search"
            className="field-search"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
          />

          <label htmlFor="sort-select" className="sr-only">Sort tasks</label>
          <select
            id="sort-select"
            className="field-select"
            value={sortBy}
            onChange={(e) => onChangeSort(e.target.value)}
          >
            <option value="manual">Manual</option>
            <option value="priority">Priority</option>
            <option value="due">Due date</option>
            <option value="newest">Newest</option>
          </select>
        </div>
      </div>

      <div className="strip-row strip-row--tags">
        <div className="tag-filter-row" role="group" aria-label="Filter by tag">
          {TAGS.map((tag) => (
            <button
              key={tag.id}
              type="button"
              className={`tag-pill${filterCategory === tag.id ? ' is-active' : ''}`}
              onClick={() => onChangeCategory(tag.id)}
            >
              {tag.label}
            </button>
          ))}
        </div>

        <div className="strip-actions">
          <button type="button" className="subtle-btn" onClick={onOpenFocus}>
            Timer
          </button>
          <button type="button" className="subtle-btn" onClick={onClearDone}>
            Clear done
          </button>
        </div>
      </div>
    </section>
  );
}
