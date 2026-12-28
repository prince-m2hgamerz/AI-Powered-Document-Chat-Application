# AI-Powered Document Chat Application

A comprehensive full-stack application that allows users to upload documents and chat with their content using AI. Built with React, Node.js, Express, and Supabase with pgvector for semantic search.

## 🚀 Features

- **Document Upload**: Support for PDF, TXT, and DOCX files
- **AI-Powered Chat**: Chat with your documents using Hugging Face models
- **Semantic Search**: Vector-based document chunk retrieval using pgvector
- **Persistent Chat History**: Store and retrieve conversation history
- **Multi-Document Support**: Manage multiple documents per user
- **Responsive Design**: Works on all devices with modern UI/UX
- **Real-time Processing**: Live upload progress and chat responses

## 🛠 Tech Stack

### Frontend
- **Vite + React + TypeScript**: Modern development setup
- **Tailwind CSS**: Utility-first styling
- **Lucide React**: Beautiful icons

### Backend
- **Node.js + Express**: RESTful API server
- **Multer**: File upload handling
- **PDF-Parse & Mammoth**: Document text extraction

### AI & ML
- **Hugging Face Inference API**: Text embeddings and chat completions
- **sentence-transformers/all-MiniLM-L6-v2**: Embedding model
- **Various chat models**: Microsoft DialoGPT, BlenderBot

### Database
- **Supabase**: PostgreSQL with pgvector extension
- **Vector Search**: Semantic document retrieval

## 📋 Prerequisites

Before you begin, ensure you have:

1. **Node.js** (version 18 or higher)
2. **A Supabase account** (free tier)
3. **A Hugging Face account** (free tier)

## 🔧 Installation & Setup

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd ai-document-chat
npm install
```

### 2. Supabase Setup

1. Go to [Supabase](https://supabase.com) and create a new project
2. Wait for the database to be ready
3. Go to **Settings > API** and copy:
   - Project URL
   - Anon public key
   - Service role key (keep this secret!)

### 3. Database Schema

1. Go to **SQL Editor** in your Supabase dashboard
2. Copy the contents of `supabase/migrations/create_documents_schema.sql`
3. Paste and run the SQL to create tables and functions

### 4. Hugging Face API Key

1. Go to [Hugging Face](https://huggingface.co)
2. Sign up/login and go to **Settings > Access Tokens**
3. Create a new token with "Read" permissions

### 5. Environment Configuration

Create a `.env` file in the root directory:

```env
NODE_ENV=development
PORT=3000

# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Hugging Face API Key
HUGGINGFACE_API_KEY=your_huggingface_api_key
```

## 🚀 Development

### Start Development Servers

```bash
# Start both frontend and backend in development mode
npm run dev

# Or start them separately:
npm run dev:client  # Frontend (Vite) on port 5173
npm run dev:server  # Backend (Express) on port 3000
```

Visit `http://localhost:5173` to see the application.

### Production Build

```bash
npm run build  # Build frontend
npm start      # Start production server
```

## 📚 API Endpoints

### Document Upload
- **POST** `/api/upload`
- Upload and process documents (PDF, TXT, DOCX)
- Generates embeddings and stores chunks

### Chat
- **POST** `/api/chat`
- Send messages and get AI responses
- Performs semantic search for relevant context

### Document Management
- **GET** `/api/documents` - List all documents
- **DELETE** `/api/documents/:id` - Delete a document

### Health Check
- **GET** `/api/health` - Server health status

## 🔄 How It Works

1. **Document Upload**:
   - User uploads PDF, TXT, or DOCX file
   - Server extracts text content
   - Text is chunked into meaningful segments
   - Each chunk gets converted to embeddings via Hugging Face
   - Chunks and embeddings stored in Supabase

2. **Chat Processing**:
   - User sends a question
   - Question converted to embedding
   - Vector search finds most relevant document chunks
   - AI model generates response using relevant context
   - Conversation stored for history

3. **Semantic Search**:
   - Uses pgvector's cosine similarity
   - Finds most relevant chunks based on meaning, not keywords
   - Returns top 5 matches above similarity threshold

## 🚀 Deployment

### Deploy to Railway

1. Create account at [Railway](https://railway.app)
2. Connect your GitHub repository
3. Add environment variables in Railway dashboard
4. Deploy!

Railway will automatically:
- Install dependencies
- Build the frontend
- Start the production server

### Deploy to Render

1. Create account at [Render](https://render.com)
2. Create a new Web Service
3. Connect your GitHub repository
4. Set build command: `npm run build`
5. Set start command: `npm start`
6. Add environment variables
7. Deploy!

### Environment Variables for Production

```env
NODE_ENV=production
PORT=3000
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
HUGGINGFACE_API_KEY=your_hf_api_key
```

## 🎯 Usage Tips

1. **Document Quality**: Clean, well-formatted documents work best
2. **File Size**: Keep files under 10MB for optimal processing
3. **Question Style**: Ask specific questions about document content
4. **Multiple Documents**: Upload multiple documents for broader knowledge base

## 🔧 Troubleshooting

### Common Issues

1. **Upload Fails**: Check file size (<10MB) and format (PDF/TXT/DOCX)
2. **Chat Not Working**: Verify Hugging Face API key is valid
3. **Database Errors**: Ensure Supabase schema is properly set up
4. **Embedding Issues**: Check Hugging Face API rate limits

### Debug Mode

Set `NODE_ENV=development` to see detailed error messages and logs.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License. See LICENSE file for details.

## 🙏 Acknowledgments

- Hugging Face for free AI model access
- Supabase for excellent database and vector search
- The open-source community for amazing tools and libraries

---

**Built with ❤️ using modern web technologies and AI**

---

## Sponsor & Support

<div align="center">
  <table>
    <tr>
      <td align="center">
        <h3>Support This Project</h3>
        <p>If you find <strong>AI-Powered-Document-Chat-Application</strong> helpful, consider supporting ongoing development!</p>
        <a href="https://paypal.me/m2hgamerz">
          <img src="https://img.shields.io/badge/Sponsor%20via%20PayPal-paypal.me%2Fm2hgamerz-00457C?style=for-the-badge&logo=paypal&logoColor=white" alt="Sponsor via PayPal" />
        </a>
      </td>
    </tr>
  </table>
</div>
