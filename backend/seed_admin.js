const http = require('http');

const adminUser = {
    name: "Admin User",
    email: "admin@example.com",
    password: "adminpassword123",
    role: "admin"
};

function seedAdmin() {
    console.log('Attempting to create admin user...');

    const data = JSON.stringify(adminUser);

    const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/register',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(data)
        }
    };

    const req = http.request(options, (res) => {
        let responseData = '';

        res.on('data', (chunk) => {
            responseData += chunk;
        });

        res.on('end', () => {
            console.log(`Status Code: ${res.statusCode}`);
            if (res.statusCode >= 200 && res.statusCode < 300) {
                console.log('✅ Success! Admin user created.');
                console.log('Credentials:');
                console.log(`Email: ${adminUser.email}`);
                console.log(`Password: ${adminUser.password}`);
            } else {
                try {
                    const parsed = JSON.parse(responseData);
                    console.log('❌ Failed:', parsed.message || responseData);
                } catch (e) {
                    console.log('❌ Failed. Response Body:', responseData);
                }
            }
        });
    });

    req.on('error', (error) => {
        console.error('❌ Error:', error.message);
    });

    req.write(data);
    req.end();
}

seedAdmin();
