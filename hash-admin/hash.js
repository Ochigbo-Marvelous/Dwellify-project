const bcrypt = require('bcrypt');

const password = 'Marvelous@123'; // Your chosen password

bcrypt.hash(password, 10, (err, hash) => {
  if (err) throw err;
  console.log('🔐 Hashed password:', hash);
});
