import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { 
  FaHome, 
  FaUserAstronaut,
  FaBars,
  FaTimes,
  FaSearch,
  FaUserCircle,
  FaSignOutAlt
} from 'react-icons/fa';
import { 
  GiChakram, 
  GiBlackHoleBolas, // Changed from GiBlackHole to GiBlackHoleBolas
  GiSpiralShell, 
  GiMeditation,
  GiBrain,
  GiHeartOrgan,
  GiClockwork
} from 'react-icons/gi';
import { HiOutlineSparkles } from 'react-icons/hi';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
    setShowSearch(false);
  }, [location]);

  const navItems = [
    { name: 'Home', path: '/', icon: FaHome },
    { name: 'Chakras', path: '/chakras', icon: GiChakram },
    { name: 'Cosmic', path: '/cosmic', icon: GiBlackHoleBolas }, // Updated icon
    { name: 'Spiritual', path: '/spiritual', icon: GiSpiralShell },
    { name: 'Comparison', path: '/comparison', icon: GiBrain },
    { name: 'Reflection', path: '/reflection', icon: HiOutlineSparkles },
    { name: 'Meditation', path: '/meditation', icon: GiMeditation },
    { name: 'Quiz', path: '/quiz', icon: GiHeartOrgan },
    { name: 'Timeline', path: '/timeline', icon: GiClockwork },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setShowSearch(false);
      setSearchQuery('');
    }
  };

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          scrolled 
            ? 'bg-black/80 backdrop-blur-xl border-b border-purple-500/30 shadow-lg shadow-purple-500/10' 
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3 group flex-shrink-0">
              <motion.div
                animate={{ 
                  rotate: 360,
                  scale: [1, 1.2, 1],
                }}
                transition={{ 
                  duration: 20,
                  repeat: Infinity,
                  ease: "linear"
                }}
                className="relative"
              >
                <div className="absolute inset-0 bg-purple-500/20 rounded-full blur-xl group-hover:bg-purple-500/30 transition-all" />
                <FaUserAstronaut className="text-3xl text-purple-400 relative z-10 group-hover:text-purple-300 transition-colors" />
              </motion.div>
              <div className="flex flex-col">
                <span className="text-xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                  BrahmaVerse
                </span>
                <span className="text-xs text-gray-500 hidden sm:block">Explore the cosmos within</span>
              </div>
            </Link>

            {/* Desktop Navigation - Centered */}
            <div className="hidden lg:flex items-center justify-center flex-1 px-4">
              <div className="flex items-center space-x-1 bg-black/30 backdrop-blur-sm rounded-2xl p-1 border border-purple-500/20">
                {navItems.map((item) => {
                  const isActive = item.path === '/' ? location.pathname === '/' : location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className="relative"
                    >
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`px-3 py-2 rounded-xl flex items-center space-x-1 transition-all duration-300 ${
                          isActive
                            ? 'text-white'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        <item.icon className={`text-base ${isActive ? 'text-purple-400' : ''}`} />
                        <span className="text-sm font-medium whitespace-nowrap">{item.name}</span>
                        
                        {/* Active Indicator */}
                        {isActive && (
                          <motion.div
                            layoutId="activeNav"
                            className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-xl -z-10"
                            initial={false}
                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          />
                        )}
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Right Side Icons - Properly Aligned */}
            <div className="flex items-center space-x-2 flex-shrink-0">
              {/* Search */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowSearch(!showSearch)}
                aria-label="Search"
                className="p-2 rounded-full text-gray-400 hover:text-purple-400 hover:bg-purple-500/10 transition-all relative"
              >
                <FaSearch className="text-xl" />
              </motion.button>

              {/* User Menu / Auth Buttons - Properly Aligned */}
              <div className="hidden sm:flex items-center space-x-2">
                {user ? (
                  <>
                    {user.role === 'admin' && (
                      <Link to="/admin" className="px-3 py-2 rounded-xl text-sm text-amber-300 hover:bg-amber-500/10 transition-all">Admin</Link>
                    )}
                    <Link
                      to="/dashboard"
                      className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg shadow-purple-500/20"
                    >
                      <FaUserCircle className="text-xl" />
                      <span className="text-sm font-medium hidden md:inline">{user.name}</span>
                    </Link>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleLogout}
                      className="p-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                      title="Logout"
                    >
                      <FaSignOutAlt className="text-xl" />
                    </motion.button>
                  </>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Link
                      to="/login"
                      className="px-4 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-purple-500/10 transition-all whitespace-nowrap"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg shadow-purple-500/20 whitespace-nowrap font-medium"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile menu button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden p-2 rounded-xl text-gray-400 hover:text-purple-400 hover:bg-purple-500/10 transition-all"
              >
                {isOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Search Bar Dropdown */}
        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-full left-0 right-0 bg-black/90 backdrop-blur-xl border-b border-purple-500/20 py-4 px-4"
            >
              <div className="max-w-3xl mx-auto">
                <form onSubmit={handleSearch} className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search chakras, cosmic phenomena, spiritual concepts..."
                    className="w-full bg-purple-500/10 border border-purple-500/30 rounded-xl py-3 px-12 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-all"
                    autoFocus
                  />
                  <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <button
                    type="submit"
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 px-4 py-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg text-white text-sm hover:from-purple-700 hover:to-blue-700 transition-all"
                  >
                    Search
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="lg:hidden overflow-hidden bg-black/95 backdrop-blur-xl border-t border-purple-500/20"
            >
              <div className="px-4 py-4 space-y-2">
                {/* Mobile Navigation Items */}
                {navItems.map((item, index) => {
                  const isActive = item.path === '/' ? location.pathname === '/' : location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                  return (
                    <motion.div
                      key={item.path}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link
                        to={item.path}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                          isActive
                            ? 'bg-gradient-to-r from-purple-600/20 to-blue-600/20 text-white border border-purple-500/30'
                            : 'text-gray-400 hover:text-white hover:bg-purple-500/10'
                        }`}
                      >
                        <item.icon className={`text-xl ${isActive ? 'text-purple-400' : ''}`} />
                        <span className="font-medium">{item.name}</span>
                        {isActive && (
                          <motion.div
                            layoutId="activeMobileIndicator"
                            className="ml-auto w-2 h-2 rounded-full bg-purple-400"
                          />
                        )}
                      </Link>
                    </motion.div>
                  );
                })}

                {/* Mobile User Section */}
                <div className="border-t border-purple-500/20 pt-4 mt-4">
                  {user ? (
                    <>
                      {user.role === 'admin' && (
                        <Link to="/admin" className="block px-4 py-3 rounded-xl text-amber-300 hover:bg-amber-500/10 mb-2">Admin panel</Link>
                      )}
                      <Link
                        to="/dashboard"
                        className="flex items-center space-x-3 px-4 py-3 rounded-xl bg-gradient-to-r from-purple-600/20 to-blue-600/20 text-white border border-purple-500/30 mb-2"
                      >
                        <FaUserCircle className="text-xl text-purple-400" />
                        <div className="flex-1">
                          <p className="font-medium">{user.name}</p>
                          <p className="text-xs text-gray-400">{user.email}</p>
                        </div>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"
                      >
                        <FaSignOutAlt className="text-xl" />
                        <span className="font-medium">Logout</span>
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col space-y-2">
                      <Link
                        to="/login"
                        className="text-center px-4 py-3 rounded-xl border border-purple-500/30 text-gray-300 hover:text-white hover:bg-purple-500/10 transition-all"
                      >
                        Login
                      </Link>
                      <Link
                        to="/register"
                        className="text-center px-4 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg shadow-purple-500/20 font-medium"
                      >
                        Sign Up
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Floating Action Button for Mobile (Quick Access) */}
      {!isOpen && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="fixed bottom-6 right-6 z-40 lg:hidden"
        >
          <Link
            to={user ? "/dashboard" : "/register"}
            className="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/30 hover:from-purple-700 hover:to-blue-700 transition-all"
          >
            {user ? <FaUserCircle size={24} /> : <HiOutlineSparkles size={24} />}
          </Link>
        </motion.div>
      )}
    </>
  );
};

export default Navbar;