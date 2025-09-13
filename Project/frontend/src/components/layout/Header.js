import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FiMenu, FiX, FiSun, FiMoon, FiUser, FiHome, FiLogOut, FiSearch, FiEdit3, FiUsers } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const HeaderContainer = styled.header`
  background: linear-gradient(135deg, #ffffff 0%, #f7fafc 100%);
  border-bottom: 2px solid #e2e8f0;
  padding: 1.2rem 0;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  backdrop-filter: blur(8px);
`;

const Nav = styled.nav`
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
`;

const Logo = styled(Link)`
  font-size: 1.8rem;
  font-weight: 900;
  color: #1a365d;
  text-decoration: none;
  text-transform: uppercase;
  letter-spacing: -0.5px;
  
  &:hover {
    color: #2d3748;
    transform: scale(1.02);
    transition: all 0.2s ease;
  }
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 2rem;

  @media (max-width: 768px) {
    display: ${props => props.isOpen ? 'flex' : 'none'};
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background-color: ${props => props.theme.colors.surface};
    flex-direction: column;
    padding: 1rem;
    border-bottom: 1px solid ${props => props.theme.colors.border};
  }
`;

const NavLink = styled(Link)`
  color: #4a5568;
  text-decoration: none;
  padding: 0.7rem 1.2rem;
  border-radius: 25px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  font-size: 0.95rem;
  position: relative;

  &:hover {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
  }

  &:active {
    transform: translateY(0);
  }
`;

const UserMenu = styled.div`
  position: relative;
  display: inline-block;
`;

const UserMenuButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.text};
  padding: 0.5rem;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const UserMenuDropdown = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  background-color: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  min-width: 200px;
  box-shadow: ${props => props.theme.shadows.lg};
  z-index: 1000;
  display: ${props => props.isOpen ? 'block' : 'none'};
`;

const DropdownItem = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  color: ${props => props.theme.colors.text};
  text-decoration: none;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: ${props => props.theme.colors.primary};
    color: white;
  }
`;

const DropdownButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  color: ${props => props.theme.colors.text};
  background: none;
  border: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: ${props => props.theme.colors.primary};
    color: white;
  }
`;

const MobileMenuButton = styled.button`
  display: none;
  background: none;
  border: none;
  color: ${props => props.theme.colors.text};
  font-size: 1.5rem;
  cursor: pointer;

  @media (max-width: 768px) {
    display: block;
  }
`;

const Header = () => {
  const { isAuthenticated, user, logout, canWrite, isAdmin, getRoleDisplayName } = useAuth();
  const { isDarkMode, toggleTheme, theme } = useTheme();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsUserMenuOpen(false);
  };

  return (
    <HeaderContainer theme={theme}>
      <Nav>
        <Logo to="/" theme={theme}>
          Daily Blog
        </Logo>

        <NavLinks isOpen={isMobileMenuOpen} theme={theme}>
          <NavLink to="/" theme={theme}>
            <FiHome />
            Home
          </NavLink>
          <NavLink to="/blogs" theme={theme}>
            <FiSearch />
            Discover
          </NavLink>
          <NavLink to="/users" theme={theme}>
            <FiUsers />
            Writers
          </NavLink>
          
          {isAuthenticated ? (
            <>
              <NavLink to="/profile" theme={theme}>
                <FiUser />
                Profile
              </NavLink>
              {canWrite() && (
                <NavLink to="/blog-editor" theme={theme}>
                  <FiEdit3 />
                  Write
                </NavLink>
              )}
            </>
          ) : (
            <>
              <NavLink to="/login" theme={theme}>
                Login
              </NavLink>
              <NavLink to="/register" theme={theme}>
                Sign Up
              </NavLink>
            </>
          )}
        </NavLinks>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={toggleTheme}
            style={{
              background: 'none',
              border: 'none',
              color: theme.colors.text,
              fontSize: '1.2rem',
              cursor: 'pointer'
            }}
          >
            {isDarkMode ? <FiSun /> : <FiMoon />}
          </button>

          {isAuthenticated && (
            <UserMenu>
              <UserMenuButton
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                theme={theme}
              >
                <FiUser />
                {user?.firstName} 
                <span style={{ fontSize: '0.8rem', opacity: '0.7', marginLeft: '0.5rem' }}>
                  ({getRoleDisplayName(user?.role)})
                </span>
              </UserMenuButton>
              <UserMenuDropdown isOpen={isUserMenuOpen} theme={theme}>
                <DropdownItem 
                  to="/profile" 
                  onClick={() => setIsUserMenuOpen(false)}
                  theme={theme}
                >
                  <FiUser />
                  Profile
                </DropdownItem>
                {canWrite() && (
                  <DropdownItem 
                    to="/blog-editor" 
                    onClick={() => setIsUserMenuOpen(false)}
                    theme={theme}
                  >
                    <FiEdit3 />
                    New Post
                  </DropdownItem>
                )}
                {isAdmin() && (
                  <DropdownItem 
                    to="/admin" 
                    onClick={() => setIsUserMenuOpen(false)}
                    theme={theme}
                  >
                    Admin Panel
                  </DropdownItem>
                )}
                <DropdownButton onClick={handleLogout} theme={theme}>
                  <FiLogOut />
                  Logout
                </DropdownButton>
              </UserMenuDropdown>
            </UserMenu>
          )}

          <MobileMenuButton
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            theme={theme}
          >
            {isMobileMenuOpen ? <FiX /> : <FiMenu />}
          </MobileMenuButton>
        </div>
      </Nav>
    </HeaderContainer>
  );
};

export default Header;
