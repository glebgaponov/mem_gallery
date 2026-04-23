const express = require('express');
const { nanoid } = require('nanoid');
const cors = require('cors');

// Swagger
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// ===== ЛОГИ =====
app.use((req, res, next) => {
    res.on('finish', () => {
        console.log(`[${new Date().toISOString()}] ${req.method} ${res.statusCode} ${req.path}`);
    });
    next();
});

// ===== ДАННЫЕ =====
let memes = [
    { id: nanoid(6), title: "семпчк", imageUrl: "https://i.imgur.com/4cOubHl.jpeg", price: 222 },
    { id: nanoid(6), title: "семк", imageUrl: "https://i.pinimg.com/736x/31/61/ba/3161bae627055900351a317df4cbaab5.jpg", price: 222 },
    { id: nanoid(6), title: "мир без границ", imageUrl: "https://i.pinimg.com/736x/7d/e6/5b/7de65bd559f5cd1785a7d38fe76766a5.jpg", price: 111 },
    { id: nanoid(6), title: "Pepe", imageUrl: "https://i.imgur.com/0v5QK8E.jpeg", price: 7 },
    { id: nanoid(6), title: "Pepe", imageUrl: "https://i.imgur.com/0v5QK8E.jpeg", price: 7 },
    { id: nanoid(6), title: "Pepe", imageUrl: "https://i.imgur.com/0v5QK8E.jpeg", price: 7 },
    { id: nanoid(6), title: "Pepe", imageUrl: "https://i.imgur.com/0v5QK8E.jpeg", price: 7 },

];

// ===== SWAGGER =====
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Meme Shop API',
            version: '1.0.0',
            description: 'API для магазина мемов',
        },
        servers: [
            {
                url: `http://localhost:${port}`,
            },
        ],
    },
    apis: ['./app.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @swagger
 * components:
 *   schemas:
 *     Meme:
 *       type: object
 *       required:
 *         - title
 *         - imageUrl
 *         - price
 *       properties:
 *         id:
 *           type: string
 *         title:
 *           type: string
 *         imageUrl:
 *           type: string
 *         price:
 *           type: number
 *       example:
 *         id: "abc123"
 *         title: "Doge"
 *         imageUrl: "https://..."
 *         price: 5
 */

// ===== ВСПОМОГАТЕЛЬНАЯ =====
function findMemeOr404(id, res) {
    const meme = memes.find(m => m.id === id);
    if (!meme) {
        res.status(404).json({ error: "Meme not found" });
        return null;
    }
    return meme;
}

// ===== CREATE =====
/**
 * @swagger
 * /api/memes:
 *   post:
 *     summary: Создать мем
 *     tags: [Memes]
 */
app.post("/api/memes", (req, res) => {
    const { title, imageUrl, price } = req.body;

    if (!title || !imageUrl || price === undefined) {
        return res.status(400).json({ error: "All fields required" });
    }

    const meme = {
        id: nanoid(6),
        title: title.trim(),
        imageUrl: imageUrl.trim(),
        price: Number(price),
    };

    memes.push(meme);
    res.status(201).json(meme);
});

// ===== READ ALL =====
/**
 * @swagger
 * /api/memes:
 *   get:
 *     summary: Получить все мемы
 *     tags: [Memes]
 */
app.get("/api/memes", (req, res) => {
    res.json(memes);
});

// ===== READ ONE =====
/**
 * @swagger
 * /api/memes/{id}:
 *   get:
 *     summary: Получить мем по ID
 *     tags: [Memes]
 */
app.get("/api/memes/:id", (req, res) => {
    const meme = findMemeOr404(req.params.id, res);
    if (!meme) return;

    res.json(meme);
});

// ===== UPDATE =====
/**
 * @swagger
 * /api/memes/{id}:
 *   patch:
 *     summary: Обновить мем
 *     tags: [Memes]
 */
app.patch("/api/memes/:id", (req, res) => {
    const meme = findMemeOr404(req.params.id, res);
    if (!meme) return;

    const { title, imageUrl, price } = req.body;

    if (title === undefined && imageUrl === undefined && price === undefined) {
        return res.status(400).json({ error: "Nothing to update" });
    }

    if (title !== undefined) meme.title = title.trim();
    if (imageUrl !== undefined) meme.imageUrl = imageUrl.trim();
    if (price !== undefined) meme.price = Number(price);

    res.json(meme);
});

// ===== DELETE =====
/**
 * @swagger
 * /api/memes/{id}:
 *   delete:
 *     summary: Удалить мем
 *     tags: [Memes]
 */
app.delete("/api/memes/:id", (req, res) => {
    const exists = memes.some(m => m.id === req.params.id);
    if (!exists) {
        return res.status(404).json({ error: "Meme not found" });
    }

    memes = memes.filter(m => m.id !== req.params.id);
    res.status(204).send();
});

// ===== 404 =====
app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
});

// ===== ERROR =====
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Server error" });
});

// ===== START =====
app.listen(port, () => {
    console.log(`Server: http://localhost:${port}`);
    console.log(`Swagger: http://localhost:${port}/api-docs`);
});