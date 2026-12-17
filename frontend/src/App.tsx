import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { StudentDetailPage } from './pages/StudentDetailPage';
import { StudentsListPage } from './pages/StudentsListPage';

const SWAGGER_URL =
  (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '') +
  '/docs';

export function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(
    () => localStorage.getItem('theme') === 'dark',
  );
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const theme = isDarkMode ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [isDarkMode]);

  useEffect(() => {
    if (!isSettingsOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(event.target as Node)
      ) {
        setIsSettingsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSettingsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isSettingsOpen]);

  return (
    <BrowserRouter>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            Student Grades Manager
          </Link>
          <nav className="nav-links">
            <Link to="/">Home</Link>
            <Link to="/students">Students</Link>

            <div className="settings-menu" ref={settingsRef}>
              <button
                type="button"
                className="nav-settings-btn"
                aria-expanded={isSettingsOpen}
                aria-haspopup="menu"
                onClick={() => setIsSettingsOpen((prev) => !prev)}
              >
                Settings ▾
              </button>

              {isSettingsOpen && (
                <div className="settings-dropdown" role="menu">
                  <button
                    type="button"
                    className="settings-item"
                    role="menuitemcheckbox"
                    aria-checked={isDarkMode}
                    onClick={() => setIsDarkMode((prev) => !prev)}
                  >
                    <span>Dark Mode</span>
                    <span className={`toggle-pill ${isDarkMode ? 'is-on' : ''}`}>
                      {isDarkMode ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <div className="settings-divider" />

                  <a
                    href={SWAGGER_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="settings-item"
                    role="menuitem"
                    onClick={() => setIsSettingsOpen(false)}
                  >
                    <span>API Docs (Swagger)</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              )}
            </div>
          </nav>
        </div>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/students" element={<StudentsListPage />} />
          <Route path="/students/:id" element={<StudentDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;