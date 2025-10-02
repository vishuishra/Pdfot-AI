# PDF Chatbot System

A production-ready AI chatbot system that processes PDF documents and provides contextual answers with citations. Built with Node.js, React, TypeScript, and powered by Pinecone and OpenAI.

## Features

- 📄 **PDF Document Processing**: Upload and process PDF documents with intelligent chunking
- 🤖 **AI-Powered Chat**: Ask questions about your documents and get contextual answers
- 📚 **Citation System**: Get accurate citations with page references
- 🔊 **Text-to-Speech**: Listen to responses with high-quality voice synthesis
- 💬 **ChatGPT-like Interface**: Familiar and intuitive chat interface
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- ⚡ **Real-time Processing**: Fast document processing and instant responses

## Technology Stack

### Backend
- **Node.js 20+** with TypeScript
- **Express.js** for API routes
- **MongoDB** with Mongoose for data storage
- **Pinecone** for vector search and document processing
- **OpenAI API** for embeddings, chat completion, and TTS
- **Multer** for file upload handling

### Frontend
- **React 18+** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Zustand** for state management
- **React Query** for data fetching
- **React Router** for navigation

## Quick Start

### Prerequisites

- Node.js 20+ and npm
- MongoDB (local or Atlas)
- Pinecone account and API key
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd pdf-chatbot
   ```

2. **Set up the backend**
   ```bash
   cd backend
   npm install
   cp env.example .env
   # Edit .env with your API keys
   npm run dev
   ```

3. **Set up the frontend**
   ```bash
   cd ../frontend
   npm install
   cp env.example .env
   # Edit .env with your API URL
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001/api

### Environment Variables

#### Backend (.env)
```env
# Server Configuration
PORT=3001
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/pdf-chatbot
MONGODB_DB_NAME=pdf_chatbot

# Pinecone Configuration
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_ENVIRONMENT=your_pinecone_environment_here
PINECONE_INDEX_NAME=pdf-chatbot-index

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# File Upload Configuration
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=application/pdf

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
```

#### Frontend (.env)
```env
VITE_API_URL=http://localhost:3001/api
```

## API Endpoints

### Chat Management
- `POST /api/chat/sessions` - Create new chat session
- `GET /api/chat/sessions` - Get user's chat sessions
- `GET /api/chat/sessions/:id` - Get specific chat session
- `DELETE /api/chat/sessions/:id` - Delete chat session
- `POST /api/chat/sessions/:id/messages` - Send message to chat

### Document Management
- `POST /api/documents/upload` - Upload PDF document
- `GET /api/documents` - List uploaded documents
- `DELETE /api/documents/:id` - Delete document
- `GET /api/documents/:id/status` - Check processing status

### Audio Services
- `POST /api/audio/synthesize` - Convert text to speech
- `GET /api/audio/:id` - Get audio file

## Development

### Backend Development
```bash
cd backend
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run format       # Format code with Prettier
```

### Frontend Development
```bash
cd frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Docker Development
```bash
# Build and run with Docker Compose
docker-compose up --build

# Run individual services
docker-compose up backend
docker-compose up frontend
```

## Project Structure

```
pdf-chatbot/
├── backend/                 # Node.js backend
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # API controllers
│   │   ├── middleware/     # Express middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic services
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utility functions
│   ├── Dockerfile
│   └── package.json
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── stores/         # State management
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utility functions
│   ├── Dockerfile
│   └── package.json
├── design.md              # Design documentation
├── tasks.md               # Development tasks
└── README.md              # This file
```

## Features in Detail

### PDF Processing Pipeline
1. **Upload**: Users upload PDF files through the web interface
2. **Validation**: File type, size, and content validation
3. **Parsing**: Extract text content using pdf-parse
4. **Chunking**: Intelligent text chunking with page awareness
5. **Embedding**: Generate embeddings using OpenAI's text-embedding-3-small
6. **Storage**: Store vectors in Pinecone for fast retrieval

### Chat System
1. **Query Processing**: Convert user questions to embeddings
2. **Vector Search**: Find relevant document chunks using Pinecone
3. **Context Assembly**: Combine relevant chunks with conversation history
4. **Response Generation**: Generate answers using GPT-4 with citations
5. **Citation Extraction**: Parse and format citations from responses

### Citation System
- **Page-Level Citations**: Each response includes specific page references
- **Clickable Citations**: Interactive citations that open PDF viewer
- **PDF Navigation**: Direct navigation to cited pages
- **Confidence Scoring**: Citation relevance scoring

### Text-to-Speech
- **OpenAI TTS-1**: High-quality voice synthesis
- **Streaming Audio**: Audio streaming for immediate playback
- **Playback Controls**: Play, pause, stop, and speed controls
- **Audio Caching**: Efficient audio caching strategy

## Performance Optimizations

### Backend
- **Connection Pooling**: MongoDB connection pooling
- **Response Compression**: Gzip compression for API responses
- **Database Indexing**: Optimized MongoDB indexes
- **Error Handling**: Comprehensive error handling and logging

### Frontend
- **Code Splitting**: Dynamic imports for better performance
- **Lazy Loading**: Lazy loading of components and routes
- **Caching**: Browser caching for static assets
- **Virtual Scrolling**: Efficient rendering of long lists

## Security Considerations

- **API Key Management**: Secure storage of API keys
- **Input Validation**: Comprehensive input validation
- **File Security**: PDF content scanning and validation
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS Configuration**: Proper CORS setup
- **Security Headers**: Security headers for production

## Deployment

### Production Environment
- **Container Deployment**: Docker containers for both services
- **Database**: MongoDB Atlas for managed database
- **CDN**: CloudFront for static asset delivery
- **Load Balancing**: Application load balancer
- **SSL**: SSL certificates for HTTPS

### Environment Setup
1. Set up MongoDB Atlas cluster
2. Create Pinecone index
3. Configure OpenAI API key
4. Set up production environment variables
5. Deploy using Docker or cloud services

## Monitoring and Logging

- **Health Checks**: API endpoint health monitoring
- **Performance Metrics**: Response time and throughput monitoring
- **Error Tracking**: Comprehensive error logging
- **Usage Analytics**: Chat and document usage metrics

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.
