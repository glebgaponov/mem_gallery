const express = require('express');
const { nanoid } = require('nanoid');
const cors = require('cors');

// Swagger
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Логирование
app.use((req, res, next) => {
    res.on('finish', () => {
        console.log(`[${new Date().toISOString()}] ${req.method} ${res.statusCode} ${req.path}`);
    });
    next();
});

// ===== ДАННЫЕ =====
let memes = [
    { id: nanoid(6), title: "семпчк", imageUrl: "https://i.imgur.com/4cOubHl.jpeg", price: 222 },
    { id: nanoid(6), title: "семк", imageUrl: "https://i.pinimg.com/736x/c2/ca/08/c2ca08a996126a67d06a5e0213bdd177.jpg", price: 222 },
    { id: nanoid(6), title: "семк", imageUrl: "https://i.pinimg.com/736x/31/61/ba/3161bae627055900351a317df4cbaab5.jpg", price: 111 },
];

// ===== SWAGGER КОНФИГУРАЦИЯ =====
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Meme Shop API',
            version: '1.0.0',
            description: 'API для управления мемами (CRUD)',
        },
        servers: [
            { url: `http://localhost:${port}`, description: 'Локальный сервер' },
        ],
    },
    apis: ['./app.js'], // читает JSDoc из этого файла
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
 *           description: Уникальный ID (генерируется автоматически)
 *         title:
 *           type: string
 *           description: Название мема
 *         imageUrl:
 *           type: string
 *           description: Ссылка на картинку
 *         price:
 *           type: number
 *           description: Цена в рублях
 *       example:
 *         id: "abc123"
 *         title: "Doge"
 *         imageUrl: "https://i.imgur.com/4AiXzf8.jpeg"
 *         price: 5
 */

// ===== ВСПОМОГАТЕЛЬНАЯ ФУНКЦИЯ =====
function findMemeOr404(id, res) {
    const meme = memes.find(m => m.id === id);
    if (!meme) {
        res.status(404).json({ error: "Meme not found" });
        return null;
    }
    return meme;
}

/**
 * @swagger
 * /api/memes:
 *   get:
 *     summary: Получить список всех мемов
 *     tags: [Memes]
 *     responses:
 *       200:
 *         description: Список мемов
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Meme'
 */
app.get("/api/memes", (req, res) => {
    res.json(memes);
});

/**
 * @swagger
 * /api/memes/{id}:
 *   get:
 *     summary: Получить мем по ID
 *     tags: [Memes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID мема
 *     responses:
 *       200:
 *         description: Найденный мем
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Meme'
 *       404:
 *         description: Мем не найден
 */
app.get("/api/memes/:id", (req, res) => {
    const meme = findMemeOr404(req.params.id, res);
    if (meme) res.json(meme);
});

/**
 * @swagger
 * /api/memes:
 *   post:
 *     summary: Создать новый мем
 *     tags: [Memes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - imageUrl
 *               - price
 *             properties:
 *               title:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *               price:
 *                 type: number
 *           example:
 *             title: "Новый мем"
 *             imageUrl: "https://example.com/meme.jpg"
 *             price: 100
 *     responses:
 *       201:
 *         description: Мем успешно создан
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Meme'
 *       400:
 *         description: Не все поля заполнены
 */
app.post("/api/memes", (req, res) => {
    const { title, imageUrl, price } = req.body;
    if (!title || !imageUrl || price === undefined) {
        return res.status(400).json({ error: "All fields required" });
    }
    const newMeme = {
        id: nanoid(6),
        title: title.trim(),
        imageUrl: imageUrl.trim(),
        price: Number(price),
    };
    memes.push(newMeme);
    res.status(201).json(newMeme);
});

/**
 * @swagger
 * /api/memes/{id}:
 *   patch:
 *     summary: Обновить мем (одно или несколько полей)
 *     tags: [Memes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID мема
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *               price:
 *                 type: number
 *           example:
 *             title: "Обновлённый мем"
 *             price: 99
 *     responses:
 *       200:
 *         description: Мем обновлён
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Meme'
 *       400:
 *         description: Нет данных для обновления
 *       404:
 *         description: Мем не найден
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

/**
 * @swagger
 * /api/memes/{id}:
 *   delete:
 *     summary: Удалить мем
 *     tags: [Memes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID мема
 *     responses:
 *       204:
 *         description: Удалено без тела
 *       404:
 *         description: Мем не найден
 */
app.delete("/api/memes/:id", (req, res) => {
    const exists = memes.some(m => m.id === req.params.id);
    if (!exists) return res.status(404).json({ error: "Meme not found" });
    memes = memes.filter(m => m.id !== req.params.id);
    res.status(204).send();
});

// Корневой маршрут (чтобы не было "Not found" при открытии http://localhost:3000)
app.get("/", (req, res) => {
    res.send("Meme Shop API is running. Go to <a href='/api-docs'>/api-docs</a> for Swagger documentation.");
});

// 404 для остальных маршрутов
app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
});

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Server error" });
});

// Запуск сервера
app.listen(port, () => {
    console.log(`Сервер запущен: http://localhost:${port}`);
    console.log(`Swagger UI: http://localhost:${port}/api-docs`);
});