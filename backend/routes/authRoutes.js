const express = require('express');
const router = express.Router();
const { registerTailor, loginTailor, registerCustomer, loginCustomer } = require('../controllers/authController');

router.post('/tailor/register', registerTailor);
router.post('/tailor/login', loginTailor);

router.post('/customer/register', registerCustomer);
router.post('/customer/login', loginCustomer);

module.exports = router;
