import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Dashboard from "./src/Dashboard.jsx";
import Account from "./src/Account.jsx";
import {Route, Routes} from 'react-router-dom';
import Home from './components/Home';
import About from './src/about';
import Contact from './src/contact'
import Education from './src/education';
import Project from './src/project';
import Layout from './components/Layout';
import Services from './src/services';
import Signup from "./src/signup.jsx";
import Signin from "./src/signin.jsx";

const MainRouter = () => {
    return (
    <div>
        <Layout />
        <Routes>
            <Route exact path="/" element={<Home />} />
            <Route exact path="/about" element={<About />} />
            <Route exact path="/education" element={<Education />} />
            <Route exact path="/project" element={<Project />} />
            <Route exact path="/services" element={<Services />} />
            <Route exact path="/contact" element={<Contact />} />
            <Route exact path="/signup" element={<Signup />} />
            <Route exact path="/signin" element={<Signin />} />
        <Route path="/admin" element={<ProtectedRoute admin><Dashboard /></ProtectedRoute>} />
            <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
            <Route path="*" element={<main className="record-notice"><h1>Page not found</h1></main>} />
        </Routes>
    </div>
    )
}
export default MainRouter;
