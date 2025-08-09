# Financial Hub AI - Frontend Commands

This document contains all the essential commands for developing, testing, and deploying the Financial Hub AI frontend application.

## Prerequisites

- Node.js 18.x or 20.x
- npm 9.x or later
- Docker (for containerization)
- Git

## Development Commands

### Initial Setup
```bash
# Clone the repository
git clone <repository-url>
cd financial-hub-frontend

# Install dependencies
npm install

# Copy environment file and configure
cp .env.example .env
# Edit .env file with your API endpoints
```

### Development Server
```bash
# Start development server
npm start

# Start with specific port
PORT=3001 npm start

# Start with HTTPS (if needed)
HTTPS=true npm start
```

### Building the Application
```bash
# Build for production
npm run build

# Build and serve locally
npm run build
npx serve -s build

# Analyze bundle size
npm run analyze
```

### Testing
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- --testNamePattern="Dashboard"

# Run tests for changed files only
npm test -- --onlyChanged
```

### Code Quality
```bash
# Run ESLint
npm run lint

# Fix ESLint issues automatically
npm run lint:fix

# Run Prettier formatting
npm run format

# Check TypeScript types
npm run type-check
```

## Docker Commands

### Building Docker Image
```bash
# Build the Docker image
docker build -t financial-hub-frontend .

# Build with specific tag
docker build -t financial-hub-frontend:v1.0.0 .

# Build with build arguments
docker build --build-arg NODE_ENV=production -t financial-hub-frontend .
```

### Running Docker Container
```bash
# Run the container
docker run -p 3000:80 financial-hub-frontend

# Run with environment variables
docker run -p 3000:80 -e REACT_APP_API_URL=http://localhost:8080/api financial-hub-frontend

# Run in detached mode
docker run -d -p 3000:80 --name financial-hub-frontend financial-hub-frontend
```

### Docker Compose
```bash
# Start all services
docker-compose up

# Start in detached mode
docker-compose up -d

# Rebuild and start
docker-compose up --build

# Stop services
docker-compose down

# View logs
docker-compose logs -f frontend
```

## Deployment Commands

### Production Build
```bash
# Build for production with environment variables
REACT_APP_API_URL=https://api.yourdomain.com npm run build

# Serve production build locally
npx serve -s build -l 3000
```

### Static File Deployment
```bash
# Deploy to AWS S3 (example)
aws s3 sync build/ s3://your-bucket-name --delete

# Deploy to Netlify (using CLI)
netlify deploy --prod --dir=build

# Deploy to Vercel (using CLI)
vercel --prod
```

## Database/API Integration

### Backend Connection
```bash
# Test API connectivity
curl http://localhost:8080/api/health

# Check specific endpoints
curl http://localhost:8080/api/transactions
curl http://localhost:8080/api/dashboard/stats
```

## Monitoring and Maintenance

### Performance Analysis
```bash
# Bundle analyzer
npm install -g webpack-bundle-analyzer
npx webpack-bundle-analyzer build/static/js/*.js

# Lighthouse audit
npm install -g @lhci/cli
lhci autorun
```

### Log Analysis
```bash
# View Docker logs
docker logs financial-hub-frontend

# View Nginx logs (in container)
docker exec financial-hub-frontend tail -f /var/log/nginx/access.log
docker exec financial-hub-frontend tail -f /var/log/nginx/error.log
```

## Troubleshooting Commands

### Common Issues
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear React development cache
rm -rf node_modules/.cache

# Reset Docker
docker system prune -a
```

### Health Checks
```bash
# Check application health (when running)
curl http://localhost:3000/health

# Check Docker container health
docker ps
docker inspect financial-hub-frontend
```

## CI/CD Commands

### GitHub Actions
```bash
# Test locally with act (GitHub Actions runner)
act -P ubuntu-latest=nektos/act-environments-ubuntu:18.04

# Validate workflow syntax
# (Use GitHub CLI or online validator)
```

### Manual Deployment
```bash
# Build and deploy to staging
npm run build:staging
npm run deploy:staging

# Build and deploy to production
npm run build:production
npm run deploy:production
```

## Environment Management

### Environment Files
```bash
# Development
cp .env.development.example .env.development

# Production
cp .env.production.example .env.production

# Test
cp .env.test.example .env.test
```

### Environment Variables
```bash
# Required variables
REACT_APP_API_URL=http://localhost:8080/api
REACT_APP_TITLE="Financial Hub AI"
REACT_APP_VERSION=1.0.0

# Optional variables
REACT_APP_ENVIRONMENT=development
REACT_APP_SENTRY_DSN=your-sentry-dsn
REACT_APP_ANALYTICS_ID=your-analytics-id
```

## Maintenance Commands

### Updates
```bash
# Check for outdated packages
npm outdated

# Update all packages to latest
npm update

# Update specific package
npm install package-name@latest

# Update React to latest
npm install react@latest react-dom@latest
```

### Security
```bash
# Audit for vulnerabilities
npm audit

# Fix vulnerabilities automatically
npm audit fix

# Force fix (may introduce breaking changes)
npm audit fix --force
```

## Quick Reference

| Command | Description |
|---------|-------------|
| `npm start` | Start development server |
| `npm test` | Run tests |
| `npm run build` | Build for production |
| `npm run lint` | Check code quality |
| `docker-compose up` | Start with Docker |
| `npm audit` | Security check |

## Additional Resources

- [Create React App Documentation](https://create-react-app.dev/)
- [Material-UI Documentation](https://mui.com/)
- [Docker Documentation](https://docs.docker.com/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)

For more detailed information, refer to the project's README.md file or contact the development team.