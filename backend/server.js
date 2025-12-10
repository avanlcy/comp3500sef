require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');
const methodOverride = require('method-override');

const app = express();
const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.error('MongoDB connection error:', err));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, '../public')));

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customer');
const restaurantRoutes = require('./routes/restaurant');
const deliverymanRoutes = require('./routes/deliveryman');
const orderRoutes = require('./routes/orders');
const debugRoutes = require('./routes/debug');

app.use('/auth', authRoutes);
app.use('/customer', customerRoutes);
app.use('/restaurant', restaurantRoutes);
app.use('/deliveryman', deliverymanRoutes);
app.use('/orders', orderRoutes);
app.use('/debug', debugRoutes);

app.get('/', (req, res) => {
  if (req.session.user) {
    switch(req.session.user.role) {
      case 'customer':
        return res.redirect('/customer/restaurants');
      case 'restaurant':
        return res.redirect('/restaurant/dashboard');
      case 'deliveryman':
        return res.redirect('/deliveryman/dashboard');
    }
  }
  res.redirect('/auth/login');
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
