import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import styled from 'styled-components';

// Import components
import Header from './components/Header';
import ChatInterface from './components/ChatInterface';
import UserProfile from './components/UserProfile';

// Import pages
import HomePage from './pages/HomePage';
import ProfilePage from './pages/ProfilePage';
import HistoryPage from './pages/HistoryPage';

const AppContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
`;

const MainContent = styled.main`
  padding-top: 80px; /* Account for fixed header */
  min-height: calc(100vh - 80px);
`;

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProfileSetup, setIsProfileSetup] = useState(false);

  useEffect(() => {
    // Check if user profile exists in localStorage
    const checkUserProfile = async () => {
      try {
        const savedProfile = localStorage.getItem('krishiUserProfile');
        if (savedProfile) {
          const profile = JSON.parse(savedProfile);
          setUser(profile);
          setIsProfileSetup(true);
        }
      } catch (error) {
        console.error('Error loading user profile:', error);
      } finally {
        setLoading(false);
      }
    };

    checkUserProfile();
  }, []);

  const handleProfileComplete = (profileData) => {
    setUser(profileData);
    setIsProfileSetup(true);
    localStorage.setItem('krishiUserProfile', JSON.stringify(profileData));
  };

  if (loading) {
    return (
      <AppContainer>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          color: 'white',
          fontSize: '18px'
        }}>
          <div className="loading-spinner"></div>
          <span style={{ marginLeft: '12px' }}>Loading...</span>
        </div>
      </AppContainer>
    );
  }

  return (
    <Router>
      <AppContainer>
        <Header user={user} />
        <MainContent>
          <Routes>
            <Route 
              path="/" 
              element={
                isProfileSetup ? (
                  <HomePage user={user} />
                ) : (
                  <UserProfile onProfileComplete={handleProfileComplete} />
                )
              } 
            />
            <Route 
              path="/profile" 
              element={
                <ProfilePage 
                  user={user} 
                  onProfileUpdate={handleProfileComplete}
                />
              } 
            />
            <Route 
              path="/history" 
              element={<HistoryPage user={user} />} 
            />
            <Route 
              path="/chat" 
              element={
                isProfileSetup ? (
                  <ChatInterface user={user} />
                ) : (
                  <UserProfile onProfileComplete={handleProfileComplete} />
                )
              } 
            />
          </Routes>
        </MainContent>
        
        {/* Toast notifications for user feedback */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
              fontFamily: 'Inter, system-ui, sans-serif',
            },
          }}
        />
      </AppContainer>
    </Router>
  );
}

export default App;