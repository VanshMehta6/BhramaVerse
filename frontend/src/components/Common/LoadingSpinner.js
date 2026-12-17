import React from 'react';
import { motion } from 'framer-motion';
import { GiChakram } from 'react-icons/gi';

const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[200px]">
      <motion.div
        animate={{ 
          rotate: 360,
          scale: [1, 1.2, 1],
        }}
        transition={{ 
          duration: 2,
          repeat: Infinity,
          ease: "linear"
        }}
      >
        <GiChakram className="text-6xl text-purple-400" />
      </motion.div>
      <p className="mt-4 text-gray-400">{message}</p>
    </div>
  );
};

export default LoadingSpinner;