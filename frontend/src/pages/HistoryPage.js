import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaCalendarAlt, FaComments, FaTrash, FaEye } from 'react-icons/fa';
import { getConversationHistory } from '../services/api';
import toast from 'react-hot-toast';

const HistoryContainer = styled.div`
  max-width: 1000px;
  margin: 40px auto;
  padding: 40px 20px;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 40px;
  color: white;
  
  h1 {
    font-size: 2.5rem;
    margin-bottom: 16px;
    
    @media (max-width: 768px) {
      font-size: 2rem;
    }
  }
  
  p {
    font-size: 1.2rem;
    opacity: 0.9;
  }
`;

const FilterSection = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 32px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
  
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
  
  label {
    color: white;
    font-weight: 600;
    margin-right: 8px;
  }
  
  select, input {
    padding: 8px 12px;
    border: 1px solid rgba(255, 255, 255, 0.3);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.1);
    color: white;
    font-family: 'Inter, system-ui', sans-serif;
    
    &::placeholder {
      color: rgba(255, 255, 255, 0.7);
    }
    
    option {
      background: #333;
      color: white;
    }
  }
`;

const ConversationsList = styled.div`
  display: grid;
  gap: 24px;
`;

const ConversationCard = styled.div`
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  }
`;

const ConversationHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
`;

const ConversationTitle = styled.h3`
  color: #333;
  margin: 0;
  font-size: 1.2rem;
`;

const ConversationMeta = styled.div`
  display: flex;
  gap: 16px;
  align-items: center;
  color: #666;
  font-size: 0.9rem;
  
  @media (max-width: 768px) {
    gap: 12px;
  }
  
  .meta-item {
    display: flex;
    align-items: center;
    gap: 4px;
  }
`;

const ConversationPreview = styled.div`
  margin-bottom: 16px;
  
  .message {
    background: #f8f9fa;
    padding: 12px;
    border-radius: 8px;
    margin-bottom: 8px;
    border-left: 4px solid #28a745;
    
    .sender {
      font-weight: 600;
      color: #28a745;
      margin-bottom: 4px;
    }
    
    .text {
      color: #333;
      line-height: 1.5;
    }
    
    &:last-child {
      margin-bottom: 0;
    }
  }
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
  
  button {
    padding: 8px 16px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-size: 0.9rem;
    transition: all 0.3s ease;
    
    &.view {
      background: #28a745;
      color: white;
      
      &:hover {
        background: #218838;
      }
    }
    
    &.delete {
      background: #dc3545;
      color: white;
      
      &:hover {
        background: #c82333;
      }
    }
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
  color: white;
  
  .spinner {
    margin-right: 12px;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: white;
  
  h3 {
    margin-bottom: 16px;
    font-size: 1.5rem;
  }
  
  p {
    opacity: 0.8;
    margin-bottom: 24px;
  }
  
  .cta-button {
    background: #28a745;
    color: white;
    padding: 12px 24px;
    border: none;
    border-radius: 8px;
    font-size: 1rem;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      background: #218838;
      transform: translateY(-2px);
    }
  }
`;

const HistoryPage = ({ user }) => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (user?.id) {
      fetchConversations();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await getConversationHistory(user.id);
      setConversations(response.data.conversations || []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast.error('Error loading conversation history');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConversation = async (conversationId) => {
    if (!window.confirm('Delete this conversation?')) {
      return;
    }

    try {
      // Delete conversation API call would go here
      toast.success('Conversation deleted');
      fetchConversations(); // Refresh list
    } catch (error) {
      console.error('Error deleting conversation:', error);
      toast.error('Error deleting conversation');
    }
  };

  const filteredConversations = conversations.filter(conv => {
    const matchesFilter = filter === 'all' || conv.status === filter;
    const matchesSearch = !searchQuery || 
      conv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.messages.some(msg => 
        msg.text.toLowerCase().includes(searchQuery.toLowerCase())
      );
    
    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <HistoryContainer>
        <LoadingSpinner>
          <div className="loading-spinner spinner"></div>
          <span>Loading history...</span>
        </LoadingSpinner>
      </HistoryContainer>
    );
  }

  if (!user?.id) {
    return (
      <HistoryContainer>
        <EmptyState>
          <h3>Create Profile to View History</h3>
          <p>
            Complete your profile first to save your conversations
          </p>
        </EmptyState>
      </HistoryContainer>
    );
  }

  return (
    <HistoryContainer>
      <Header>
        <h1>Conversation History</h1>
        <p>
          View your previous conversations and advice
        </p>
      </Header>

      <FilterSection>
        <div>
          <label>Filter:</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="escalated">Escalated</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
        
        <div>
          <label>Search:</label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
          />
        </div>
      </FilterSection>

      {filteredConversations.length === 0 ? (
        <EmptyState>
          <h3>No conversations found</h3>
          <p>
            {searchQuery || filter !== 'all' 
              ? 'Try changing the filter or search terms'
              : 'Start chatting with the AI Agricultural Assistant'
            }
          </p>
          <button 
            className="cta-button"
            onClick={() => window.location.href = '/chat'}
          >
            Start New Conversation
          </button>
        </EmptyState>
      ) : (
        <ConversationsList>
          {filteredConversations.map((conversation) => (
            <ConversationCard key={conversation._id}>
              <ConversationHeader>
                <ConversationTitle>
                  {conversation.title || 'New Conversation'}
                </ConversationTitle>
                
                <ConversationMeta>
                  <div className="meta-item">
                    <FaCalendarAlt />
                    <span>{new Date(conversation.lastActivity).toLocaleDateString('en-US')}</span>
                  </div>
                  <div className="meta-item">
                    <FaComments />
                    <span>{conversation.messages?.length || 0} messages</span>
                  </div>
                </ConversationMeta>
              </ConversationHeader>

              <ConversationPreview>
                {conversation.messages?.slice(-2).map((message, index) => (
                  <div key={index} className="message">
                    <div className="sender">
                      {message.sender === 'user' ? 'You' : 'AI Assistant'}
                    </div>
                    <div className="text">
                      {message.text.length > 150 
                        ? `${message.text.substring(0, 150)}...`
                        : message.text
                      }
                    </div>
                  </div>
                ))}
              </ConversationPreview>

              <ActionButtons>
                <button 
                  className="view"
                  onClick={() => window.location.href = `/chat?conversation=${conversation._id}`}
                >
                  <FaEye style={{ marginRight: '8px' }} />
                  View
                </button>
                <button 
                  className="delete"
                  onClick={() => handleDeleteConversation(conversation._id)}
                >
                  <FaTrash style={{ marginRight: '8px' }} />
                  Delete
                </button>
              </ActionButtons>
            </ConversationCard>
          ))}
        </ConversationsList>
      )}
    </HistoryContainer>
  );
};

export default HistoryPage;