import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import Filters from './components/Filters';
import LogTable from './components/LogTable';
import Login from './auth/Login';
import TopBar from './components/TopBar';
import UserManagement from './components/UserManagement';
import { fetchLogs, deleteLog } from './services/logService';
import { getStoredUser, logout as clearAuth } from './services/authService';

function App() {
  // State for logs data and UI
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    message: '',
    level: '',
    resourceId: '',
    traceId: '',
    spanId: '',
    commit: '',
    parentResourceId: '',
    timestampStart: '',
    timestampEnd: ''
  });
  const [pagination, setPagination] = useState({ limit: 100, offset: 0, total: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [user, setUser] = useState(getStoredUser()); // Current logged-in user
  const [error, setError] = useState('');
  const [activePage, setActivePage] = useState('logs'); // Current page: 'logs' or 'users'
  const searchTimer = useRef(null);
  const filterTimer = useRef(null);

  // Function to fetch logs from the API
  const fetchLogsData = async () => {
    if (!user) {
      return; // Don't fetch if not logged in
    }

    setLoading(true);
    try {
      const params = {
        ...filters,
        limit: pagination.limit,
        offset: pagination.offset
      };
      const response = await fetchLogs(params);
      setLogs(response.logs);
      setPagination(prev => ({ ...prev, total: response.pagination.total }));
    } catch (error) {
      console.error('Error fetching logs:', error);
      setError('Unable to load logs. Please check your connection or login again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setFilters({
      message: '',
      level: '',
      resourceId: '',
      traceId: '',
      spanId: '',
      commit: '',
      parentResourceId: '',
      timestampStart: '',
      timestampEnd: ''
    });
    setSearchTerm('');
    setPagination(prev => ({ ...prev, offset: 0 }));
  };

  const handleSearchInput = (term) => {
    setSearchTerm(term);
    if (searchTimer.current) {
      clearTimeout(searchTimer.current);
    }

    searchTimer.current = setTimeout(() => {
      setFilters(prev => ({ ...prev, message: term }));
      setPagination(prev => ({ ...prev, offset: 0 }));
    }, 500);
  };

  const handleFilterChange = (newFilters) => {
    if (filterTimer.current) {
      clearTimeout(filterTimer.current);
    }

    filterTimer.current = setTimeout(() => {
      setFilters(prev => ({ ...prev, ...newFilters }));
      setPagination(prev => ({ ...prev, offset: 0 }));
    }, 400);
  };

  const currentPage = Math.floor(pagination.offset / pagination.limit) + 1;
  const totalPages = Math.max(1, Math.ceil(pagination.total / pagination.limit));

  const handlePageChange = (page) => {
    const newPage = Math.min(Math.max(page, 1), totalPages);
    setPagination(prev => ({ ...prev, offset: (newPage - 1) * prev.limit }));
  };

  useEffect(() => {
    fetchLogsData();
  }, [filters, pagination.offset, user]);

  useEffect(() => {
    return () => {
      if (searchTimer.current) {
        clearTimeout(searchTimer.current);
      }
      if (filterTimer.current) {
        clearTimeout(filterTimer.current);
      }
    };
  }, []);

  const handleDeleteLog = async (id) => {
    setLoading(true);
    setError('');

    try {
      await deleteLog(id);
      fetchLogsData();
    } catch (err) {
      console.error('Delete log error:', err);
      setError('Unable to delete log. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearAuth();
    setUser(null);
    setActivePage('logs');
  };

  const handleAuthSuccess = (authUser) => {
    setUser(authUser);
    setError('');
    setPagination(prev => ({ ...prev, offset: 0 }));
    setActivePage('logs');
  };

  const handleUserUpdate = (updatedUser) => {
    setUser(updatedUser);
  };

  if (!user) {
    return <Login onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="app">
      <TopBar
        user={user}
        activePage={activePage}
        onChangePage={setActivePage}
        onUserUpdate={handleUserUpdate}
        onLogout={handleLogout}
      />

      <div className="container">
        {activePage === 'users' ? (
          <UserManagement user={user} />
        ) : (
          <>
            <header className="header">
              <h1>Log Query Interface</h1>
              <p>Search and filter system logs</p>
            </header>

            <Filters
              filters={filters}
              searchTerm={searchTerm}
              onSearch={handleSearchInput}
              onFilter={handleFilterChange}
              onClear={handleClearFilters}
            />

            {error && <div className="app-error">{error}</div>}

            <LogTable
              logs={logs}
              loading={loading}
              total={pagination.total}
              currentPage={currentPage}
              totalPages={totalPages}
              pageSize={pagination.limit}
              onPageChange={handlePageChange}
              isAdmin={user?.role === 'admin'}
              onDeleteLog={handleDeleteLog}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default App;
