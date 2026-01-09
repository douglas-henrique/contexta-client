<div align="center">
  <img src="contexta.jpg" alt="Contexta Client" width="600" />
</div>

# Contexta - AI-Powered Document Management Platform

A professional Next.js frontend for Contexta, a multi-tenant RAG (Retrieval-Augmented Generation) SaaS platform with **NextAuth (Auth.js v5)** authentication.

## 🚀 Features

- **NextAuth Authentication**: Secure JWT-based authentication with Next Auth v5
- **Document Management**: Upload, view, and delete PDF, TXT, and DOCX files
- **AI-Powered Chat**: Ask questions about your documents with RAG technology
- **Real-time Status Updates**: Automatic polling for document processing status
- **Profile Management**: Update personal information and change password
- **Responsive Design**: Beautiful UI with Tailwind CSS and Shadcn components
- **Multi-tenancy**: Secure data isolation between users
- **Session Management**: Automatic session handling with NextAuth

## 📋 Prerequisites

Before running this project, ensure you have:

- Node.js 20.11.1 or later (see `.nvmrc`)
- npm or yarn package manager
- Backend services running:
  - Django API: `http://localhost:8000`
  - FastAPI Query Service: `http://localhost:8002`

## 🛠️ Installation

1. **Clone the repository** (if not already done):
```bash
git clone <your-repo-url>
cd contexta-client
```

2. **Install dependencies**:
```bash
npm install
```

3. **Set up environment variables**:

Create a `.env.local` file in the root directory:
```bash
# API URLs
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_QUERY_API_URL=http://localhost:8002

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-key-change-this-in-production
```

**Generate a secure NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

Copy the output and use it as your `NEXTAUTH_SECRET`.

## 🏃 Running the Application

### Development Mode

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

### Production Build

```bash
npm run build
npm start
```

## 📁 Project Structure

```
contexta-client/
├── app/
│   ├── (auth)/              # Authentication pages
│   │   ├── login/           # Login page (NextAuth)
│   │   └── register/        # Registration page
│   ├── (dashboard)/         # Protected dashboard pages
│   │   ├── dashboard/       # Overview page
│   │   ├── documents/       # Document management
│   │   ├── chat/           # AI chat interface
│   │   └── profile/        # User profile settings
│   ├── api/
│   │   └── auth/
│   │       ├── [...nextauth]/  # NextAuth API route
│   │       └── register/       # Custom register endpoint
│   ├── layout.tsx          # Root layout with SessionProvider
│   └── page.tsx            # Landing page
├── auth.ts                 # NextAuth configuration
├── auth.config.ts          # NextAuth config (for middleware)
├── proxy.ts                # Route protection proxy (Next.js 16+)
├── components/
│   └── ui/                 # Shadcn UI components
├── contexts/
│   └── AuthContext.tsx     # SessionProvider wrapper
├── lib/
│   ├── api.ts             # API client functions
│   ├── types.ts           # TypeScript type definitions
│   └── utils.ts           # Utility functions
└── .env.local            # Environment variables (create this)
```

## 🔐 NextAuth Authentication Flow

This project uses **NextAuth v5 (Auth.js)** with the following setup:

### 1. Authentication Provider

- **Credentials Provider**: Authenticates against Django API
- **Session Strategy**: JWT (stateless)
- **Session Duration**: 7 days

### 2. Key Features

- **Automatic Session Management**: NextAuth handles session state
- **Protected Routes**: Proxy middleware protects dashboard routes
- **Token Storage**: JWT tokens stored in secure HTTP-only session
- **Access Token Forwarding**: Django access token passed to API calls

### 3. Usage in Components

```typescript
import { useSession, signIn, signOut } from 'next-auth/react';

function MyComponent() {
  const { data: session, status } = useSession();
  
  // Access user data
  const user = session?.user;
  const accessToken = session?.accessToken;
  
  // Check authentication status
  if (status === 'loading') return <div>Loading...</div>;
  if (status === 'unauthenticated') return <div>Not logged in</div>;
  
  return <div>Welcome {user?.username}!</div>;
}
```

### 4. API Calls with Access Token

```typescript
import { useSession } from 'next-auth/react';
import { documentsAPI } from '@/lib/api';

function DocumentsList() {
  const { data: session } = useSession();
  
  const loadDocuments = async () => {
    if (!session?.accessToken) return;
    
    const response = await documentsAPI.list(session.accessToken);
    // Handle response...
  };
}
```

## 📄 Document Management

### Upload Documents

