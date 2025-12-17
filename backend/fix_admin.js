const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/my_webpage_db';

mongoose.connect(MONGODB_URI)
    .then(async () => {
        console.log('Connected to DB');

        const email = 'admin@example.com';
        const user = await User.findOne({ email });

        if (user) {
            console.log('User found:');
            console.log('ID:', user._id);
            console.log('Name:', user.name);
            console.log('Email:', user.email);
            console.log('Role:', user.role);
            console.log('Password (hashed/plain):', user.password);

            if (user.role !== 'admin') {
                console.log('UPDATING USER TO ADMIN ROLE...');
                user.role = 'admin';
                await user.save();
                console.log('User updated to admin.');
            } else {
                console.log('User is already admin.');
            }
        } else {
            console.log('User not found. Creating admin user...');
            const newUser = new User({
                name: "Admin User",
                email: email,
                password: "adminpassword123",
                role: "admin"
            });
            await newUser.save();
            console.log('Admin user created successfully.');
        }

        mongoose.connection.close();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
