import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaArrowLeft, FaDownload, FaSearch, FaCalendarAlt } from 'react-icons/fa';
import { getConversation } from '../services/api';
import toast from 'react-hot-toast';

const HistoryContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  min-height: 600px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #e9ecef;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  background: #6c757d;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #5a6268;
  }
`;

const ConversationInfo = styled.div`
  flex: 1;
  margin: 0 20px;
  
  @media (max-width: 768px) {
    margin: 0;
    width: 100%;
  }
  
  h2 {
    color: #333;
    margin: 0 0 8px 0;
    font-size: 1.5rem;
  }
  
  .meta {
    color: #666;
    font-size: 0.9rem;
    display: flex;
    gap: 16px;
    align-items: center;
    
    @media (max-width: 768px) {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }
  }
`;

const Actions = styled.div`
  display: flex;
  gap: 12px;
  
  @media (max-width: 768px) {
    width: 100%;
    justify-content: flex-end;
  }
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  
  &.export {
    background: #28a745;
    color: white;
    
    &:hover {
      background: #218838;
    }
  }
  
  &.search {
    background: #17a2b8;
    color: white;
    
    &:hover {
      background: #138496;
    }
  }
`;

const SearchBox = styled.div`
  margin-bottom: 24px;
  position: relative;
  
  input {
    width: 100%;
    padding: 12px 16px 12px 40px;
    border: 2px solid #e9ecef;
    border-radius: 8px;
    font-size: 1rem;
    font-family: 'Inter, system-ui', sans-serif;
    
    &:focus {
      outline: none;
      border-color: #28a745;
    }
  }
  
  .search-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: #6c757d;
  }
`;

const MessagesContainer = styled.div`
  max-height: 500px;
  overflow-y: auto;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  background: #f8f9fa;
`;

const Message = styled.div`
  margin-bottom: 16px;
  padding: 12px;
  border-radius: 8px;
  
  &.user {
    background: #28a745;
    color: white;
    margin-left: 20%;
    text-align: right;
  }
  
  &.bot {
    background: white;
    color: #333;
    margin-right: 20%;
    border: 1px solid #e9ecef;
  }
  
  .message-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    font-size: 0.8rem;
    opacity: 0.8;
  }
  
  .message-text {
    line-height: 1.6;
    word-wrap: break-word;
  }
  
  .message-image {
    margin-top: 8px;
    
    img {
      max-width: 200px;
      border-radius: 8px;
    }
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
  
  .spinner {
    margin-right: 12px;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px;
  color: #666;
  
  h3 {
    margin-bottom: 16px;
  }
`;

const ConversationHistory = ({ conversationId, onClose, user }) => {
  const [conversation, setConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    if (conversationId) {
      fetchConversation();
    }
  }, [conversationId]);

  const fetchConversation = async () => {
    try {
      setLoading(true);
      const response = await getConversation(conversationId);
      setConversation(response.data.conversation);
    } catch (error) {
      console.error('Error fetching conversation:', error);
      toast.error('Unable to load conversation details');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!conversation) return;

    const exportData = {
      title: conversation.title,
      date: conversation.createdAt,
      user: user?.name,
      messages: conversation.messages.map(msg => ({
        sender: msg.sender,
        text: msg.text,
        timestamp: msg.createdAt,
        type: msg.messageType
      }))
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `conversation-${conversationId}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    toast.success('Conversation downloaded');
  };

  const filteredMessages = conversation?.messages?.filter(msg =>
    !searchTerm || msg.text.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (loading) {
    return (
      <HistoryContainer>
        <LoadingSpinner>
          <div className="loading-spinner spinner"></div>
          <span>Loading conversation...</span>
        </LoadingSpinner>
      </HistoryContainer>
    );
  }

  if (!conversation) {
    return (
      <HistoryContainer>
        <EmptyState>
          <h3>Conversation not found</h3>
          <p>The requested conversation is not available or has been deleted.</p>
          <BackButton onClick={onClose}>
            <FaArrowLeft />
            <span>Go Back</span>
          </BackButton>
        </EmptyState>
      </HistoryContainer>
    );
  }

  return (
    <HistoryContainer>
      <Header>
        <BackButton onClick={onClose}>
          <FaArrowLeft />
          <span>Back</span>
        </BackButton>
        
        <ConversationInfo>
          <h2>
            {conversation.title || 'New Conversation'}
          </h2>
          <div className="meta">
            <span>
              <FaCalendarAlt style={{ marginRight: '4px' }} />
              {new Date(conversation.createdAt).toLocaleDateString('en-US')}
            </span>
            <span>{conversation.messages?.length || 0} messages</span>
            <span>Status: {conversation.status}</span>
          </div>
        </ConversationInfo>
        
        <Actions>
          <ActionButton 
            className="search"
            onClick={() => setShowSearch(!showSearch)}
          >
            <FaSearch />
            <span>Search</span>
          </ActionButton>
          <ActionButton 
            className="export"
            onClick={handleExport}
          >
            <FaDownload />
            <span>Download</span>
          </ActionButton>
        </Actions>
      </Header>

      {showSearch && (
        <SearchBox>
          <FaSearch className="search-icon" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search in messages..."
          />
        </SearchBox>
      )}

      <MessagesContainer>
        {filteredMessages.length === 0 ? (
          <EmptyState>
            <h3>No messages found</h3>
            <p>
              {searchTerm 
                ? 'No messages match your search term'
                : 'No messages in this conversation'
              }
            </p>
          </EmptyState>
        ) : (
          filteredMessages.map((message, index) => (
            <Message key={index} className={message.sender}>
              <div className="message-header">
                <span>
                  {message.sender === 'user' ? 'You' : 'AI Assistant'}
                </span>
                <span>
                  {new Date(message.createdAt || Date.now()).toLocaleTimeString('en-US')}
                </span>
              </div>
              
              <div className="message-text">
                {message.text}
              </div>
              
              {message.imageUrl && (
                <div className="message-image">
                  <img src={message.imageUrl} alt="Message image" />
                </div>
              )}
            </Message>
          ))
        )}
      </MessagesContainer>
    </HistoryContainer>
  );
};

export default ConversationHistory;