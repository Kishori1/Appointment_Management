const mysql = require('mysql2');

// Create MySQL connection pool for better performance
const db = mysql.createPool({
  host: 'localhost',
  user: 'root', 
  password: 'kishori', 
  database: 'appointment_db', 
  waitForConnections: true,
  connectionLimit: 10, 
  queueLimit: 0,
});


db.getConnection((err, connection) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
  } else {
    console.log('Connected to MySQL');
    connection.release(); 
  }
});

module.exports = db;






// const mysql = require('mysql2');

// // Create MySQL connection pool
// const pool = mysql.createPool({
//   host: 'localhost',
//   user: 'root', 
//   password: 'kishori', 
//   database: 'appointment_db', 
//   waitForConnections: true,
//   connectionLimit: 10, 
//   queueLimit: 0,
// });

// // Test connection
// pool.getConnection((err, connection) => {
//   if (err) {
//     console.error('Error connecting to MySQL:', err);
//   } else {
//     console.log('Connected to MySQL');
//     connection.release(); 
//   }
// });

// module.exports = pool.promise(); // ✅ return a promise-based pool



















// // db.js


// const mysql = require('mysql2');


// // MySQL connection setup
// const db = mysql.createConnection({
//   host: 'localhost',
//   user: 'root', // Change this to your MySQL username
//   password: 'kishori', // Change this to your MySQL password
//   database: 'appointment_db', // Your database name
// });


// db.connect((err) => {
//   if (err) {
//     console.error('Error connecting to the database:', err);
//     return;
//   }
//   console.log('Connected to MySQL');
// });


// module.exports = db;
