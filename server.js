const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');

// Підключаємо ваш секретний ключ
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/completed-goals/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;

    const snapshot = await db.collection('completed_goals')
      .where('userId', '==', userId)
      .orderBy('completedAt', 'desc')
      .get();

    const goals = [];
    snapshot.forEach(doc => {
      goals.push({ id: doc.id, ...doc.data() });
    });

    res.status(200).json(goals);
  } catch (error) {
    console.error("Помилка отримання даних:", error);
    res.status(500).json({ error: "Помилка сервера при читанні цілей" });
  }
});

app.post('/api/completed-goals', async (req, res) => {
  try {
    const { title, deadline, userId } = req.body;

    const newCompletedGoal = {
      title: title,
      deadline: deadline,
      userId: userId,
      completedAt: new Date().toISOString(), 
      status: 'completed'
    };

    const docRef = await db.collection('completed_goals').add(newCompletedGoal);
    
    res.status(201).json({ message: "Ціль успішно збережено", id: docRef.id });
  } catch (error) {
    console.error("Помилка збереження даних:", error);
    res.status(500).json({ error: "Помилка сервера при записі цілі" });
  }
});

// ЗАПУСК СЕРВЕРА
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Сервер успішно запущено на порту ${PORT}`);
});