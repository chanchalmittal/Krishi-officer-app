# Krishi Officer - AI-Powered Digital Agricultural Assistant

A comprehensive web application providing AI-powered agricultural assistance to farmers through voice, text, and image-based queries.

## Features

- **Multi-Language Support**: Complete UI and voice support for English language
- **Multi-Input Interface**: Voice, text, and image upload capabilities
- **AI-Powered Advice**: Context-aware agricultural recommendations
- **Crop Disease Detection**: Image-based plant disease diagnosis
- **Expert Escalation**: Direct connection to agricultural officers
- **Conversation History**: Track and review past interactions
- **Responsive Design**: Works seamlessly on mobile and desktop

## Technology Stack

### Frontend
- React.js 18
- Styled Components
- React Router
- Axios for API calls
- Web Speech API for voice recognition

### Backend
- Node.js with Express
- MongoDB with Mongoose
- OpenAI/HuggingFace API integration
- Multer for file uploads
- Nodemailer for email notifications

## Project Structure

```
krishi-officer-app/
├── frontend/           # React frontend application
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── pages/      # Main application pages
│   │   ├── services/   # API integration services
│   │   ├── utils/      # Helper functions
│   │   └── styles/     # Global styles and themes
├── backend/            # Node.js backend API
│   ├── models/         # Database schemas
│   ├── routes/         # API route definitions
│   ├── middleware/     # Custom middleware
│   ├── services/       # Business logic services
│   └── utils/          # Helper utilities
└── docs/              # Documentation files
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB database
- OpenAI API key (or HuggingFace API key)

### Installation

1. Clone the repository and install dependencies:
```bash
npm run install:all
```

2. Set up environment variables:
```bash
# Backend (.env file)
MONGODB_URI=your_mongodb_connection_string
OPENAI_API_KEY=your_openai_api_key
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
PLANT_API_KEY=your_plant_disease_api_key
```

3. Start the development servers:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000` and the backend at `http://localhost:5000`.

## API Documentation

### Main Endpoints
- `POST /api/chat` - Process chat messages
- `POST /api/upload-image` - Upload and analyze plant images
- `POST /api/user/profile` - Manage user profiles
- `POST /api/escalate` - Escalate queries to officers
- `GET /api/conversations` - Retrieve conversation history

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.