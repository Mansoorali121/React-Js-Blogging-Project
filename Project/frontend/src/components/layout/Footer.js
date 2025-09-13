import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { FiHeart, FiTwitter, FiFacebook, FiInstagram, FiLinkedin } from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';

const FooterContainer = styled.footer`
  background: linear-gradient(135deg, #1a365d 0%, #2d3748 100%);
  color: white;
  padding: 3rem 0 1.5rem;
  margin-top: auto;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent 0%, #667eea 50%, transparent 100%);
  }
`;

const FooterContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
`;

const FooterGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    text-align: center;
  }
`;

const FooterSection = styled.div`
  h3 {
    font-size: 1.2rem;
    font-weight: 700;
    margin-bottom: 1rem;
    color: white;
  }

  p, a {
    color: rgba(255, 255, 255, 0.8);
    line-height: 1.6;
    text-decoration: none;
    display: block;
    margin-bottom: 0.5rem;
    transition: color 0.3s ease;
  }

  a:hover {
    color: #667eea;
  }
`;

const SocialLinks = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;

  @media (max-width: 768px) {
    justify-content: center;
  }

  a {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 50%;
    transition: all 0.3s ease;
    margin-bottom: 0;

    &:hover {
      background: #667eea;
      transform: translateY(-2px);
    }
  }
`;

const FooterBottom = styled.div`
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 1.5rem;
  text-align: center;
`;

const FooterText = styled.p`
  color: rgba(255, 255, 255, 0.7);
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 0.2rem;
  }
`;

const BrandName = styled.span`
  font-weight: 800;
  color: white;
  text-transform: uppercase;
  letter-spacing: -0.5px;
`;

const Footer = () => {
  const { theme } = useTheme();

  return (
    <FooterContainer theme={theme}>
      <FooterContent>
        <FooterGrid>
          <FooterSection>
            <h3>The Daily Blog</h3>
            <p>
              Stay informed with the latest insights, perspectives, and stories that matter. 
              Join our community of writers and readers shaping today's conversations.
            </p>
            <SocialLinks>
              <a href="#" aria-label="Twitter">
                <FiTwitter />
              </a>
              <a href="#" aria-label="Facebook">
                <FiFacebook />
              </a>
              <a href="#" aria-label="Instagram">
                <FiInstagram />
              </a>
              <a href="#" aria-label="LinkedIn">
                <FiLinkedin />
              </a>
            </SocialLinks>
          </FooterSection>

          <FooterSection>
            <h3>Quick Links</h3>
            <Link to="/">Home</Link>
            <Link to="/blogs">Discover</Link>
            <Link to="/users">Writers</Link>
            <Link to="/blog-editor">Write</Link>
          </FooterSection>

          <FooterSection>
            <h3>Categories</h3>
            <Link to="/blogs?category=technology">Technology</Link>
            <Link to="/blogs?category=lifestyle">Lifestyle</Link>
            <Link to="/blogs?category=business">Business</Link>
            <Link to="/blogs?category=health">Health</Link>
          </FooterSection>

          <FooterSection>
            <h3>Support</h3>
            <Link to="/contact">Contact Us</Link>
            <Link to="/about">About</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
          </FooterSection>
        </FooterGrid>

        <FooterBottom>
          <FooterText>
            © 2025 <BrandName>The Daily Blog</BrandName> • Made with <FiHeart style={{ color: '#e53e3e' }} /> for the community
          </FooterText>
        </FooterBottom>
      </FooterContent>
    </FooterContainer>
  );
};

export default Footer;
