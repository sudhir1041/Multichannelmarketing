import React, { createContext, useContext, useState } from 'react';
import { toast } from 'react-toastify';

const ErrorContext = createContext();

export const useError = () => {
  const context = useContext(ErrorContext);
  if (!context) {
    throw new Error('useError must be used within ErrorProvider');
  }
  return context;
};

export const ErrorProvider = ({ children }) => {
  const [errors, setErrors] = useState([]);

  const showError = (message, options = {}) => {
    const error = {
      id: Date.now(),
      message,
      type: options.type || 'error',
      duration: options.duration || 5000,
      ...options
    };

    setErrors(prev => [...prev, error]);

    // Also show toast notification
    toast.error(message, {
      position: "top-right",
      autoClose: error.duration,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });

    // Auto remove after duration
    if (error.duration > 0) {
      setTimeout(() => {
        removeError(error.id);
      }, error.duration);
    }

    return error.id;
  };

  const showSuccess = (message, options = {}) => {
    toast.success(message, {
      position: "top-right",
      autoClose: options.duration || 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  const showWarning = (message, options = {}) => {
    toast.warning(message, {
      position: "top-right",
      autoClose: options.duration || 4000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  const removeError = (id) => {
    setErrors(prev => prev.filter(error => error.id !== id));
  };

  const clearAllErrors = () => {
    setErrors([]);
  };

  const handleApiError = (error, context = '') => {
    console.error(`API Error ${context}:`, error);
    
    let message = 'An unexpected error occurred';
    
    if (!navigator.onLine) {
      message = 'No internet connection. Please check your network.';
    } else if (error.message) {
      message = error.message;
    } else if (error.response) {
      // Handle HTTP errors
      const status = error.response.status;
      switch (status) {
        case 400:
          message = 'Invalid request. Please check your input.';
          break;
        case 401:
          message = 'Session expired. Please login again.';
          break;
        case 403:
          message = 'You do not have permission to perform this action.';
          break;
        case 404:
          message = 'The requested resource was not found.';
          break;
        case 500:
          message = 'Server error. Please try again later.';
          break;
        default:
          message = `Error ${status}: ${error.response.statusText || 'Unknown error'}`;
      }
    }
    
    showError(message);
    return message;
  };

  const value = {
    errors,
    showError,
    showSuccess,
    showWarning,
    removeError,
    clearAllErrors,
    handleApiError
  };

  return (
    <ErrorContext.Provider value={value}>
      {children}
    </ErrorContext.Provider>
  );
};