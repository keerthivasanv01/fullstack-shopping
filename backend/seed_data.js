const http = require('http');

const API_PATH = '/api/products/seed';

// Initial data from your MainScreen.jsx
const categories = [
    { name: "Sandals", img: "https://via.placeholder.com/300?text=Sandals", tags: ["MENS", "WOMENS"] },
    { name: "Slippers", img: "https://via.placeholder.com/300?text=Slippers", tags: ["WOMENS", "KIDS"] },
    { name: "Lace Up", img: "https://via.placeholder.com/300?text=LaceUp", tags: ["MENS", "KIDS"] },
    { name: "Jutis", img: "https://via.placeholder.com/300?text=Jutis", tags: ["WOMENS"] },
    { name: "Kolhapuris", img: "https://via.placeholder.com/300?text=Kolhapuris", tags: ["MENS", "WOMENS"] },
    { name: "Loafers", img: "https://via.placeholder.com/300?text=Loafers", tags: ["MENS", "WOMENS", "KIDS"] },
    { name: "Moccasins", img: "https://via.placeholder.com/300?text=Moccasins", tags: ["MENS", "KIDS"] },
    { name: "Monk", img: "https://via.placeholder.com/300?text=Monk", tags: ["MENS"] },
    { name: "Sneakers", img: "https://via.placeholder.com/300?text=Sneakers", tags: ["MENS", "WOMENS", "KIDS"] },
    { name: "Boots", img: "https://via.placeholder.com/300?text=Boots", tags: ["MENS", "WOMENS"] },
    { name: "Flip Flops", img: "https://via.placeholder.com/300?text=FlipFlops", tags: ["WOMENS", "KIDS"] },
    { name: "Ballerinas", img: "https://via.placeholder.com/300?text=Ballerinas", tags: ["WOMENS", "KIDS"] },
    { name: "School Shoes", img: "https://via.placeholder.com/300?text=SchoolShoes", tags: ["KIDS"] },
    { name: "Sports Shoes", img: "https://via.placeholder.com/300?text=SportsShoes", tags: ["MENS", "WOMENS", "KIDS"] },
    { name: "Heels", img: "https://via.placeholder.com/300?text=Heels", tags: ["WOMENS"] },
    { name: "Slip-ons", img: "https://via.placeholder.com/300?text=Slip-ons", tags: ["MENS", "WOMENS"] },
    { name: "Clogs", img: "https://via.placeholder.com/300?text=Clogs", tags: ["KIDS"] },
    { name: "Derby", img: "https://via.placeholder.com/300?text=Derby", tags: ["MENS"] },
    { name: "Mary Janes", img: "https://via.placeholder.com/300?text=MaryJanes", tags: ["WOMENS", "KIDS"] },
];

const products = [
    ...categories.map((c, i) => ({
        name: c.name,
        price: 1199 + i * 150,
        oldPrice: 1499 + i * 200,
        image: c.img,
        category: c.name,
        tags: c.tags || [],
        color: i % 3 === 0 ? 'White' : i % 3 === 1 ? 'Beige' : 'Black',
        sizes: [6, 7, 8, 9, 10].slice(0, (i % 5) + 1),
        type: i % 2 === 0 ? 'Casual' : 'Sports',
        rating: 4 + (i % 2) * 0.5,
        description: `${c.name} — A comfortable, well-crafted shoe combining modern style with everyday comfort.`
    })),
    {
        name: 'Sneakers',
        image: 'https://static.vecteezy.com/system/resources/previews/057/459/950/non_2x/stunning-classic-running-shoes-purple-and-white-transparent-background-cutout-professional-png.png',
        price: 1299,
        oldPrice: 2499,
        tags: ['MENS', 'WOMENS', 'KIDS'],
        color: 'Purple',
        sizes: [6, 7, 8, 9, 10],
        type: 'Sports',
        rating: 4.7,
        description: 'Stunning classic running shoes.'
    }
];

function seedProducts() {
    console.log(`Attempting to seed ${products.length} products...`);

    const data = JSON.stringify(products);

    const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/products/seed',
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
                console.log('✅ Success! Products added to DB.');
            } else {
                console.log('❌ Failed. Response Body:', responseData);
            }
        });
    });

    req.on('error', (error) => {
        console.error('❌ Error:', error.message);
    });

    req.write(data);
    req.end();
}

seedProducts();
