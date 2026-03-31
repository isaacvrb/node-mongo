import User from '../models/User';
import { AppError } from '../errors/AppError';
import type { CreateUserInput, UpdateUserInput } from '../schemas/user.schema';

export async function getUserById(userId: string) {
  return User.findById(userId).select(['name', 'age', 'email']);
}

export async function getUserByFirstName(firstName: string) {
  return User.findOne({ 'name.firstName': firstName }).select(['name', 'age', 'email']);
}

export async function getUsersByInterest(interest: string) {
  return User.find({ interests: interest })
    .select(['name', 'interests', 'email'])
    .sort({ 'name.firstName': 1 });
}

export async function getUsers(take: number, skip: number) {
  const [users, total] = await Promise.all([
    User.find().select('name.firstName').sort({ 'name.firstName': 1 }).skip(skip).limit(take),
    User.countDocuments(),
  ]);
  return { users, total };
}

export async function createUser(userData: CreateUserInput) {
  const user = new User({
    name: {
      firstName: userData.firstName,
      lastName: userData.lastName,
    },
    age: userData.age,
    email: userData.email,
    interests: userData.interests,
  });

  await user.save();
  return user;
}

export async function updateUser(userId: string, userData: UpdateUserInput) {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  if (userData.firstName !== undefined) user.name.firstName = userData.firstName;
  if (userData.lastName !== undefined) user.name.lastName = userData.lastName;
  if (userData.age !== undefined) user.age = userData.age;
  if (userData.email !== undefined) user.email = userData.email;
  if (userData.interests !== undefined) user.interests = userData.interests;

  await user.save();
  return user;
}

export async function deleteUser(userId: string) {
  return User.findByIdAndDelete(userId);
}
