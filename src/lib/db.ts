import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const databaseName = process.env.MONGODB_DB || "huntinglords";
const globalMongo = globalThis as unknown as { mongoClientPromise?: Promise<MongoClient> };

function getClientPromise() {
  if (!globalMongo.mongoClientPromise) {
    globalMongo.mongoClientPromise = new MongoClient(uri).connect();
  }

  return globalMongo.mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const pendingConnection = getClientPromise();

  try {
    return (await pendingConnection).db(databaseName);
  } catch (error) {
    if (globalMongo.mongoClientPromise === pendingConnection) {
      globalMongo.mongoClientPromise = undefined;
    }
    throw error;
  }
}
