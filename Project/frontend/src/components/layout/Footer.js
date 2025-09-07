import React from 'react';
import styled from 'styled-components';
import { useTheme } from '../../context/ThemeContext';

const FooterContainer = styled.footer`
  background-color: ${props => props.theme.colors.surface};
  border-top: 1px solid ${props => props.theme.colors.border};
  padding: 2rem 0;
  margin-top: auto;
`;

const FooterContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  text-align: center;
`;

const FooterText = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  margin: 0;
`;

const Footer = () => {
  const { theme } = useTheme();

  return (
    <FooterContainer theme={theme}>
      <FooterContent>
        <FooterText theme={theme}>
          © 2025 BlogPlatform. All rights reserved. Built with React, Node.js, and MongoDB.
        </FooterText>
      </FooterContent>
    </FooterContainer>
  );
};

export default Footer;
