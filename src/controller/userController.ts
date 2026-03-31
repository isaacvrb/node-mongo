import { AppError } from '../errors/AppError';
import { Request, Response } from 'express';
import type { GetUsersQuery } from '../schemas/user.schema';
import * as userService from '../services/user';

export async function getUsers(req: Request, res: Response) {
  const { page, pageSize } = req.query as unknown as GetUsersQuery;
  const skip = (page - 1) * pageSize;
  const { users, total } = await userService.getUsers(pageSize, skip);
  res.json({ users, total, page, pageSize });
}

export async function getUserById(req: Request<{ id: string }>, res: Response) {
  const user = await userService.getUserById(req.params.id);
  if (!user) throw new AppError(404, 'User not found');
  res.json({ user });
}

export async function getUserByFirstName(req: Request<{ firstName: string }>, res: Response) {
  const user = await userService.getUserByFirstName(req.params.firstName);
  res.json({ user });
}

export async function getUsersByInterest(req: Request<{ interest: string }>, res: Response) {
  const users = await userService.getUsersByInterest(req.params.interest);
  res.json({ users });
}

export async function createUser(req: Request, res: Response) {
  const user = await userService.createUser(req.body);
  res.status(201).json({ user });
}

export async function updateUser(req: Request<{ id: string }>, res: Response) {
  const user = await userService.updateUser(req.params.id, req.body);
  res.json({ user });
}

export async function deleteUser(req: Request<{ id: string }>, res: Response) {
  const user = await userService.deleteUser(req.params.id);
  if (!user) throw new AppError(404, 'User not found');
  res.json({ message: 'User deleted successfully' });
}
