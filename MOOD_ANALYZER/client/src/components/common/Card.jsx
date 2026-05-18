import React from 'react';
import { motion } from 'framer-motion';

const Card = ({
  children,
  className = '',
  hover = true,
  padding = 'normal',
  ...props
}) => {
  const paddingClasses = {
    none: '',
    small: 'p-4',
    normal: 'p-6',
    large: 'p-8',
  };

  const baseClasses = 'bg-white rounded-xl shadow-sm border border-secondary-200 transition-all duration-200';

  const classes = `${baseClasses} ${paddingClasses[padding]} ${hover ? 'hover:shadow-md hover:-translate-y-0.5' : ''
    } ${className}`;

  return (
    <motion.div
      className={classes}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;