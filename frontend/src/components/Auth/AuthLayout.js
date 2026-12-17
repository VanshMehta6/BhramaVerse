import React from 'react';
import { Link } from 'react-router-dom';
import { GiChakram } from 'react-icons/gi';

// Shared shell for Login and Register so both use the same design system as the rest of the site.
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-[80vh] flex items-center justify-center py-16 px-4">
      <div className="panel w-full max-w-md p-8">
        <div className="text-center mb-6">
          <Link to="/" aria-label="BrahmaVerse home" className="inline-flex w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 items-center justify-center mb-3"><GiChakram className="text-2xl text-white" /></Link>
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          {subtitle && <p className="text-sm text-gray-400 mt-1">{subtitle}</p>}
        </div>
        {children}
        {footer && <p className="text-center text-sm text-gray-400 mt-6">{footer}</p>}
      </div>
    </div>
  );
}
