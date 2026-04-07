import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User, LogOut, Plus, Menu, X } from 'lucide-react';

export default function Layout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 bg-brand-cream/80 backdrop-blur-md border-b border-black/5">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <Link to="/" className="text-2xl font-serif font-bold tracking-tight">
            Area
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {user ? (
              <>
                <Link to="/" className="text-sm font-medium hover:text-brand-olive transition-colors">
                  My Blog
                </Link>
                <Link 
                  to="/create" 
                  className="text-sm font-medium flex items-center gap-2 hover:text-brand-olive transition-colors"
                >
                  Write Post
                </Link>
                <div className="h-4 w-px bg-black/10" />
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2 text-sm font-medium text-brand-gray hover:text-red-600 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className="bg-brand-olive text-white px-6 py-2.5 rounded-full text-sm font-medium hover:opacity-90 transition-all"
              >
                Login
              </Link>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-b border-black/5 px-4 py-6 space-y-4">
            {user ? (
              <>
                <Link 
                  to="/" 
                  className="block text-lg font-medium"
                  onClick={() => setIsMenuOpen(false)}
                >
                  My Blog
                </Link>
                <Link 
                  to="/create" 
                  className="block text-lg font-medium"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Write Post
                </Link>
                <button
                  onClick={() => {
                    handleSignOut();
                    setIsMenuOpen(false);
                  }}
                  className="block text-lg font-medium text-red-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className="block bg-brand-olive text-white px-6 py-3 rounded-full text-center font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Login
              </Link>
            )}
          </div>
        )}
      </header>

      <main className="flex-grow">
        <Outlet />
      </main>

      <footer className="py-12 border-t border-black/5">
        <div className="max-w-7xl mx-auto px-4 text-center text-brand-gray text-sm">
          <p>© 2026 Area. Built with elegance.</p>
        </div>
      </footer>
    </div>
  );
}
