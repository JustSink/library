const Datastore = require('nedb-promises');
const path = require('path');

const dir = path.join(__dirname, '..', '..', 'data');

module.exports = {
  users:    Datastore.create({ filename: path.join(dir, 'users.db'),    autoload: true }),
  books:    Datastore.create({ filename: path.join(dir, 'books.db'),    autoload: true }),
  readers:  Datastore.create({ filename: path.join(dir, 'readers.db'),  autoload: true }),
  loans:    Datastore.create({ filename: path.join(dir, 'loans.db'),    autoload: true }),
};
