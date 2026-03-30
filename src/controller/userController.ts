import * as userService from '../services/user';

export async function getUsers(req: any, res: any) {
  const { page, pageSize } = req.query as {
    page?: string;
    pageSize?: string;
  };

  let take = 10;
  if (pageSize && parseInt(pageSize) > 0) {
    take = parseInt(pageSize);
  }

  let currentPage = 1;
  if (page && parseInt(page) > 0) {
    currentPage = parseInt(page);
  }

  const skip = (currentPage - 1) * take;

  let users = await userService.getUsers(take, skip);

  res.json({ users });
}

export async function getUserById(req: any, res: any) {
  const userId = req.params.id;
  let user = await userService.getUserById(userId);

  res.json({ user });
}

export async function getUserByFirstName(req: any, res: any) {
  const firstName = req.params.firstName;
  let user = await userService.getUserByFirstName(firstName);

  res.json({ user });
}

export async function getUsersByInterest(req: any, res: any) {
  const interest = req.params.interest;
  let users = await userService.getUsersByInterest(interest);

  res.json({ users });
}

export async function createUser(req: any, res: any) {
  const userData = req.body;

  if (!userData.firstName) {
    return res.status(400).json({ error: 'First name is required' });
  }

  if (!userData.age) {
    return res.status(400).json({ error: 'Age is required' });
  }

  if (!userData.email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  let user = await userService.createUser(userData);

  res.json({ user });
}

export async function updateUser(req: any, res: any) {
  const userId = req.params.id;
  const userData = req.body;

  try {
    let user = await userService.updateUser(userId, userData);
    res.json({ user });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
}

export async function deleteUser(req: any, res: any) {
  const userId = req.params.id;

  try {
    let user = await userService.deleteUser(userId);
    console.log(user);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
