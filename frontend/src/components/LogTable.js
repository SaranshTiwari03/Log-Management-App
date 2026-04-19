import React from 'react';

function LogTable({ logs, loading, total, currentPage, totalPages, pageSize, onPageChange, isAdmin, onDeleteLog }) {
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const getLevelBadge = (level) => {
    const baseClasses = "level-badge";
    switch (level) {
      case 'error': return `${baseClasses} level-error`;
      case 'warn': return `${baseClasses} level-warn`;
      case 'info': return `${baseClasses} level-info`;
      case 'debug': return `${baseClasses} level-debug`;
      default: return baseClasses;
    }
  };

  if (loading && logs.length === 0) {
    return (
      <div className="card results-card">
        <div className="loading">Loading logs...</div>
      </div>
    );
  }

  const startResult = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endResult = Math.min(total, currentPage * pageSize);

  return (
    <div className="card results-card">
      <div className="results-header">
        <span>Displaying {startResult}-{endResult} of {total} logs</span>
      </div>

      {logs.length === 0 ? (
        <div className="empty-state">
          No logs found. Try adjusting your filters.
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="log-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Level</th>
                  <th>Message</th>
                  <th>Resource ID</th>
                  <th>Parent Resource</th>
                  <th>Trace ID</th>
                  <th>Span ID</th>
                  <th>Commit</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {logs.map((log, index) => (
                  <tr key={log._id || index} className={index % 2 === 0 ? 'even-row' : 'odd-row'}>
                    <td>{formatTimestamp(log.timestamp)}</td>
                    <td>
                      <span className={getLevelBadge(log.level)}>
                        {log.level}
                      </span>
                    </td>
                    <td>{log.message}</td>
                    <td>{log.resourceId}</td>
                    <td>{log.metadata?.parentResourceId || '-'}</td>
                    <td>{log.traceId || '-'}</td>
                    <td>{log.spanId || '-'}</td>
                    <td>{log.commit || '-'}</td>
                    {isAdmin && (
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary delete-btn"
                          onClick={() => onDeleteLog(log._id)}
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination-container">
              <button
                className="btn btn-secondary pagination-btn"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={loading || currentPage === 1}
              >
                Previous
              </button>
              <span className="pagination-info">
                Page {currentPage} of {totalPages}
              </span>
              <button
                className="btn btn-secondary pagination-btn"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={loading || currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default LogTable;