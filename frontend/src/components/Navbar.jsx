import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/stores', label: 'Stores' },
  ];

  const userLinks = [
    { to: '/stores', label: 'Stores' },
    { to: '/change-password', label: 'Change Password' },
  ];

  const ownerLinks = [
    { to: '/owner/dashboard', label: 'Dashboard' },
    { to: '/owner/change-password', label: 'Change Password' },
  ];

  const links =
    user?.role === 'admin' ? adminLinks :
    user?.role === 'user' ? userLinks :
    ownerLinks;

  const roleLabel =
    user?.role === 'admin' ? 'Admin' :
    user?.role === 'store_owner' ? 'Store Owner' : 'User';

  return (
    <>
      <nav className="navbar">
        <span className="navbar-brand">⭐ StoreRater</span>
        <div className="navbar-nav">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {l.label}
            </NavLink>
          ))}
          <span className="nav-user">{user?.name?.split(' ')[0]} ({roleLabel})</span>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>
      <Outlet />
    </>
  );
};

export default Navbar;