1. Navigate to `/documents`
2. Enter a title and select a file (PDF, TXT, or DOCX)
3. Click "Upload Document"
4. Status changes from `pending` → `processing` → `completed`

### Delete Documents

1. Go to `/documents`
2. Click "Delete" on any document
3. Confirm deletion in the dialog

## 💬 AI Chat Interface

1. Go to `/chat`
2. Type your question in the input field
3. Press Enter or click "Send"
4. View the AI response with source citations
5. Sources show which documents and chunks were used

## 🎨 UI Components

This project uses **Shadcn UI** components with Tailwind CSS:

- Alert Dialog
- Badge
- Button
- Card
- Dropdown Menu
- Input
- Label
- Select
- Separator
- Textarea

## 🔧 API Endpoints

### NextAuth Endpoints

- `GET/POST /api/auth/[...nextauth]` - NextAuth API routes
- `POST /api/auth/register` - Custom registration endpoint

### Django Backend (`localhost:8000`)

- `POST /api/auth/login/` - Login user (called by NextAuth)
- `POST /api/auth/register/` - Register new user
- `GET /api/auth/me/` - Get current user
- `PATCH /api/auth/me/` - Update profile
- `POST /api/auth/change-password/` - Change password
- `GET /api/documents/` - List documents
- `POST /api/documents/` - Upload document
- `GET /api/documents/{id}/` - Get single document
- `DELETE /api/documents/{id}/` - Delete document

### FastAPI Query Service (`localhost:8002`)

- `POST /query` - Query documents with RAG

## 🧪 Testing

To test the application:

1. Start backend services (Django + FastAPI)
2. Run the Next.js dev server: `npm run dev`
3. Open browser and navigate to `http://localhost:3000`
4. Create an account at `/register`
5. Test features:
   - Upload a document in `/documents`
   - Wait for processing to complete
   - Go to `/chat` and ask questions about the document

## 🚨 Common Issues

### NextAuth Errors

**"NEXTAUTH_SECRET is missing"**
- Generate a secret: `openssl rand -base64 32`
- Add it to `.env.local` as `NEXTAUTH_SECRET`

**Session not persisting**
- Check `NEXTAUTH_URL` matches your development URL
- Clear browser cookies and try again

### Authentication Issues

- Ensure Django backend is running on `http://localhost:8000`
- Check that login endpoint returns correct format
- Verify CORS settings in Django allow `http://localhost:3000`

### Document Upload Fails

- Check file size limits
- Verify file type (only PDF, TXT, DOCX)
- Ensure Django media files are configured correctly

## 📦 Dependencies

Key dependencies:

- `next-auth` - Authentication for Next.js
- `@tanstack/react-query` - API state management
- `zustand` - Global state management
- `react-hook-form` - Form handling
- `zod` - Schema validation
- `date-fns` - Date formatting
- `tailwindcss` - Styling
- `shadcn/ui` - UI components

## 🔒 Security Features

- **NextAuth JWT Sessions**: Secure, stateless sessions
- **Credentials Provider**: Custom authentication against Django API
- **Protected Routes**: Proxy middleware for route protection
- **Multi-tenant Isolation**: User ID-based data separation
- **Secure Token Handling**: Access tokens passed securely via session

## 🌟 Best Practices

This project follows Next.js 14+ App Router best practices:

- Server Components by default
- Client Components (`'use client'`) for interactivity
- TypeScript for type safety
- NextAuth v5 (Auth.js) for authentication
- Proper error handling and loading states
- Responsive design with Tailwind CSS

## 📝 Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Django API base URL | `http://localhost:8000` |
| `NEXT_PUBLIC_QUERY_API_URL` | FastAPI query service URL | `http://localhost:8002` |
| `NEXTAUTH_URL` | Your app URL | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Secret for NextAuth (min 32 chars) | Generate with `openssl rand -base64 32` |

## 🔄 Migration from localStorage to NextAuth

This project now uses **NextAuth** instead of localStorage for authentication:

**Before:**
- Tokens stored in localStorage
- Manual session management
- Custom AuthContext

**After:**
- NextAuth manages sessions automatically
- JWT tokens in HTTP-only session
- SessionProvider wraps the app
- `useSession()` hook for accessing user data

## 🤝 Contributing

1. Follow the existing code style
2. Use TypeScript types for all data
3. Add proper error handling
4. Use NextAuth for authentication
5. Test thoroughly before committing

## 📄 License

This project is part of the Contexta platform.

---

**Built with ❤️ using Next.js 14+, NextAuth v5, TypeScript, and Tailwind CSS**
