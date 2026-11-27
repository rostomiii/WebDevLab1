
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authApi from "./api/auth.api.js";
import { useAuth } from "./context/Authcontext.jsx";
import "./signin.css";


function Signin() {

  const navigate = useNavigate();
  const { login } = useAuth();

  const [values, setValues] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (event) => {
    setValues({
      ...values,
      [event.target.name]: event.target.value
    });
  };

  // Handle Sign In
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await authApi.signin({
        email: values.email.trim(),
        password: values.password
      });

      // Store JWT and user information
      login(data);

      // Redirect to Home page
      navigate("/", { replace: true });

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signin-container">

      <div className="signin-card">

        <h1>Sign In</h1>

        <p>Welcome back! Sign in to your account.</p>

        {error && (
          <div className="signin-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <label htmlFor="email">
            Email Address
          </label>

          <input
            id="email"
            type="email"
            name="email"
            placeholder="Enter your email"
            value={values.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          <label htmlFor="password">
            Password
          </label>

          <input
            id="password"
            type="password"
            name="password"
            placeholder="Enter your password"
            value={values.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

        </form>

        <p className="signin-footer">
          Don't have an account?{" "}
          <Link to="/signup">Sign Up</Link>
        </p>

      </div>

    </div>
  );
}

export default Signin;
