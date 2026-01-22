const { MongoClient } = require('mongodb');

let client = null;
let db = null;

const connectDB = async () => {
  try {
    if (client) {
      return { client, db };
    }

    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
    const dbName = process.env.DB_NAME || 'nano-banana';

    client = new MongoClient(uri);
    await client.connect();
    
    db = client.db(dbName);
    
    console.log('MongoDB 연결 성공');
    console.log(`데이터베이스: ${dbName}`);
    
    return { client, db };
  } catch (error) {
    console.error('MongoDB 연결 실패:', error);
    throw error;
  }
};

const getDB = () => {
  if (!db) {
    throw new Error('MongoDB가 연결되지 않았습니다. connectDB()를 먼저 호출하세요.');
  }
  return db;
};

const closeDB = async () => {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log('MongoDB 연결 종료');
  }
};

module.exports = {
  connectDB,
  getDB,
  closeDB,
};