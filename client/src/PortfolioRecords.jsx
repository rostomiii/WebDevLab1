import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "./context/Authcontext.jsx";
import projectApi from "./api/project.api.js";
import educationApi from "./api/education.api.js";
const images = new Set(["/images/caredupe.png", "/images/luna-restaurant.png", "/images/data-dashboard.png"]);
const date = value => value ? String(value).slice(0, 10) : "";
export default function PortfolioRecords({ education = false }) {
  const { isAdmin } = useAuth();
  const api = education ? educationApi : projectApi;
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    api.publicList().then(data => { if (active) setItems(data); }).catch(err => { if (active) setError(err.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [api]);
  const prefix = education ? "education" : "projects";
  return <main className={`${prefix}-page`}>
    <section className={`${prefix}-header`}>
      <p className="section-label">{education ? "MY BACKGROUND" : "MY WORK"}</p>
      <h1>{education ? "Education" : "Projects"}</h1>
      <p>{education ? "My educational background across software engineering, automotive technology, and aviation." : "Projects that demonstrate my experience in software development, web development, and data analysis."}</p>
      {isAdmin && <Link className="primary-button" to={`/admin?tab=${education ? "education" : "projects"}`}>Manage {education ? "Education" : "Projects"}</Link>}
    </section>
    <section className={`${prefix}-container`}>
      {loading && <p className="record-notice">Loading records...</p>}
      {error && <p className="record-notice error" role="alert">{error}</p>}
      {!loading && !error && !items.length && <p className="record-notice">No records have been added yet.</p>}
      {!loading && !error && items.map(item => education ?
        <article className="education-card" key={item._id}><div className="education-year">{item.displayYear || date(item.completion) || "—"}</div>
          <div className="education-content"><h2>{item.title}</h2>{item.school && <h3>{item.school}</h3>}<p>{item.description}</p>
          <div className="education-skills">{(item.tags || "").split(",").map(t=>t.trim()).filter(Boolean).map((tag,i)=><span key={i}>{tag}</span>)}</div></div></article> :
        <article className="project-card" key={item._id}>{images.has(item.image) ? (<img src={item.image} alt={item.title} />) : (<div className="project-placeholder"><span>{item.title}</span>
          </div>
        )}
          <div className="project-content"><h2>{item.title}</h2><p>{item.description}</p>
          {item.projectRole && <p><strong>My Role:</strong> {item.projectRole}</p>}{item.outcome && <p><strong>Outcome:</strong> {item.outcome}</p>}
          {item.completion && <p><strong>Completion:</strong> {date(item.completion)}</p>}
          <div className="project-technologies">{(item.tags || "").split(",").map(t=>t.trim()).filter(Boolean).map((tag,i)=><span key={i}>{tag}</span>)}</div></div></article>)}
    </section></main>;
}
