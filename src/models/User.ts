import { Schema, model, connection } from 'mongoose';

interface User {
  email: string;
  age: number;
  interests: string[];
  name: {
    firstName: string;
    lastName: string;
  };
}

const schema = new Schema<User>({
  email: { type: String, required: true },
  age: { type: Number, required: true },
  interests: { type: [String], required: false },
  name: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: false },
  },
});

const modelName = 'User';

export default connection && connection.models[modelName]
  ? connection.models[modelName]
  : model<User>(modelName, schema);
