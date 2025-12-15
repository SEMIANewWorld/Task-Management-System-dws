# DWS Project Manager - TODO

## Database Schema
- [x] Extend user schema with role field (Admin, Manager, Team Member)
- [x] Create projects table with owner, collaborators, dates, status
- [x] Create tasks table with all fields (assignee, priority, status, dates, etc.)
- [x] Create comments table for task discussions
- [x] Create weekly updates table for achievements and goals
- [x] Create notifications table for real-time alerts

## Backend API (tRPC Procedures)
- [x] Project CRUD operations with role-based access
- [x] Task CRUD operations with visibility rules
- [x] Drag-and-drop task status updates
- [x] Comment system for tasks
- [x] Weekly updates posting and retrieval
- [ ] File attachment handling with S3 integration
- [x] Analytics data aggregation procedures
- [x] Notification system for assignments and mentions
- [x] Search and filter functionality for projects and tasks

## OpenAI Integration
- [x] Weekly summary generation from achievements and goals
- [x] AI-powered insights for analytics dashboard
- [x] Recommendations for resource allocation

## Frontend Pages
- [x] Dashboard page with project grid, search, and filters
- [x] Project Board (Kanban) with drag-and-drop
- [ ] Task Details panel/modal with inline editing
- [x] Weekly Updates timeline view
- [x] Analytics dashboard with charts and visualizations
- [ ] User profile and settings

## UI Components
- [ ] Project card component
- [ ] Task card component with drag support
- [ ] Comment thread component
- [ ] Weekly update card component
- [ ] Analytics charts (completion rate, productivity, timeline)
- [ ] Notification dropdown
- [ ] Role-based navigation menu

## Styling & Branding
- [x] Apply black and white color theme
- [x] Integrate DWS logo in header/sidebar
- [x] Custom dark theme with white accents
- [x] Responsive design for mobile and tablet

## Authentication & Authorization
- [ ] Role-based access control middleware
- [ ] Task visibility rules implementation
- [ ] Protected routes for admin/manager features

## Testing & Deployment
- [x] Write vitest tests for critical procedures
- [x] Test role-based access control
- [x] Test drag-and-drop functionality
- [x] Create initial checkpoint for deployment
- [x] Create redesign checkpoint with all mockup features

## UI Redesign to Match Mockups
- [x] Create sidebar navigation component (Dashboard, Projects, Tasks, Teams, Reports)
- [x] Change color scheme from pure black/white to blue/white with light background
- [x] Add colorful status badges (blue In Progress, green Completed, red Overdue)
- [x] Show multiple team member avatars on project cards
- [x] Display dates and priority on task cards in Kanban
- [x] Create comprehensive task detail modal with all fields
- [x] Add Filter and Sort buttons to Kanban board
- [x] Improve visual hierarchy and spacing throughout
- [x] Add proper color-coded progress bars
- [x] Implement notification bell icon in header
- [x] Add user profile dropdown in header

## Missing Features to Complete
- [x] Create New Project modal with form (name, description, dates, owner, collaborators)
- [x] Connect "+ New Project" button to open modal
- [x] Implement project creation backend and frontend logic
- [x] Build Projects page with list view of all projects
- [x] Add filtering and sorting to Projects page
- [x] Build Tasks page showing all tasks across projects
- [x] Add task filtering by status, assignee, priority on Tasks page
- [x] Build Teams page with team member list and management
- [x] Add ability to view team member profiles and assigned tasks
- [x] Build Reports page with detailed analytics and export functionality
- [x] Create user profile dropdown menu in header
- [ ] Add profile settings page
- [x] Add logout functionality to profile dropdown
- [x] Connect all sidebar navigation links to proper pages
- [x] Test all navigation flows
- [x] Test project creation end-to-end
- [x] Test task management across all pages
- [x] Verify all buttons and links are functional

## Local Development Setup
- [x] Create run.bat file for Windows
- [x] Create .env.example with all required environment variables
- [x] Create LOCAL_SETUP.md with installation instructions
- [x] Document MongoDB setup requirements
- [x] Document OpenAI API key setup
- [ ] Test local setup on Windows

## Critical: Fix Local Development OAuth Issue
- [x] Disable OAuth callback route in local development
- [x] Update App.tsx to skip OAuth redirect logic
- [x] Modify SDK authentication to bypass in development mode
- [x] Create local admin user on server startup
- [x] Test that app loads without 404 errors
- [x] Verify dashboard loads with data

## Critical: Replace SQL/Drizzle with MongoDB
- [x] Remove Drizzle ORM dependencies
- [x] Install MongoDB native driver
- [x] Create MongoDB connection module
- [x] Rewrite all database schemas for MongoDB collections
- [x] Update all database helper functions to use MongoDB queries
- [x] Update all tRPC procedures to use MongoDB
- [x] Remove drizzle folder and SQL schema files
- [x] Fix all frontend files to use _id instead of id
- [x] Update all type references from number to string for IDs
- [x] Fix all 79 TypeScript errors (now 0 errors!)
- [x] Update package.json to remove Drizzle dependencies
- [x] Create MongoDB setup documentation
- [ ] User needs to provide MongoDB connection string

## Critical: Fix Windows npm Script Compatibility
- [x] Install cross-env package for cross-platform environment variables
- [x] Update package.json scripts to use cross-env
- [x] Test npm run dev works on Windows PowerShell
- [x] Verify all npm scripts work correctly
