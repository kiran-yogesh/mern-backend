import express from 'express';
import { createUser, getUsers, getUserById, updateUser, deleteUser, exportUsersCSV, exportUsersJSON } from '../controllers/user.controller.js';

const router = express.Router();

router.get('/export', exportUsersCSV);
router.get('/export-json', exportUsersJSON);
router.route('/')
    .post(createUser)
    .get(getUsers);

router.route('/:id')
    .get(getUserById)
    .put(updateUser)
    .delete(deleteUser);

export default router;
