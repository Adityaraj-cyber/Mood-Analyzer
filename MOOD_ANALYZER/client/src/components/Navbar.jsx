import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <nav className="nav">
      <div className="nav-left">
        <Link to="/dashboard" className="brand">
          Mood Analyzer
        </Link>
      </div>
      <div className="nav-right">
        {token ? (
          <button className="btn" onClick={handleLogout}>
            Logout
          </button>
        ) : (
          <>
            <Link to="/" className="btn-link">
              Login
            </Link>
            <Link to="/register" className="btn">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
