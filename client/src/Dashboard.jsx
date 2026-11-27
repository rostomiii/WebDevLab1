import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "./context/Authcontext.jsx";
import projectApi from "./api/project.api.js";
import educationApi from "./api/education.api.js";
import contactApi from "./api/contact.api.js";
import userApi from "./api/user.api.js";
const field = (name, label, type = "text", required = false) => ({ name, label, type, required });
const person = [field("firstname", "First name", "text", true), field("lastname", "Last name", "text", true), field("email", "Email", "email", true)];
const portfolio = [field("title", "Title", "text", true), ...person, field("completion", "Completion date", "date"), field("description", "Description", "textarea")];
const sections = {
  projects: { label: "Projects", singular: "project", api: projectApi, fields: [...portfolio, field("projectRole", "My role", "textarea"), field("outcome", "Outcome", "textarea"), field("image", "Portfolio image", "image"), field("tags", "Technologies (comma-separated)")], columns: ["title", "email", "completion", "description"] },
  education: { label: "Education", singular: "qualification", api: educationApi, fields: [...portfolio, field("school", "School"), field("displayYear", "Year / period (e.g. Present)"), field("tags", "Skills (comma-separated)")], columns: ["title", "school", "completion", "description"] },
  contacts: { label: "Contacts", singular: "contact", api: contactApi, fields: [...person, field("contactNumber", "Contact number", "tel"), field("message", "Message", "textarea"), field("ownerAccount", "Allow account to read this contact", "account")], columns: ["firstname", "lastname", "email", "contactNumber", "message"] },
  users: { label: "Users", singular: "user", api: userApi, fields: [field("name", "Full name", "text", true), field("email", "Email", "email", true), field("password", "Password", "password", true)], columns: ["name", "email", "role", "created"] }
};
const columnLabels = { firstname: "First name", lastname: "Last name", contactNumber: "Phone", created: "Created", completion: "Completion", title: "Title", school: "School", description: "Description", email: "Email", message: "Message", name: "Name", role: "Role" };
const format = (name, value) => value == null || value === "" ? "—" : ["created", "completion"].includes(name) ? String(value).slice(0,10) : String(value);
function Manager({ section, token, currentUser }) {
  const [records, setRecords] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState(() => Object.fromEntries(section.fields.map(f => [f.name, ""])));
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const reset = () => { setEditing(null); setForm(Object.fromEntries(section.fields.map(f => [f.name, ""]))); };
  const reload = async () => { setLoading(true); try { setRecords(await section.api.list(token)); } finally { setLoading(false); } };
  useEffect(() => {
    let active = true;
    if (section.singular === "contact") userApi.list(token).then(data => { if (active) setAccounts(data); }).catch(err => { if (active) setError(err.message); });
    section.api.list(token).then(data => { if (active) setRecords(data); }).catch(err => { if (active) setError(err.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [section, token]);
  const edit = record => {
    setEditing(record._id); setError(""); setSuccess("");
    setForm(Object.fromEntries(section.fields.map(f => [f.name, f.type === "password" ? "" : f.type === "date" ? String(record[f.name] || "").slice(0,10) : record[f.name] || ""])));
  };
  const save = async event => {
    event.preventDefault(); setBusy(true); setError(""); setSuccess("");
    try {
      const data = { ...form };
      if (editing && data.password === "") delete data.password;
      if (editing) await section.api.update(editing, data, token);
      else await section.api.create(data, token);
      setSuccess(editing ? "Record updated successfully." : "Record created successfully."); reset(); await reload();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  const remove = async record => {
    if (!window.confirm(`Delete this ${section.singular}? This cannot be undone.`)) return;
    setBusy(true); setError(""); setSuccess("");
    try { await section.api.remove(record._id, token); if (editing === record._id) reset(); setSuccess("Record deleted successfully."); await reload(); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  return <div className="manager-grid">
    <section className="manager-panel"><h2>{editing ? "Edit" : "Add"} {section.singular}</h2>
      {section.singular === "user" && <p className="manager-hint">New accounts are regular users. Administrator roles are assigned directly in MongoDB Atlas.</p>}
      <form onSubmit={save} className="manager-form">
        {section.fields.map(f => <label key={f.name}>{f.label}{f.required && !(editing && f.type === "password") ? " *" : ""}
          {f.type === "textarea" ? <textarea rows={3} value={form[f.name]} onChange={e=>setForm({...form,[f.name]:e.target.value})} /> :
            f.type === "account" ? <select value={form[f.name]} onChange={e=>setForm({...form,[f.name]:e.target.value})}><option value="">Admin only</option>{accounts.map(account => <option key={account._id} value={account._id}>{account.name} ({account.email})</option>)}</select> :
            f.type === "image" ? <select value={form[f.name]} onChange={e=>setForm({...form,[f.name]:e.target.value})}><option value="">No image</option><option value="/images/caredupe.png">CareDupe</option><option value="/images/luna-restaurant.png">Luna Restaurant</option><option value="/images/data-dashboard.png">Data Dashboard</option></select> :
            <input type={f.type} value={form[f.name]} required={f.required && !(editing && f.type === "password")} minLength={f.type === "password" ? 6 : undefined} maxLength={f.type === "password" ? 256 : undefined} autoComplete={f.type === "password" ? "new-password" : undefined} placeholder={editing && f.type === "password" ? "Leave blank to keep password" : undefined} onChange={e=>setForm({...form,[f.name]:e.target.value})} />}
        </label>)}
        <div className="manager-actions"><button className="manager-primary" disabled={busy}>{busy ? "Saving..." : editing ? "Save changes" : "Create record"}</button>{editing && <button type="button" className="manager-secondary" onClick={reset} disabled={busy}>Cancel</button>}</div>
      </form>
    </section>
    <section className="manager-panel manager-list"><div className="manager-heading"><h2>{section.label} ({records.length})</h2><button className="manager-secondary" disabled={busy || loading} onClick={()=>reload().catch(err=>setError(err.message))}>Refresh</button></div>
      {error && <p role="alert" className="record-error">{error}</p>}{success && <p role="status" className="record-success">{success}</p>}
      {loading ? <p>Loading records...</p> : !records.length ? <p>No records yet. Use the form to add one.</p> : <div className="manager-table-wrap"><table className="manager-table"><thead><tr>{section.columns.map(c=><th key={c}>{columnLabels[c]}</th>)}<th>Actions</th></tr></thead><tbody>{records.map(record=><tr key={record._id}>{section.columns.map(c=><td key={c}>{format(c,record[c])}</td>)}<td><div className="manager-actions"><button className="manager-secondary" disabled={busy} onClick={()=>edit(record)}>Edit</button><button className="manager-delete" disabled={busy || (section.singular === "user" && record._id === currentUser?._id)} onClick={()=>remove(record)}>Delete</button></div></td></tr>)}</tbody></table></div>}
    </section>
  </div>;
}
export default function Dashboard() {
  const { token, user } = useAuth();
  const [params, setParams] = useSearchParams();
  const key = Object.hasOwn(sections, params.get("tab")) ? params.get("tab") : "projects";
  return <main className="manager-page"><p className="section-label">ADMINISTRATION</p><h1>Admin Dashboard</h1><p className="manager-subtitle">Create, view, update and delete portfolio records.</p>
    <nav className="manager-tabs" aria-label="Management sections">{Object.entries(sections).map(([id,section])=><button key={id} type="button" className={id===key ? "active" : ""} aria-pressed={id===key} onClick={()=>setParams({tab:id})}>{section.label}</button>)}</nav>
    <Manager key={key} section={sections[key]} token={token} currentUser={user} />
  </main>;
}
