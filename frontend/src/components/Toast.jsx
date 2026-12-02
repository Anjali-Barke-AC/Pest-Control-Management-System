import React from 'react';

export default function Toast({ toast }) {
  if (!toast) return null;

  return (
    <div className={`toast ${toast.isError ? 'error' : ''}`}>
      <i className={`fas ${toast.isError ? 'fa-exclamation-circle' : 'fa-check-circle'}`}></i>
      <span>{toast.message}</span>
    </div>
  );
}
