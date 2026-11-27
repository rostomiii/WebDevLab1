import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../src/context/Authcontext.jsx";
export default function Layout() {
  const { user, isAuthenticated, isAdmin, logout, checking } = useAuth();
  const navigate = useNavigate();
  const handleSignout = async () => {
    try { await logout(); } catch (err) { console.error("Sign out request failed", err.message); }
    navigate("/", { replace: true });
  };
  return <header className="navbar"><div className="navbar-container">
    <Link to="/" className="logo">RL</Link>
    <nav className="nav-links" aria-label="Main navigation">
      <Link to="/">Home</Link><Link to="/about">About</Link><Link to="/project">Projects</Link>
      <Link to="/education">Education</Link><Link to="/services">Services</Link><Link to="/contact">Contact</Link>
      {!checking && !isAuthenticated && <><Link to="/signup" className="nav-signup">Sign Up</Link><Link to="/signin" className="nav-signin">Sign In</Link></>}
      {!checking && isAuthenticated && <>
        <Link to={isAdmin ? "/admin" : "/account"} className="nav-signin">{isAdmin ? "Dashboard" : "My Account"}</Link>
        <div className="nav-user"><span className="nav-username">{user?.name}</span><span className="nav-role">{isAdmin ? "Admin" : "User"}</span></div>
        <button type="button" className="nav-signout" onClick={handleSignout}>Sign Out</button>
      </>}
    </nav></div></header>;
}
