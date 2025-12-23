const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: 'user' },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

const createAdmin = async () => {
    console.log('\n--- Create Admin User ---');

    rl.question('Enter MongoDB Connection URI (e.g., mongodb+srv://...): ', async (uri) => {
        try {
            if (!uri) {
                console.error('URI is required!');
                process.exit(1);
            }

            await mongoose.connect(uri.trim());
            console.log('Connected to MongoDB.');

            rl.question('Enter Admin Email: ', (email) => {
                rl.question('Enter Admin Password: ', async (password) => {
                    try {
                        // Check if user exists
                        const existingUser = await User.findOne({ email });
                        if (existingUser) {
                            console.log('A user with this email already exists.');

                            // Ask if we should update their role to admin
                            rl.question('Do you want to update this user to be an admin? (y/n): ', async (answer) => {
                                if (answer.toLowerCase() === 'y') {
                                    existingUser.role = 'admin';
                                    existingUser.password = await bcrypt.hash(password, 10); // Update password too
                                    await existingUser.save();
                                    console.log('Success! User updated to Admin.');
                                } else {
                                    console.log('Action cancelled.');
                                }
                                process.exit(0);
                            });
                            return;
                        }

                        // Create new admin
                        const hashedPassword = await bcrypt.hash(password, 10);

                        const adminUser = new User({
                            name: 'Admin User',
                            email: email,
                            password: hashedPassword,
                            role: 'admin',
                            createdAt: new Date()
                        });

                        await adminUser.save();
                        console.log('\nSUCCESS! Admin user created.');
                        console.log(`Email: ${email}`);
                        console.log(`Password: ${password}`);
                        console.log(`Role: admin`);

                        process.exit(0);
                    } catch (error) {
                        console.error('Error creating admin:', error.message);
                        process.exit(1);
                    }
                });
            });

        } catch (error) {
            console.error('Connection Error:', error.message);
            process.exit(1);
        }
    });
};

createAdmin();
