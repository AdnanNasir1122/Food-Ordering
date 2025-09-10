'use strict';

const router = require('express').Router();
const { register, login, validateRegister, validateLogin } = require('../controllers/auth.controller');

router.post('/register', validateRegister, (req, res, next) => register(req, res).catch(next));
router.post('/login', validateLogin, (req, res, next) => login(req, res).catch(next));

module.exports = router;








