# DWS Project Manager - Local Development Setup

This guide will help you set up and run the DWS Project Manager on your local Windows machine.

## Prerequisites

Before you begin, ensure you have the following installed:

### 1. Node.js (v18 or higher)
- Download from: https://nodejs.org/
- Choose the LTS (Long Term Support) version
- Verify installation by opening Command Prompt and running:
  ```
  node --version
  ```

### 2. MongoDB
You have two options:

**Option A: Local MongoDB Installation**
- Download MongoDB Community Server from: https://www.mongodb.com/try/download/community
- Install and start MongoDB service
- Default connection string: `mongodb://localhost:27017/dws-project-manager`

**Option B: MongoDB Atlas (Cloud - Recommended)**
- Create a free account at: https://www.mongodb.com/cloud/atlas
- Create a new cluster
- Get your connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/dws-project-manager`)
- Whitelist your IP address in Network Access settings

### 3. OpenAI API Key
- Create an account at: https://platform.openai.com/
- Navigate to API Keys section
- Create a new API key
- Copy and save it securely (you'll need it for the .env file)

## Installation Steps

### Step 1: Extract the Project
Extract the downloaded project folder to your desired location (e.g., `C:\Projects\dws-project-manager`)

### Step 2: Configure Environment Variables
1. Navigate to the project folder
2. Copy `.env.example` to `.env`:
   ```
   copy .env.example .env
   ```
3. Open `.env` in a text editor (VS Code, Notepad++, etc.)
4. Update the following required variables:

   ```env
   # REQUIRED: Your MongoDB connection string
   DATABASE_URL=mongodb://localhost:27017/dws-project-manager
   # OR for MongoDB Atlas:
   # DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/dws-project-manager

   # REQUIRED: Your OpenAI API key
   OPENAI_API_KEY=sk-your-actual-api-key-here

   # REQUIRED: Generate a random secret for JWT
   JWT_SECRET=your-random-secret-string-here
   ```

### Step 3: Run the Application
1. Open Command Prompt or PowerShell
2. Navigate to the project folder:
   ```
   cd C:\Projects\dws-project-manager
   ```
3. Run the setup script:
   ```
   run.bat
   ```

The script will:
- Check if Node.js is installed
- Install pnpm (package manager) if needed
- Install all project dependencies
- Push the database schema to MongoDB
- Start the development server

### Step 4: Access the Application
Once the server starts successfully, open your browser and navigate to:
```
http://localhost:3000
```

**Local Development Authentication:**
The application automatically logs you in as "Local Admin" with full admin privileges when running in development mode. No manual login is required! You'll see "Local Admin (admin@localhost)" in the bottom left corner of the sidebar.

## Troubleshooting

### Error: "Node.js is not installed"
- Install Node.js from https://nodejs.org/
- Restart Command Prompt after installation

### Error: "Failed to push database schema"
- Check your `DATABASE_URL` in the `.env` file
- Ensure MongoDB is running (if using local installation)
- Verify your MongoDB Atlas connection string and IP whitelist (if using Atlas)

### Error: "OpenAI API error"
- Verify your `OPENAI_API_KEY` in the `.env` file
- Check if your OpenAI account has available credits
- Ensure the API key is valid and not expired

### Port 3000 is already in use
- Stop any other applications running on port 3000
- Or change the `PORT` in `.env` file to another port (e.g., 3001)

## Development Commands

After initial setup, you can use these commands:

```bash
# Start development server
pnpm dev

# Install dependencies
pnpm install

# Push database schema changes
pnpm db:push

# Run tests
pnpm test

# Build for production
pnpm build

# Start production server
pnpm start
```

## Project Structure

```
dws-project-manager/
├── client/               # Frontend React application
│   ├── src/
│   │   ├── pages/       # Page components
│   │   ├── components/  # Reusable components
│   │   └── lib/         # Utilities and tRPC client
│   └── public/          # Static assets (logos, images)
├── server/              # Backend Express + tRPC server
│   ├── routers.ts       # API routes
│   ├── db.ts            # Database helpers
│   └── ai.ts            # OpenAI integration
├── drizzle/             # Database schema
│   └── schema.ts        # Table definitions
├── .env                 # Environment variables (create from .env.example)
├── .env.example         # Environment variables template
├── run.bat              # Windows setup script
└── package.json         # Project dependencies
```

## Features

✅ **Dashboard** - Project overview with search and filters
✅ **Projects Page** - List/grid view of all projects
✅ **Tasks Page** - Consolidated task view across projects
✅ **Teams Page** - Team member management and profiles
✅ **Reports Page** - Analytics with AI-powered insights
✅ **Kanban Board** - Drag-and-drop task management
✅ **Weekly Updates** - Timeline with AI summaries
✅ **Role-Based Access** - Admin, Manager, and Team Member roles
✅ **Real-time Notifications** - Task assignments and mentions
✅ **OpenAI Integration** - AI-generated insights and summaries

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the error messages in the console
3. Ensure all environment variables are correctly configured
4. Verify MongoDB and OpenAI services are accessible

## Notes

- The application uses **tRPC** for type-safe API calls
- **MongoDB** stores all project, task, and user data
- **OpenAI** powers the AI insights and weekly summaries
- The UI is built with **React 19**, **Tailwind CSS 4**, and **shadcn/ui**
- **Local Development Authentication**: Automatically logs in as "Local Admin" - no OAuth required
- **Production Authentication**: Uses Manus OAuth when deployed (not needed for local testing)

---

**Happy coding! 🚀**
