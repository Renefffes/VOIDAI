
import React from 'react';

const VoidBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none bg-black">
      {/* Heavy Industrial Grid */}
      <div className="absolute inset-0 opacity-[0.02]" 
           style={{ 
             backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
             backgroundSize: '100px 100px' 
           }} 
      />
      <div className="absolute inset-0 opacity-[0.01]" 
           style={{ 
             backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
             backgroundSize: '10px 10px' 
           }} 
      />
    </div>
  );
};

export default VoidBackground;
