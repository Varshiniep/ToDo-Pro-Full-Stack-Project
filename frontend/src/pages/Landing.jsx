import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

function Landing() {
  const [showSplash, setShowSplash] = useState(true);
  const [wordIndex, setWordIndex] = useState(0);
  const [activeFeature, setActiveFeature] = useState(null);

  const rotatingWords = [
    "Organize Smarter",
    "Track Progress",
    "Plan Deadlines",
    "Stay Productive",
    "Achieve More",
  ];

  const features = [
    {
      icon: "✅",
      title: "Smart Task Management",
      desc: "Add, edit, complete, delete, search, filter, and sort tasks easily.",
    },
    {
      icon: "📅",
      title: "Calendar Planning",
      desc: "View tasks based on due dates and plan your upcoming work clearly.",
    },
    {
      icon: "📊",
      title: "Analytics Dashboard",
      desc: "Track completed, pending, overdue tasks, and your progress score.",
    },
    {
      icon: "🔔",
      title: "Smart Reminders",
      desc: "Get reminders for overdue tasks and tasks due today.",
    },
    {
      icon: "🌙",
      title: "Dark Mode",
      desc: "Switch between light and dark mode for a comfortable workspace.",
    },
    {
      icon: "🔒",
      title: "Secure Workspace",
      desc: "JWT-based authentication protects every user’s task dashboard.",
    },
  ];

  useEffect(() => {
    const splashTimer = setTimeout(() => {
      setShowSplash(false);
    }, 1800);

    return () => clearTimeout(splashTimer);
  }, []);

  useEffect(() => {
    const wordTimer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % rotatingWords.length);
    }, 1700);

    return () => clearInterval(wordTimer);
  }, []);

  if (showSplash) {
    return (
      <div className="splash-screen">
        <img src={logo} alt="TodoPro" className="splash-icon" />
        <h1 className="splash-logo">TodoPro</h1>
        <p>Task Management Reimagined</p>
      </div>
    );
  }

  return (
    <div className="landing-page">
      <nav className="landing-navbar">
        <div className="brand">
          <img src={logo} alt="TodoPro" className="brand-logo" />
          <span className="brand-text">TodoPro</span>
        </div>

        <Link to="/login" className="nav-login">
          Sign In
        </Link>
      </nav>

      <section className="hero-section">
        <div className="hero-badge">Since 2026 • Productivity Workspace</div>

        <h1>
          Organize Tasks.
          <br />
          Track Progress.
          <br />
          Achieve More.
        </h1>

        <h2 className="animated-word">{rotatingWords[wordIndex]}</h2>

        <p>
          TodoPro helps you manage tasks, plan deadlines, monitor analytics,
          receive reminders, and stay productive inside one secure workspace.
        </p>

        <div className="hero-buttons">
          <Link to="/signup" className="primary-link">
            Get Started
          </Link>

          <Link to="/login" className="secondary-link">
            Sign In
          </Link>
        </div>
      </section>

      <section className="features-section">
        <h2>Why TodoPro?</h2>
        <p className="features-subtitle">
          Click each feature to understand how TodoPro improves your workflow.
        </p>

        <div className="features-grid">
          {features.map((feature, index) => (
            <div
              className={
                activeFeature === index
                  ? "feature-card active-feature"
                  : "feature-card"
              }
              key={feature.title}
              onClick={() =>
                setActiveFeature(activeFeature === index ? null : index)
              }
            >
              <span>{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>
                {activeFeature === index
                  ? feature.desc
                  : "Click to explore this feature."}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="how-section">
        <h2>How It Works</h2>

        <div className="how-grid">
          <div>
            <strong>01</strong>
            <h3>Create Account</h3>
            <p>Sign up and enter your secure workspace.</p>
          </div>

          <div>
            <strong>02</strong>
            <h3>Add Tasks</h3>
            <p>Create tasks with due dates, priority, and category.</p>
          </div>

          <div>
            <strong>03</strong>
            <h3>Track Progress</h3>
            <p>Use analytics, calendar, and reminders to stay focused.</p>
          </div>
        </div>
      </section>

      <footer className="footer">
        <p>TodoPro © 2026 • Full Stack Productivity Platform</p>
      </footer>
    </div>
  );
}

export default Landing;