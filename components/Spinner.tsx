import React from 'react';

interface SpinnerProps {
  message?: string;
}

const Spinner: React.FC<SpinnerProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-indigo-600">
      <div className="relative w-16 h-16 mb-6">
        <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-200 rounded-full animate-pulse"></div>
        <div className="absolute top-0 left-0 w-full h-full border-t-4 border-indigo-600 rounded-full animate-spin"></div>
      </div>
      {message && (
        <p className="text-lg font-medium text-gray-700 animate-pulse text-center max-w-md">
          {message}
        </p>
      )}
    </div>
  );
};

export default Spinner;