import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod: MongoMemoryServer;

export async function setup() {
  mongod = await MongoMemoryServer.create();
  process.env['MONGO_URI'] = mongod.getUri();
  process.env['NODE_ENV'] = 'test';
  process.env['PORT'] = '3001';
}

export async function teardown() {
  await mongod.stop();
}
