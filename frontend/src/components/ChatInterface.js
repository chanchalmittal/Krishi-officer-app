import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { FaMicrophone, FaStop, FaImage, FaPaperPlane, FaThumbsUp, FaThumbsDown, FaExclamationTriangle } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { sendMessage, uploadImage, escalateQuery } from '../services/api';
import { useSpeechRecognition } from '../services/speechService';

const ChatContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 600px;
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
`;

const ChatHeader = styled.div`
  background: #28a745;
  color: white;
  padding: 20px;
  text-align: center;
  
  h3 {
    margin: 0;
    font-size: 1.2rem;
  }
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #f8f9fa;
`;

const Message = styled.div`
  margin-bottom: 16px;
  
  &.user {
    text-align: right;
    
    .message-bubble {
      background: #28a745;
      color: white;
      margin-left: 20%;
    }
  }
  
  &.bot {
    text-align: left;
    
    .message-bubble {
      background: white;
      color: #333;
      margin-right: 20%;
      border: 1px solid #e9ecef;
    }
  }
  
  .message-bubble {
    display: inline-block;
    padding: 12px 16px;
    border-radius: 16px;
    max-width: 80%;
    line-height: 1.5;
    word-wrap: break-word;
  }
  
  .message-time {
    font-size: 0.8rem;
    opacity: 0.7;
    margin-top: 4px;
  }
  
  .message-actions {
    margin-top: 8px;
    display: flex;
    gap: 8px;
    justify-content: flex-start;
  }
  
  &.user .message-actions {
    justify-content: flex-end;
  }
`;

const ActionButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  color: #6c757d;
  font-size: 14px;
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(0, 0, 0, 0.1);
    color: #333;
  }
  
  &.active {
    color: #28a745;
  }
  
  &.escalate {
    color: #dc3545;
  }
`;

const InputContainer = styled.div`
  padding: 20px;
  background: white;
  border-top: 1px solid #e9ecef;
`;

const InputRow = styled.div`
  display: flex;
  gap: 12px;
  align-items: flex-end;
`;

const TextInput = styled.textarea`
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #e9ecef;
  border-radius: 12px;
  resize: none;
  min-height: 48px;
  max-height: 120px;
  font-family: 'Roboto', sans-serif;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: #28a745;
  }
  
  &::placeholder {
    color: #6c757d;
  }
`;

const InputButton = styled.button`
  width: 48px;
  height: 48px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  
  &.primary {
    background: #28a745;
    color: white;
    
    &:hover:not(:disabled) {
      background: #218838;
    }
  }
  
  &.secondary {
    background: #6c757d;
    color: white;
    
    &:hover:not(:disabled) {
      background: #5a6268;
    }
  }
  
  &.recording {
    background: #dc3545;
    color: white;
    animation: pulse 1.5s infinite;
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  
  @keyframes pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.1); }
    100% { transform: scale(1); }
  }
`;

const ImagePreview = styled.div`
  margin-top: 12px;
  
  img {
    max-width: 200px;
    max-height: 200px;
    border-radius: 8px;
    border: 2px solid #e9ecef;
  }
  
  .image-actions {
    margin-top: 8px;
    display: flex;
    gap: 8px;
  }
`;

