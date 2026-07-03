import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Search, PlusCircle, User, LogOut, LayoutDashboard, Settings } from 'lucide-react';
import { auth, logout } from '../firebase';
import { UserProfile } from '../types';

interface NavbarProps {
  user: UserProfile | null;
}

export const Navbar: React.FC<NavbarProps> = ({ user }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card mx-2 my-2 px-6 py-2 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center neon-glow-blue">
          <Shield className="text-background w-6 h-6" />
        </div>
        <span className="font-bold text-xl tracking-tight hidden sm:block">
          Scam<span className="text-primary">Profile</span>
        </span>
      </Link>

      <div className="flex items-center gap-6">
        <Link to="/dashboard" className="text-gray-300 hover:text-primary transition-colors flex items-center gap-2">
          <Search size={20} />
          <span className="hidden md:block">Search</span>
        </Link>
        
        {user ? (
          <>
            <Link to="/report" className="text-gray-300 hover:text-accent transition-colors flex items-center gap-2">
              <PlusCircle size={20} />
              <span className="hidden md:block">Report</span>
            </Link>
            
            <div className="h-6 w-[1px] bg-gray-700 mx-2 hidden sm:block"></div>
            
            <div className="flex items-center gap-4">
              {user.role === 'admin' && (
                <Link to="/admin" className="text-secondary hover:text-primary transition-colors">
                  <LayoutDashboard size={24} />
                </Link>
              )}
              <Link to="/profile" className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary neon-glow-blue">
                <img src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName || user.email}&background=00D1FF&color=fff`} alt="Profile" className="w-full h-full object-cover" />
              </Link>
              <button onClick={handleLogout} className="text-gray-400 hover:text-accent transition-colors">
                <LogOut size={20} />
              </button>
            </div>
          </>
        ) : (
          <Link to="/login" className="bg-primary text-background px-6 py-2 rounded-full font-semibold hover:opacity-90 transition-all neon-glow-blue">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
};
