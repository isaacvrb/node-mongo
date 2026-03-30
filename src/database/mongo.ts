import { connect } from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export async function mongoConnect() {
  try {
    console.log('Connecting to MongoDB...');
    console.log('MONGO_URI:', process.env.MONGO_URI);

    await connect(process.env.MONGO_URI || '');
    console.log('Connected to MongoDB successfully!');
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
  }
}
