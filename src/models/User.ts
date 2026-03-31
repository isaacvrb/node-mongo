import { Schema, model } from 'mongoose';

export interface IUser {
  email: string;
  age: number;
  interests: string[];
  name: {
    firstName: string;
    lastName?: string;
  };
}

const schema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    age: { type: Number, required: true, min: 0, max: 120 },
    interests: { type: [String], default: [] },
    name: {
      firstName: { type: String, required: true, trim: true },
      lastName: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

export default model<IUser>('User', schema);
