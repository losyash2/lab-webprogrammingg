const express = require("express");
const nodemailer = require("nodemailer");
require("dotenv").config();

const app = express();
const PORT = 3000;

// Дозволяємо серверу читати JSON з fetch-запитів
app.use(express.json());

// Роздаємо статичні файли з папки public
app.use(express.static("public"));

// Обробка форми зворотного зв'язку
app.post("/api/contact", async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        // Проста перевірка полів
        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: "Усі поля мають бути заповнені"
            });
        }

        // Проста перевірка email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Некоректний email"
            });
        }

        // Налаштування SMTP через Brevo
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });

        // Для перевірки в терміналі
        console.log("Відправка листа...");
        console.log("Відправник:", process.env.SENDER_EMAIL);
        console.log("Отримувач:", process.env.OWNER_EMAIL);
        console.log("Тема:", subject);

        // Відправка листа
        await transporter.sendMail({
            from: `"Форма сайту" <${process.env.SENDER_EMAIL}>`,
            to: process.env.OWNER_EMAIL,
            replyTo: email,
            subject: `Нове повідомлення: ${subject}`,
            text: `
Ім'я: ${name}
Email: ${email}
Тема: ${subject}

Повідомлення:
${message}
            `
        });

        console.log("Лист успішно прийнято Brevo для відправки");

        res.status(200).json({
            success: true,
            message: "Повідомлення успішно відправлено"
        });

    } catch (error) {
        console.error("Помилка відправки email:", error);

        res.status(500).json({
            success: false,
            message: "Помилка сервера під час відправки повідомлення"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running: http://localhost:${PORT}`);
});