import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Brain, MapPinned, ShieldCheck, Zap } from "lucide-react";
import Logo from "../components/Logo";

export default function Landing() {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <Logo />
        <div className="landing-actions">
          <Link to="/public-dashboard" className="nav-link">Live Dashboard</Link>
          <Link to="/login" className="primary-button">Login</Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">AI-POWERED SMART GOVERNANCE</span>
          <h1>Smarter complaints.<br /><span>Faster resolutions.</span></h1>
          <p>
            CivicVision automatically understands, prioritizes and routes citizen
            grievances using coordinated AI agents, giving officers actionable
            recommendations and citizens transparent tracking.
          </p>
          <div className="hero-actions">
            <Link to="/citizen/new-complaint" className="primary-button large">
              Report an Issue <ArrowRight size={18} />
            </Link>
            <Link to="/public-dashboard" className="secondary-button large">
              Explore City Dashboard
            </Link>
          </div>
        </div>
        <div className="hero-card">
          <div className="mini-header">AI Processing Pipeline</div>
          <div className="pipeline">
            {["Complaint Ingestion", "Classification", "Risk Score 9/10", "Department Routing", "SLA Monitoring"].map((x, i) => (
              <div className="pipeline-item" key={x}>
                <span>{i + 1}</span>{x}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="feature-grid">
        <Feature icon={<Brain />} title="Multi-Agent AI" text="Specialized agents classify, score, recommend and route complaints." />
        <Feature icon={<MapPinned />} title="Live Transparency" text="Track complaints, hotspots and department performance." />
        <Feature icon={<ShieldCheck />} title="Risk-Aware Priority" text="Safety, health, impact and recurrence influence priority." />
        <Feature icon={<Zap />} title="Automatic Escalation" text="SLA watchdogs flag delayed high-priority complaints." />
      </section>
    </div>
  );
}

function Feature({ icon, title, text }) {
  return (
    <div className="feature-card">
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}