# Taxi Booking Application

A multilingual taxi booking application built with React, TypeScript, and Tailwind CSS.

## Project info

**URL**: https://lovable.dev/projects/87a6c64f-2328-4b91-9d40-e802c2f89d1a

## Local Development Setup

### Environment Variables

For local development, you'll need to set up the following environment variables. Copy `env.example` to `.env.local` and fill in your actual values:

```bash
# Copy the example file
cp env.example .env.local

# Edit .env.local with your actual values
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_STRIPE_PUBLISHABLE_KEY=your-stripe-publishable-key
```

**⚠️ Security Note:** Never commit your actual environment variables to version control. The `.env.local` file is automatically ignored by Git.

### Supabase Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Get your project URL and anon key from the project settings
3. Replace the placeholder values in `src/lib/supabase.ts`
4. Add your Stripe secret key to Supabase secrets:
   - Go to your Supabase project dashboard
   - Navigate to Edge Functions > Secrets
   - Add `STRIPE_SECRET_KEY` with your secret key
5. Deploy the edge function:
   ```bash
   # Install Supabase CLI
   npm install -g supabase
   
   # Login to Supabase
   supabase login
   
   # Deploy functions
   supabase functions deploy create-checkout
   ```

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/87a6c64f-2328-4b91-9d40-e802c2f89d1a) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## 🔒 Security Features

This application includes several security measures to protect sensitive information:

### Environment Variable Protection
- **Secure logging**: All console logs are filtered to prevent exposure of API keys and sensitive URLs
- **Environment validation**: Automatic validation of required environment variables
- **Sanitized error messages**: Error logs are sanitized to remove sensitive data

### Data Protection
- **API key masking**: Supabase URLs and API keys are automatically masked in logs
- **Stripe key protection**: Payment keys are protected from accidental exposure
- **JWT token sanitization**: Authentication tokens are automatically redacted

### Production Security
- **Security headers**: Automatic security headers in production builds
- **Content Security Policy**: CSP headers to prevent XSS attacks
- **Development-only logging**: Debug logs are only shown in development mode

### Best Practices
- **Environment file**: Use `.env.local` for local development (automatically ignored by Git)
- **No hardcoded secrets**: All sensitive data is stored in environment variables
- **Secure error handling**: Errors are logged without exposing sensitive information

## 🚀 Production Deployment

### Quick Deploy with Lovable
Simply open [Lovable](https://lovable.dev/projects/87a6c64f-2328-4b91-9d40-e802c2f89d1a) and click on Share -> Publish.

### Custom Domain Setup
To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)

### Advanced Deployment
For production deployments with custom hosting, see our comprehensive [Deployment Guide](./DEPLOYMENT.md) which covers:

- **Vercel, Netlify, AWS S3** deployment options
- **Environment configuration** for production
- **Security setup** and best practices
- **Performance optimization** techniques
- **Monitoring and maintenance** procedures

### Production Checklist
Before deploying to production:

- [ ] All environment variables are configured
- [ ] Database migrations are applied
- [ ] Security policies are in place
- [ ] SSL/HTTPS is configured
- [ ] Error monitoring is set up
- [ ] Performance is optimized
