import { MongoClient, Db, ObjectId } from 'mongodb';

let client: MongoClient | null = null;
let db: Db | null = null;

export async function connectToDatabase(): Promise<Db> {
  if (db) {
    return db;
  }

  const uri = process.env.DATABASE_URL || 'mongodb://localhost:27017/dws-project-manager';
  
  try {
    client = new MongoClient(uri);
    await client.connect();
    
    // Extract database name from URI or use default
    const dbName = uri.split('/').pop()?.split('?')[0] || 'dws-project-manager';
    db = client.db(dbName);
    
    console.log(`[MongoDB] Connected to database: ${dbName}`);
    
    // Create indexes for better performance
    await createIndexes(db);
    
    return db;
  } catch (error) {
    console.error('[MongoDB] Connection error:', error);
    throw new Error('Failed to connect to MongoDB');
  }
}

async function createIndexes(database: Db) {
  try {
    // Users collection indexes
    await database.collection('users').createIndex({ openId: 1 }, { unique: true });
    await database.collection('users').createIndex({ email: 1 });
    
    // Projects collection indexes
    await database.collection('projects').createIndex({ ownerId: 1 });
    await database.collection('projects').createIndex({ status: 1 });
    
    // Tasks collection indexes
    await database.collection('tasks').createIndex({ projectId: 1 });
    await database.collection('tasks').createIndex({ assigneeId: 1 });
    await database.collection('tasks').createIndex({ status: 1 });
    
    // Comments collection indexes
    await database.collection('comments').createIndex({ taskId: 1 });
    
    // Weekly updates collection indexes
    await database.collection('weeklyUpdates').createIndex({ projectId: 1 });
    await database.collection('weeklyUpdates').createIndex({ userId: 1 });
    
    // Notifications collection indexes
    await database.collection('notifications').createIndex({ userId: 1 });
    await database.collection('notifications').createIndex({ isRead: 1 });
    
    console.log('[MongoDB] Indexes created successfully');
  } catch (error) {
    console.error('[MongoDB] Error creating indexes:', error);
  }
}

export async function closeDatabase() {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log('[MongoDB] Connection closed');
  }
}

export { ObjectId };
