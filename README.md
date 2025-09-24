# Autofy - Workflow Automation Platform

<div align="center">
  <img src="public/autofy_logo.svg" alt="Autofy Logo" width="200">
  <p><em>Connect your apps and automate your workflows with ease</em></p>
</div>

## 🚀 Overview

Autofy is a powerful workflow automation platform that allows you to connect different applications and services to create automated workflows (called "Zaps"). Similar to Zapier, Autofy helps you automate repetitive tasks by creating triggers and actions between your favorite apps.

## ✨ Features

- **Visual Workflow Builder**: Drag-and-drop interface to create complex automation workflows
- **Multi-Service Integrations**: Connect Gmail, Telegram, Reddit, Notion, and more
- **AI-Powered Workflow Generation**: Use natural language to generate workflows automatically
- **Real-time Chat Bot**: Interactive assistant to help create and manage workflows
- **OAuth Authentication**: Secure integration with third-party services
- **Telegram Integration**: Send notifications and interact with Telegram chats
- **Email Automation**: Automated email sending and parsing with Gmail
- **Reddit Integration**: Monitor posts, comments, and automate Reddit interactions
- **Smart Templates**: Pre-built workflow templates based on your connected services
- **3D Interactive UI**: Modern, engaging user interface with 3D elements

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **React Router** for navigation
- **GSAP** for animations
- **Three.js** for 3D interactions
- **React Flow** for workflow visualization
- **Lucide React** for icons

### Backend
- **Supabase** for database and authentication
- **Supabase Edge Functions** for serverless backend logic
- **PostgreSQL** database
- **OAuth 2.0** for third-party integrations

### Integrations
- **Gmail API** for email automation
- **Telegram Bot API** for messaging
- **Reddit API** for social media automation
- **Notion API** for productivity workflows

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd autofy_cyfuture
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   
   Create a `.env` file in the root directory:
   ```env
   # Supabase Configuration
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   
   # OAuth Client IDs
   VITE_GOOGLE_CLIENT_ID=your_google_client_id
   VITE_NOTION_CLIENT_ID=your_notion_client_id
   VITE_REDDIT_CLIENT_ID=your_reddit_client_id
   
   # Telegram Configuration
   VITE_TELEGRAM_BOT_USERNAME=your_bot_username
   ```

4. **Supabase Setup**
   
   Run the database migrations:
   ```bash
   npx supabase db push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

## 🎯 Usage

### Creating Your First Workflow

1. **Sign up** and create an account
2. **Connect integrations** - Go to the Integrations page and connect your apps (Gmail, Telegram, etc.)
3. **Create a workflow**:
   - Use the **AI Generator**: Describe what you want to automate in natural language
   - Use the **Visual Builder**: Drag and drop components to create custom workflows
   - Use **Smart Templates**: Choose from pre-built templates based on your connected services

### Example Workflows

- **Email to Telegram**: Get notified in Telegram when you receive important emails
- **Reddit Monitor**: Send alerts when specific keywords appear in Reddit posts
- **Task Automation**: Create tasks in Notion when emails with specific subjects arrive
- **Social Media Automation**: Cross-post content between different platforms

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run test:zaps` - Test workflow examples

### Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── integrations/   # Integration-specific components
│   └── ...
├── contexts/           # React contexts (Auth, etc.)
├── hooks/             # Custom React hooks
├── lib/               # Core libraries and utilities
├── pages/             # Page components
├── types/             # TypeScript type definitions
└── utils/             # Helper functions

supabase/
├── functions/         # Edge Functions
├── migrations/        # Database migrations
└── config.toml       # Supabase configuration
```

### Key Components

- **UniversalWorkflowGenerator**: AI-powered workflow creation
- **ZapBuilder**: Visual workflow editor
- **TelegramConnectionModal**: Telegram integration setup
- **Interactive3DModel**: 3D UI elements
- **WorkflowBotChat**: AI assistant chat interface

## 🔐 Security & Privacy

- All integrations use OAuth 2.0 for secure authentication
- Sensitive credentials are encrypted and stored securely
- User data is protected with row-level security in Supabase
- API keys and tokens are handled through secure environment variables

## 🌐 Deployment

### Netlify Deployment

The project is configured for Netlify deployment:

1. Connect your GitHub repository to Netlify
2. Set environment variables in Netlify dashboard
3. Deploy automatically on push to main branch

### Build Configuration

- Build command: `npm run build`
- Publish directory: `dist`
- Redirects are configured in `public/_redirects`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 API Documentation

### Supabase Edge Functions

The project includes several Edge Functions for backend operations:

- `/chat-bot` - AI workflow assistant
- `/create-zap` - Workflow creation
- `/oauth-exchange` - OAuth token exchange
- `/telegram-webhook` - Telegram bot integration
- `/zap-executor` - Workflow execution engine
- `/reddit-oauth` - Reddit authentication

### Integration APIs

Each integration has its own service class:
- `GmailService` - Email operations
- `TelegramService` - Messaging operations  
- `RedditService` - Social media operations

## 🐛 Troubleshooting

### Common Issues

1. **OAuth Redirect Issues**: Ensure redirect URIs match exactly in your OAuth app settings
2. **Supabase Connection**: Verify your Supabase URL and anon key
3. **Environment Variables**: Double-check all required environment variables are set
4. **CORS Issues**: Make sure your domain is added to Supabase allowed origins

### Debug Mode

Enable debug logging by setting:
```env
VITE_DEBUG=true
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Supabase](https://supabase.com/) for backend infrastructure
- UI components inspired by modern design principles
- Integration APIs provided by respective service providers
- 3D elements powered by [Three.js](https://threejs.org/)

## 📞 Support

For support and questions:
- Create an issue in this repository
- Join our community discussions
- Check the documentation for detailed guides

---

<div align="center">
  Made with ❤️ by the Autofy Team
</div>