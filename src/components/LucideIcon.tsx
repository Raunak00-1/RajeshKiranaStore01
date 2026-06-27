/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import * as Icons from 'lucide-react';

interface LucideIconProps {
  name: string;
  className?: string;
  size?: number;
  onClick?: (e: React.MouseEvent) => void;
}

export const LucideIcon: React.FC<LucideIconProps> = ({ 
  name, 
  className = '', 
  size = 20, 
  onClick 
}) => {
  // Safe lookup with fallback
  const IconComponent = (Icons as any)[name] || Icons.ShoppingBag;
  
  return (
    <IconComponent 
      className={className} 
      size={size} 
      onClick={onClick}
    />
  );
};

export default LucideIcon;
