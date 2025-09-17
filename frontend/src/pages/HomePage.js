import React from 'react';
import styled from 'styled-components';
import ChatInterface from '../components/ChatInterface';

const HomeContainer = styled.div`
  padding: 40px 20px;
  max-width: 1200px;
  margin: 0 auto;
`;

const WelcomeSection = styled.div`
  text-align: center;
  margin-bottom: 40px;
  color: white;
  
  h1 {
    font-size: 2.5rem;
    margin-bottom: 16px;
    font-weight: 700;
    
    @media (max-width: 768px) {
      font-size: 2rem;
    }
  }
  
  p {
    font-size: 1.2rem;
    opacity: 0.9;
    max-width: 600px;
    margin: 0 auto;
    line-height: 1.6;
    
    @media (max-width: 768px) {
      font-size: 1rem;
    }
  }
`;

const StatsSection = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
`;

const StatCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 24px;
  text-align: center;
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
  
  .stat-number {
    font-size: 2rem;
    font-weight: 700;
    margin-bottom: 8px;
  }
  
  .stat-label {
    font-size: 0.9rem;
    opacity: 0.8;
  }
`;

const ChatSection = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 32px;
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

const HomePage = ({ user }) => {
  return (
    <HomeContainer>
      <WelcomeSection>
        <h1>
          Welcome, {user?.name || 'Farmer'}!
        </h1>
        <p>
          Chat with our AI-powered agricultural assistant. Ask about your crops, pests, weather, 
          subsidies, and farming practices for expert guidance.
        </p>
      </WelcomeSection>
      
      <StatsSection>
        <StatCard>
          <div className="stat-number">24/7</div>
          <div className="stat-label">Service Hours</div>
        </StatCard>
        <StatCard>
          <div className="stat-number">100+</div>
          <div className="stat-label">Crop Types</div>
        </StatCard>
        <StatCard>
          <div className="stat-number">50+</div>
          <div className="stat-label">Pest Diseases</div>
        </StatCard>
        <StatCard>
          <div className="stat-number">English</div>
          <div className="stat-label">Full Support</div>
        </StatCard>
      </StatsSection>
      
      <ChatSection>
        <ChatInterface user={user} />
      </ChatSection>
    </HomeContainer>
  );
};

export default HomePage;