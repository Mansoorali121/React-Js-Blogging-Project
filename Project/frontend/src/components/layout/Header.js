import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FiMenu, FiX, FiSun, FiMoon, FiUser, FiPenTool, FiHome, FiLogOut, FiSearch, FiEdit3, FiUsers } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const HeaderContainer = styled.header`
  background-color: ${props => props.theme.colors.surface};
  border-bottom: 1px solid ${props => props.theme.colors.border};
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 100;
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
  font-size: 1.5rem;
  font-weight: bold;
  color: ${props => props.theme.colors.primary};
  text-decoration: none;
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
  color: ${props => props.theme.colors.text};
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background-color: ${props => props.theme.colors.primary};
    color: white;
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
  const { isAuthenticated, user, logout } = useAuth();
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
          BlogPlatform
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
              <NavLink to="/blog-editor" theme={theme}>
                <FiEdit3 />
                New Post
              </NavLink>
              <NavLink to="/create-blog" theme={theme}>
                <FiPenTool />
                Write
              </NavLink>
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
                <DropdownItem 
                  to="/blog-editor" 
                  onClick={() => setIsUserMenuOpen(false)}
                  theme={theme}
                >
                  <FiEdit3 />
                  New Post
                </DropdownItem>
                {user?.role === 'admin' && (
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
