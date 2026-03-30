import { Router } from 'express';
import * as userController from '../controller/userController';

export const userRoutes = Router();

userRoutes.get('/', userController.getUsers);

userRoutes.get('/:id', userController.getUserById);

userRoutes.get('/first-name/:firstName', userController.getUserByFirstName);

userRoutes.get('/interest/:interest', userController.getUsersByInterest);

userRoutes.post('/', userController.createUser);

userRoutes.put('/:id', userController.updateUser);

userRoutes.delete('/:id', userController.deleteUser);
