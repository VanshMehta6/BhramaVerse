import React from 'react';
import { Link } from 'react-router-dom';
import { FaHeart } from 'react-icons/fa';
import { GiChakram } from 'react-icons/gi';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black/30 backdrop-blur-lg border-t border-purple-500/20 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <GiChakram className="text-3xl text-purple-400" />
              <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                BrahmaVerse
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Exploring the cosmos within and without through the union of ancient wisdom and modern science.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Explore</h3>
            <ul className="space-y-2">
              <li><Link to="/chakras" className="text-gray-400 hover:text-purple-400 transition-colors">Chakras</Link></li>
              <li><Link to="/cosmic" className="text-gray-400 hover:text-purple-400 transition-colors">Cosmic Phenomena</Link></li>
              <li><Link to="/spiritual" className="text-gray-400 hover:text-purple-400 transition-colors">Spiritual Concepts</Link></li>
              <li><Link to="/meditation" className="text-gray-400 hover:text-purple-400 transition-colors">Meditation</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-white font-semibold mb-4">Resources</h3>
            <ul className="space-y-2">
              <li><Link to="/quiz" className="text-gray-400 hover:text-purple-400 transition-colors">Quiz</Link></li>
              <li><Link to="/timeline" className="text-gray-400 hover:text-purple-400 transition-colors">Cosmic Timeline</Link></li>
              <li><Link to="/reflection" className="text-gray-400 hover:text-purple-400 transition-colors">Reflection Tool</Link></li>
              <li><Link to="/dashboard" className="text-gray-400 hover:text-purple-400 transition-colors">Dashboard</Link></li>
              <li><Link to="/feedback" className="text-gray-400 hover:text-purple-400 transition-colors">Feedback</Link></li>
              <li><Link to="/about" className="text-gray-400 hover:text-purple-400 transition-colors">About</Link></li>
              <li><Link to="/privacy" className="text-gray-400 hover:text-purple-400 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-gray-400 hover:text-purple-400 transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h3 className="text-white font-semibold mb-4">Connect</h3>
            <p className="text-gray-400 text-sm">
              BrahmaVerse is an educational project. Spiritual teachings are presented as traditions, cosmic science as current scientific understanding; comparisons are symbolic analogies, not proof.
            </p>
          </div>
        </div>

        <div className="border-t border-purple-500/20 mt-8 pt-8 text-center">
          <p className="text-gray-400 text-sm flex items-center justify-center gap-1">
            © {currentYear} BrahmaVerse. All rights reserved. | 
            Made with <FaHeart className="text-red-400 mx-1" /> for cosmic explorers
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;