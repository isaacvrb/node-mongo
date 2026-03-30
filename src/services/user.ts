import User from '../models/User';

export async function getUserById(userId: string) {
  let user = await User.findById(userId).select(['name', 'age', 'email']);

  return user;
}

export async function getUserByFirstName(firstName: string) {
  let user = await User.findOne({ 'name.firstName': firstName }).select(['name', 'age', 'email']);

  return user;
}

export async function getUsersByInterest(interest: string) {
  let users = await User.find({ interests: interest })
    .select(['name', 'interests', 'email'])
    .sort({ 'name.firstName': 1 });

  return users;
}

export async function getUsers(take: number, skip: number) {
  let users = await User.find().select('name.firstName').sort({ 'name.firstName': 1 }).skip(skip).limit(take);
  return users;
}

interface CreateUserData {
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  interests: string[];
}

export async function createUser(userData: CreateUserData) {
  let user = new User({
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

export async function updateUser(userId: string, userData: Partial<CreateUserData>) {
  let user = await User.findById(userId);

  if (!user) {
    throw new Error('User not found');
  }

  if (userData.firstName !== undefined) {
    user.name.firstName = userData.firstName;
  }
  if (userData.lastName !== undefined) {
    user.name.lastName = userData.lastName;
  }
  if (userData.age !== undefined) {
    user.age = userData.age;
  }
  if (userData.email !== undefined) {
    user.email = userData.email;
  }
  if (userData.interests !== undefined) {
    user.interests = userData.interests;
  }

  await user.save();
  return user;
}

export async function deleteUser(userId: string) {
  let user = await User.findByIdAndDelete(userId);
  return user;
}
