import React from 'react';
import { useTheme } from '../context/ThemeContext';

const EditBlog = () => {
  const { theme } = useTheme();

  return (
    <div className="container-sm">
      <div className="card">
        <h2 style={{ color: theme.colors.text }}>Edit Blog Post</h2>
        <p style={{ color: theme.colors.textSecondary }}>
          Blog editing functionality will be implemented here.
        </p>
      </div>
    </div>
  );
};

export default EditBlog;
