import React from 'react';
const mk = (tag) => ({ children, initial, animate, exit, transition, whileHover, whileTap, variants, ...p }) => React.createElement(tag, p, children);
export const motion = new Proxy({}, { get: (_, tag) => mk(tag) });
export const AnimatePresence = ({ children }) => children;
