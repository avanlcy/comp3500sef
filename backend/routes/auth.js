const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const User = require('../models/User');

router.get('/login', (req, res) => {
  res.render('auth/login', { error: null });
});

router.post('/login', async (req, res) => {
  try {
    const { account, password } = req.body;
    const user = await User.findOne({ account });
    
    if (!user) {
      return res.render('auth/login', { error: 'Invalid account or password' });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    
    if (!validPassword) {
      return res.render('auth/login', { error: 'Invalid account or password' });
    }
    
    req.session.user = {
      id: user._id,
      name: user.name,
      account: user.account,
      role: user.role
    };
    
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.render('auth/login', { error: 'An error occurred' });
  }
});

router.get('/register', (req, res) => {
  res.render('auth/register', { error: null });
});

router.post('/register', async (req, res) => {
  try {
    const { name, account, password, repassword, email, phoneNumber } = req.body;
    
    if (password !== repassword) {
      return res.render('auth/register', { error: 'Passwords do not match' });
    }
    
    const existingUser = await User.findOne({ account });
    if (existingUser) {
      return res.render('auth/register', { error: 'Account already exists' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = new User({
      name,
      account,
      password: hashedPassword,
      email,
      phoneNumber,
      role: 'customer'
    });
    
    await newUser.save();
    
    req.session.user = {
      id: newUser._id,
      name: newUser.name,
      account: newUser.account,
      role: newUser.role
    };
    
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.render('auth/register', { error: 'An error occurred during registration' });
  }
});

router.get('/register-deliveryman', (req, res) => {
  res.render('auth/register-deliveryman', { error: null });
});

router.post('/register-deliveryman', async (req, res) => {
  try {
    const { name, account, password, repassword, email, phoneNumber } = req.body;
    
    if (password !== repassword) {
      return res.render('auth/register-deliveryman', { error: 'Passwords do not match' });
    }
    
    const existingUser = await User.findOne({ account });
    if (existingUser) {
      return res.render('auth/register-deliveryman', { error: 'Account already exists' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = new User({
      name,
      account,
      password: hashedPassword,
      email,
      phoneNumber,
      role: 'deliveryman'
    });
    
    await newUser.save();
    
    req.session.user = {
      id: newUser._id,
      name: newUser.name,
      account: newUser.account,
      role: newUser.role
    };
    
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.render('auth/register-deliveryman', { error: 'An error occurred during registration' });
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/auth/login');
});

module.exports = router;