const ChatInterface = ({ user }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: `Hello ${user?.name || 'Farmer'}! I am your AI Agricultural Assistant. Ask me anything about crops, pests, weather, subsidies, and farming practices.`,
      sender: 'bot',
      timestamp: new Date(),
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  
  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    isSupported
  } = useSpeechRecognition('en-US'); // English locale

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (transcript) {
      setInputText(transcript);
    }
  }, [transcript]);

  const handleSendMessage = async () => {
    if (!inputText.trim() && !selectedImage) return;

    const newMessage = {
      id: Date.now(),
      text: inputText,
      sender: 'user',
      timestamp: new Date(),
      image: selectedImage
    };

    setMessages(prev => [...prev, newMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      let response;
      
      if (selectedImage) {
        // Send image for analysis
        response = await uploadImage(selectedImage, inputText, user);
      } else {
        // Send text message
        response = await sendMessage(inputText, user);
      }

      const botMessage = {
        id: Date.now() + 1,
        text: response.data.response,
        sender: 'bot',
        timestamp: new Date(),
        messageId: response.data.messageId,
        canEscalate: response.data.canEscalate
      };

      setMessages(prev => [...prev, botMessage]);
      setSelectedImage(null);
      
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Error sending message');
      
      const errorMessage = {
        id: Date.now() + 1,
        text: 'Sorry, something went wrong. Please try again.',
        sender: 'bot',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('Image must be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage({
          file,
          preview: e.target.result,
          name: file.name
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleFeedback = async (messageId, feedback) => {
    try {
      // Send feedback to backend
      await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messageId,
          feedback,
          userId: user?.id
        })
      });
      
      toast.success('Feedback submitted!');
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error('Error submitting feedback');
    }
  };

  const handleEscalate = async (messageId, messageText) => {
    try {
      await escalateQuery(messageText, user);
      toast.success('Question sent to agricultural officer');
    } catch (error) {
      console.error('Error escalating query:', error);
      toast.error('Error escalating question');
    }
  };

  return (
    <ChatContainer>
      <ChatHeader>
        <h3>AI Agricultural Assistant</h3>
      </ChatHeader>
      
      <MessagesContainer>
        {messages.map((message) => (
          <Message key={message.id} className={message.sender}>
            <div className="message-bubble">
              {message.image && (
                <div style={{ marginBottom: '8px' }}>
                  <img 
                    src={message.image.preview} 
                    alt="അപ്‌ലോഡ് ചെയ്ത ചിത്രം"
                    style={{ maxWidth: '200px', borderRadius: '8px' }}
                  />
                </div>
              )}
              {message.text}
            </div>
            <div className="message-time">
              {message.timestamp.toLocaleTimeString('en-US')}
            </div>
            
            {message.sender === 'bot' && (
              <div className="message-actions">
                <ActionButton 
                  onClick={() => handleFeedback(message.messageId, 'positive')}
                  title="Good Answer"
                >
                  <FaThumbsUp />
                </ActionButton>
                <ActionButton 
                  onClick={() => handleFeedback(message.messageId, 'negative')}
                  title="Poor Answer"
                >
                  <FaThumbsDown />
                </ActionButton>
                {message.canEscalate && (
                  <ActionButton 
                    className="escalate"
                    onClick={() => handleEscalate(message.messageId, message.text)}
                    title="Send to Agricultural Officer"
                  >
                    <FaExclamationTriangle />
                  </ActionButton>
                )}
              </div>
            )}
          </Message>
        ))}
        
        {isLoading && (
          <Message className="bot">
            <div className="message-bubble">
              <div className="loading-spinner"></div>
              <span style={{ marginLeft: '12px' }}>ഉത്തരം തയ്യാറാക്കുന്നു...</span>
            </div>
          </Message>
        )}
        
        <div ref={messagesEndRef} />
      </MessagesContainer>
      
      <InputContainer>
        {selectedImage && (
          <ImagePreview>
            <img src={selectedImage.preview} alt="Preview" />
            <div className="image-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setSelectedImage(null)}
              >
                Remove
              </button>
            </div>
          </ImagePreview>
        )}
        
        <InputRow>
          <TextInput
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your question here..."
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
          />
          
          <InputButton
            className="secondary"
            onClick={() => fileInputRef.current?.click()}
            title="Upload Image"
          >
            <FaImage />
          </InputButton>
          
          {isSupported && (
            <InputButton
              className={isListening ? 'recording' : 'secondary'}
              onClick={handleVoiceInput}
              title={isListening ? 'Stop Recording' : 'Voice Input'}
            >
              {isListening ? <FaStop /> : <FaMicrophone />}
            </InputButton>
          )}
          
          <InputButton
            className="primary"
            onClick={handleSendMessage}
            disabled={isLoading || (!inputText.trim() && !selectedImage)}
            title="Send Message"
          >
            <FaPaperPlane />
          </InputButton>
        </InputRow>
        
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageUpload}
          accept="image/*"
          style={{ display: 'none' }}
        />
      </InputContainer>
    </ChatContainer>
  );
};

export default ChatInterface;