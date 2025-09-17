import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { FaUser, FaHistory, FaComments, FaHome } from 'react-icons/fa';

const HeaderContainer = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  z-index: 1000;
  padding: 0 20px;
`;

const HeaderContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 80px;
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  
  h1 {
    color: #28a745;
    font-size: 24px;
    font-weight: 700;
    margin: 0;
  }
  
  .logo-icon {
    width: 40px;
    height: 40px;
    background: #28a745;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 20px;
  }
`;

const Navigation = styled.nav`
  display: flex;
  gap: 24px;
  align-items: center;
  
  @media (max-width: 768px) {
    gap: 16px;
  }
`;

const NavLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 8px;
  text-decoration: none;
  color: #333;
  font-weight: 500;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(40, 167, 69, 0.1);
    color: #28a745;
  }
  
  &.active {
    background: #28a745;
    color: white;
  }
  
  @media (max-width: 768px) {
    span {
      display: none;
    }
  }
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  
  .user-avatar {
    width: 36px;
    height: 36px;
    background: #28a745;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 600;
  }
  
  .user-name {
    font-weight: 500;
    color: #333;
    
    @media (max-width: 768px) {
      display: none;
    }
  }
`;

const Header = ({ user }) => {
  const location = useLocation();
  
  const isActive = (path) => location.pathname === path;
  
  const getUserInitial = () => {
    if (user?.name) {
      return user.name.charAt(0).toUpperCase();
    }
    return 'U';
  };

  return (
    <HeaderContainer>
      <HeaderContent>
        <Logo>
          <div className="logo-icon">🌾</div>
          <h1>Krishi Officer</h1>
        </Logo>
        
        <Navigation>
          <NavLink 
            to="/" 
            className={isActive('/') ? 'active' : ''}
          >
            <FaHome />
            <span>Home</span>
          </NavLink>
          
          <NavLink 
            to="/chat" 
            className={isActive('/chat') ? 'active' : ''}
          >
            <FaComments />
            <span>Chat</span>
          </NavLink>
          
          <NavLink 
            to="/history" 
            className={isActive('/history') ? 'active' : ''}
          >
            <FaHistory />
            <span>History</span>
          </NavLink>
          
          <NavLink 
            to="/profile" 
            className={isActive('/profile') ? 'active' : ''}
          >
            <FaUser />
            <span>Profile</span>
          </NavLink>
        </Navigation>
        
        {user && (
          <UserInfo>
            <div className="user-avatar">
              {getUserInitial()}
            </div>
            <div className="user-name">
              {user.name || 'User'}
            </div>
          </UserInfo>
        )}
      </HeaderContent>
    </HeaderContainer>
  );
};

export default Header;