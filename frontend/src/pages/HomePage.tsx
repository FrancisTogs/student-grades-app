import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <section className="hero-card">
      <h1 className="hero-title">Student Grades Manager</h1>
      <p className="hero-description">
        A full-stack web app for managing student profiles, dynamically adding
        subjects, and tracking grades per subject with automatic averages—backed
        by PostgreSQL, Prisma, NestJS, and React.
      </p>

      <div className="hero-features">
        <div className="hero-feature">
          <h3>Student Records</h3>
          <p>Add, search, edit, and remove students with duplicate ID and email checks.</p>
        </div>
        <div className="hero-feature">
          <h3>Dynamic Subjects</h3>
          <p>Type any new subject when entering a grade or pick from existing ones.</p>
        </div>
        <div className="hero-feature">
          <h3>Grade Averages</h3>
          <p>Update scores inline with validation (0–100) and instant average calculations.</p>
        </div>
      </div>

      <Link to="/students" className="btn btn-primary hero-btn">
        Let&apos;s Go
      </Link>
    </section>
  );
}