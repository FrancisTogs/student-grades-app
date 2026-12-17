import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { StudentDetailPage } from './pages/StudentDetailPage';
import { StudentsListPage } from './pages/StudentsListPage';

const SWAGGER_URL =
  (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '') +
  '/docs';

export function App() {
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
            <a href={SWAGGER_URL} target="_blank" rel="noreferrer">
              API Docs (Swagger) ↗
            </a>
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