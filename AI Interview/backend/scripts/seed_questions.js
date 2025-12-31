
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../database.sqlite');
const db = new sqlite3.Database(dbPath);

const questions = [
    {
        id: 'q1', text: 'What are the key differences between functional and class components in React?',
        type: 'technical', technology: 'React', complexity: 'Intermediate', category: 'Conceptual'
    },
    {
        id: 'q2', text: 'Explain the concept of Virtual DOM and how it improves performance.',
        type: 'technical', technology: 'React', complexity: 'Intermediate', category: 'Performance'
    },
    {
        id: 'q3', text: 'What is the purpose of useEffect hook? Give an example.',
        type: 'technical', technology: 'React', complexity: 'Beginner', category: 'Hooks'
    },
    {
        id: 'q4', text: 'How does the Event Loop work in Node.js?',
        type: 'technical', technology: 'Node.js', complexity: 'Advanced', category: 'Architecture'
    },
    {
        id: 'q5', text: 'Explain the difference between process.nextTick() and setImmediate().',
        type: 'technical', technology: 'Node.js', complexity: 'Advanced', category: 'Async'
    },
    {
        id: 'q6', text: 'What are Python decorators and how are they used?',
        type: 'technical', technology: 'Python', complexity: 'Intermediate', category: 'Language Features'
    },
    {
        id: 'q7', text: 'Explain the difference between list and tuple in Python.',
        type: 'technical', technology: 'Python', complexity: 'Beginner', category: 'Data Structures'
    }
];

db.serialize(() => {
    const stmt = db.prepare("INSERT OR REPLACE INTO questions (id, text, type, technology, complexity, category) VALUES (?, ?, ?, ?, ?, ?)");

    questions.forEach(q => {
        stmt.run(q.id, q.text, q.type, q.technology, q.complexity, q.category, (err) => {
            if (err) console.error("Error inserting", q.id, err.message);
            else console.log("Inserted", q.id);
        });
    });

    stmt.finalize();
    console.log("Seeding completed.");
});

db.close();
