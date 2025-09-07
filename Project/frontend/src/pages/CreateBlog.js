import React from 'react';
import { useTheme } from '../context/ThemeContext';

const CreateBlog = () => {
  const { theme } = useTheme();

  return (
    <div className="container-sm">
      <div className="card">
        <h2 style={{ color: theme.colors.text }}>Create New Blog Post</h2>
        <p style={{ color: theme.colors.textSecondary }}>
          Blog creation form with rich text editor will be implemented here.
        </p>
      </div>
    </div>
  );
};

export default CreateBlog;
