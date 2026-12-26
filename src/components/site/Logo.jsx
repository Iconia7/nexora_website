import React from 'react';
import day from '../../assets/site/logo-day.webp';
import night from '../../assets/site/logo-night.webp';
import { useTheme } from '../../context/ThemeContext';

/** `on` forces the version for a dark or light surface; otherwise follow the theme. */
const Logo = ({ on, className = 'h-12' }) => {
  const { dark } = useTheme();
  const useNight = on ? on === 'dark' : dark;
  return <img src={useNight ? night : day} alt="Nexora Creative Solutions" className={`w-auto ${className}`} />;
};

export default Logo;
