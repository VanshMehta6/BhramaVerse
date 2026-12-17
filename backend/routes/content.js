// Public, read-only content endpoints: /api/chakras, /api/spiritual, /api/cosmic, /api/comparisons, /api/timeline, /api/sources
const express = require('express');
const { publicList, publicGet } = require('../controllers/contentController');

const make = (key) => {
  const r = express.Router();
  r.get('/', publicList(key));
  r.get('/:id', publicGet(key));
  return r;
};

module.exports = { make };
