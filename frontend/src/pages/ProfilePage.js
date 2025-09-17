import React from 'react';
import styled from 'styled-components';
import UserProfile from '../components/UserProfile';

const ProfilePageContainer = styled.div`
  min-height: 100vh;
  padding: 40px 20px;
`;

const ProfilePage = ({ user, onProfileUpdate }) => {
  return (
    <ProfilePageContainer>
      <UserProfile 
        user={user} 
        onProfileComplete={onProfileUpdate} 
      />
    </ProfilePageContainer>
  );
};

export default ProfilePage;