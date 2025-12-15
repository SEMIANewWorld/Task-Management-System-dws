# MongoDB Setup Guide

This project has been completely converted to use **MongoDB** instead of MySQL/Drizzle ORM.

## ✅ What's Been Changed

1. **Removed SQL/Drizzle dependencies** - All Drizzle ORM code has been replaced with native MongoDB driver
2. **Updated all database operations** - All queries now use MongoDB syntax
3. **Fixed all TypeScript errors** - All 79 type errors related to ObjectId vs number IDs have been resolved
4. **Updated all frontend components** - All UI components now work with MongoDB's `_id` fields

## 📋 Prerequisites

You need a MongoDB database. Choose one of these options:

### Option 1: MongoDB Atlas (Cloud - Recommended for Production)
1. Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster (free tier available)
4. Click "Connect" and get your connection string
5. It will look like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/dws_project_manager`

### Option 2: Local MongoDB (For Development)
1. Download and install MongoDB Community Server from [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
2. Start MongoDB service:
   - **Windows**: MongoDB should start automatically as a service
   - **Mac**: `brew services start mongodb-community`
   - **Linux**: `sudo systemctl start mongod`
3. Your connection string will be: `mongodb://localhost:27017/dws_project_manager`

## 🔧 Configuration

### Set the DATABASE_URL Environment Variable

You need to provide your MongoDB connection string to the application.

**The connection string format is:**
```
mongodb://localhost:27017/dws_project_manager
```
or for MongoDB Atlas:
```
mongodb+srv://username:password@cluster.mongodb.net/dws_project_manager
```

### For Windows Local Development:

Create a `.env` file in the project root (`dws-project-manager` folder) with this content:

```env
DATABASE_URL=mongodb://localhost:27017/dws_project_manager
NODE_ENV=development
```

**Important**: Replace the `DATABASE_URL` value with your actual MongoDB connection string.

## 🚀 Running the Application

1. **Install dependencies** (if you haven't already):
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```
   Or use your `run.bat` file

3. **Access the application**:
   Open [http://localhost:3000](http://localhost:3000) in your browser

## 🔍 Verifying MongoDB Connection

When you start the server, you should see:
```
[MongoDB] Connected successfully to database: dws_project_manager
```

If you see connection errors, check:
1. MongoDB service is running
2. DATABASE_URL in `.env` is correct
3. Network/firewall isn't blocking the connection
4. For MongoDB Atlas: Your IP address is whitelisted in the Atlas dashboard

## 📊 Database Collections

The application will automatically create these collections:
- `users` - User accounts and profiles
- `projects` - Project information
- `tasks` - Task details and assignments
- `comments` - Task comments
- `weekly_updates` - Weekly project updates

## 🔐 Authentication

For local development, the app automatically creates a "Local Admin" user:
- **Email**: admin@localhost
- **Role**: admin
- **No password required** - Auto-login in development mode

## 🆘 Troubleshooting

### "Invalid scheme" Error
**Problem**: `MongoParseError: Invalid scheme, expected connection string to start with "mongodb://" or "mongodb+srv://"`

**Solution**: Make sure your `DATABASE_URL` in `.env` starts with `mongodb://` or `mongodb+srv://`

### Connection Timeout
**Problem**: Cannot connect to MongoDB

**Solutions**:
- **Local MongoDB**: Make sure MongoDB service is running
- **MongoDB Atlas**: Check your IP is whitelisted and credentials are correct

### "Authentication failed" Error
**Problem**: Wrong username/password in connection string

**Solution**: Double-check your MongoDB Atlas credentials or local MongoDB authentication settings

## 📝 Notes

- The project no longer uses Drizzle ORM or SQL
- All IDs are MongoDB ObjectIds (converted to strings in the frontend)
- No migrations needed - MongoDB is schema-less
- Collections are created automatically when first document is inserted

## 🎯 Next Steps

Once MongoDB is connected and working:
1. The app will auto-create the admin user on first run
2. You can start creating projects, tasks, and teams
3. All data will be stored in your MongoDB database

---

For more help, check the MongoDB documentation: [https://docs.mongodb.com/](https://docs.mongodb.com/)
