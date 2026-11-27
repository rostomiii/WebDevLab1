import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from './context/Authcontext.jsx';
import contactApi from './api/contact.api.js';

export default function Contact() {

    // Access the signed-in account and role from React Context
    const { isAdmin, isAuthenticated, token } = useAuth();
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    // Stores the information entered into the contact form
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        contactNumber: '',
        email: '',
        message: ''
    });

    // Updates formData whenever the user types in an input
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };

    // Persist the complete contact form through the REST API.
    const handleSubmit = async (event) => {
        event.preventDefault();
        setError(""); setSuccess(""); setLoading(true);
        try {
            await contactApi.create({ firstname: formData.firstName, lastname: formData.lastName,
                email: formData.email, contactNumber: formData.contactNumber, message: formData.message }, token);
            setSuccess("Contact saved successfully.");
            setFormData({ firstName: "", lastName: "", email: "", contactNumber: "", message: "" });
        } catch (err) { setError(err.message); }
        finally { setLoading(false); }
    };

    return (
        <main className="contact-page">

            {/* Contact Page Header */}
            <section className="contact-header">
                <p className="section-label">GET IN TOUCH</p>
                <h1>Contact Me</h1>

                <p>
                    Have a question or want to connect? Use the contact details below.
                </p>
            </section>

            <section className="contact-container">

                {/* Contact Information Panel */}
                <div className="contact-info">
                    <h2>Contact Information</h2>

                    <p>
                        You can connect with
                        me through the information below.
                    </p>

                    <div className="contact-detail">
                        <h3>Location</h3>
                        <p>Ontario, Canada</p>
                    </div>

                    <div className="contact-detail">
                        <h3>Email</h3>
                        <p>rlamadri@my.centennialcollege.ca</p>
                    </div>

                    <div className="contact-detail">
                        <h3>Availability</h3>
                        <p>
                            Open to software development opportunities,
                            projects, and professional connections.
                        </p>
                    </div>
                </div>


                {/* Contact Form: admin writes, regular users read only. */}
                {!isAdmin ? <div className="contact-form"><h2>Contact records</h2><p>Contact creation and editing are restricted to administrators.</p>
                  {isAuthenticated ? <Link to="/account">View your contact records</Link> : <Link to="/signin">Sign in to your account</Link>}</div> : <form
                    className="contact-form"
                    onSubmit={handleSubmit}
                >
                    {error && <p role="alert" className="record-error">{error}</p>}
                    {success && <p role="status" className="record-success">{success}</p>}
                    <div className="form-row">

                        <div className="form-group">
                            <label htmlFor="firstName">
                                First Name
                            </label>

                            <input
                                type="text"
                                id="firstName"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                required
                            />
                        </div>


                        <div className="form-group">
                            <label htmlFor="lastName">
                                Last Name
                            </label>

                            <input
                                type="text"
                                id="lastName"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                required
                            />
                        </div>

                    </div>


                    <div className="form-group">
                        <label htmlFor="contactNumber">
                            Contact Number
                        </label>

                        <input
                            type="tel"
                            id="contactNumber"
                            name="contactNumber"
                            value={formData.contactNumber}
                            onChange={handleChange}
                            required
                        />
                    </div>


                    <div className="form-group">
                        <label htmlFor="email">
                            Email Address
                        </label>

                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>


                    <div className="form-group">
                        <label htmlFor="message">
                            Message
                        </label>

                        <textarea
                            id="message"
                            name="message"
                            rows="6"
                            value={formData.message}
                            onChange={handleChange}
                            required
                        ></textarea>
                    </div>


                    <button
                        type="submit"
                        className="submit-button" disabled={loading}
                    >
                        {loading ? "Saving..." : "Save Contact"}
                    </button>

                </form>}

            </section>
        </main>
    );
}
