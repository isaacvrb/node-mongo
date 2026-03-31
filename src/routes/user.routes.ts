import { Router } from 'express';
import { validate, validateQuery } from '../middlewares/validate';
import { createUserSchema, updateUserSchema, getUsersQuerySchema } from '../schemas/user.schema';
import * as userController from '../controller/userController';

export const userRoutes = Router();

// Static segments must come before dynamic /:id to avoid route shadowing
userRoutes.get('/', validateQuery(getUsersQuerySchema), userController.getUsers);
userRoutes.get('/first-name/:firstName', userController.getUserByFirstName);
userRoutes.get('/interest/:interest', userController.getUsersByInterest);
userRoutes.get('/:id', userController.getUserById);

userRoutes.post('/', validate(createUserSchema), userController.createUser);
userRoutes.put('/:id', validate(updateUserSchema), userController.updateUser);
userRoutes.delete('/:id', userController.deleteUser);
