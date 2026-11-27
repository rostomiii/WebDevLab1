import { useState } from "react";
import { Link } from "react-router-dom";
import userApi from "./api/user.api.js";
import "./signup.css";

function Signup() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (event) => {
    setValues({
      ...values,
      [event.target.name]: event.target.value
    });
  };

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    // Validate password length
    if (values.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    // Check if passwords match
    if (values.password !== values.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const user = {
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password
    };

    try {
      setLoading(true);

      await userApi.create(user);

      setSuccess("Account created successfully!");

      // Clear form after successful registration
      setValues({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
      });

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-card">

        <h1>Sign Up</h1>
        <p>Create your portfolio account.</p>

        {error && (
          <div className="signup-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="signup-success" role="status">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <label htmlFor="name">Full Name</label>
          <input
            id="name"
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={values.name}
            onChange={handleChange}
            required
          />

          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            name="email"
            placeholder="Enter your email"
            value={values.email}
            onChange={handleChange}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            name="password"
            placeholder="Enter your password"
            value={values.password}
            onChange={handleChange}
            required
          />

          <label htmlFor="confirmPassword">
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            name="confirmPassword"
            placeholder="Confirm your password"
            value={values.confirmPassword}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Creating Account..." : "Sign Up"}
          </button>

        </form>

        <p className="signup-footer">
          Already have an account?{" "}
          <Link to="/signin">Sign In</Link>
        </p>

      </div>
    </div>
  );
}

export default Signup;
