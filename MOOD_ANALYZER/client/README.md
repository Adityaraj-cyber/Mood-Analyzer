# Mood Analyzer - Frontend

A modern, professional React frontend for emotion analysis through image upload and webcam capture.

## Features

- 🎨 Modern UI with Tailwind CSS
- 📱 Fully responsive design
- 🔐 JWT-based authentication
- 📷 Image upload and webcam capture
- 📊 Mood history and analytics
- 🌙 Dark mode support (coming soon)
- ⚡ Optimized performance with lazy loading
- 🎭 Beautiful animations with Framer Motion
- 🔔 Toast notifications
- 🔄 Real-time loading states

## Tech Stack

- **React 18** - Functional components with hooks
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client
- **React Webcam** - Webcam integration
- **React Hot Toast** - Notifications
- **Lucide React** - Icons

## Project Structure

```
src/
├── components/
│   ├── common/          # Reusable UI components
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── Card.jsx
│   │   ├── Loader.jsx
│   │   └── Alert.jsx
│   └── layout/          # Layout components
│       └── Navbar.jsx
├── pages/               # Page components
│   ├── Login.jsx
│   ├── Register.jsx
│   └── Dashboard.jsx
├── context/             # React context providers
│   ├── AuthContext.jsx
│   └── NotificationContext.jsx
├── hooks/               # Custom React hooks
│   └── useApi.js
├── services/            # API services
│   └── api.js
├── utils/               # Utility functions
│   └── config.js
└── index.css           # Global styles
```

## Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd mood-analyzer/client
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Setup**

   ```bash
   cp .env.example .env
   ```

   Update the `.env` file with your configuration:

   ```env
   REACT_APP_API_URL=http://localhost:5001/api
   ```

4. **Start the development server**

   ```bash
   npm start
   ```

   The app will be available at `http://localhost:3000`

## Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## Design System

### Colors

- **Primary**: Blue (#3b82f6)
- **Secondary**: Gray (#64748b)
- **Success**: Green (#10b981)
- **Warning**: Yellow (#f59e0b)
- **Error**: Red (#ef4444)

### Components

#### Button

```jsx
<Button variant="primary" size="md" loading={false}>
  Click me
</Button>
```

#### Input

```jsx
<Input
  label="Email"
  type="email"
  placeholder="Enter your email"
  error="Invalid email"
/>
```

#### Card

```jsx
<Card hover={true}>
  <h3>Card Title</h3>
  <p>Card content</p>
</Card>
```

## API Integration

The app integrates with a backend API for:

- User authentication (login/register)
- Image analysis for mood detection
- Mood history retrieval

All API calls are handled through the `api.js` service with automatic JWT token attachment.

## Deployment

### Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

### Environment Variables for Production

Update your production environment:

```env
REACT_APP_API_URL=https://your-api-domain.com/api
```

### Deployment Platforms

The app is ready for deployment on:

- **Vercel**: Connect your GitHub repo
- **Netlify**: Drag & drop the build folder
- **AWS S3 + CloudFront**
- **Heroku**

## Performance Optimizations

- **Lazy Loading**: Pages are lazy-loaded with React.lazy
- **Code Splitting**: Automatic code splitting with Create React App
- **Memoization**: useCallback and useMemo for expensive operations
- **Optimized Re-renders**: Proper dependency arrays in hooks

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
