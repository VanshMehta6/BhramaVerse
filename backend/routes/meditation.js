const express = require('express');
const { publicList, publicGet } = require('../controllers/contentController');
const { sessions } = require('./me');

const router = express.Router();
router.use('/sessions', sessions); // must precede '/:id'
router.get('/', publicList('meditation'));
router.get('/:id', publicGet('meditation'));
module.exports = router;
