import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "./context/Authcontext.jsx";
import contactApi from "./api/contact.api.js";
export default function Account() {
  const { user, token, isAdmin } = useAuth();
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(()=>{
    let active=true;
    contactApi.list(token).then(data=>{if(active)setRecords(data);}).catch(err=>{if(active)setError(err.message);}).finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[token]);
  return <main className="manager-page"><p className="section-label">MY ACCOUNT</p><h1>Welcome, {user.name}</h1>
    <section className="manager-panel account-panel"><h2>Profile</h2><p><strong>Email:</strong> {user.email}</p><p><strong>Role:</strong> {isAdmin ? "Administrator" : "Regular user — read only"}</p><div className="manager-actions"><Link to="/project" className="primary-button">View Projects</Link><Link to="/education" className="secondary-button">View Education</Link></div></section>
    <section className="manager-panel account-panel"><h2>{isAdmin ? "Contact records" : "My contact records"}</h2>{loading && <p>Loading...</p>}{error && <p role="alert" className="record-error">{error}</p>}{!loading && !error && !records.length && <p>No contact records found.</p>}{records.map(record=><article className="account-contact" key={record._id}><h3>{record.firstname} {record.lastname}</h3><p>{record.email}</p>{record.contactNumber && <p>{record.contactNumber}</p>}{record.message && <p>{record.message}</p>}</article>)}</section>
  </main>;
}
