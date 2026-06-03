const fs = require('fs');
const path = require('path');

const USERS_FILE = path.join(__dirname, 'users.json');

/**
 * Simple file-based user storage
 * In production, use a proper database
 */
class UserStore {
  constructor() {
    this.initializeStore();
  }

  /**
   * Initialize the users file if it doesn't exist
   */
  initializeStore() {
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
    }
  }

  /**
   * Read all users from file
   */
  getAllUsers() {
    try {
      const data = fs.readFileSync(USERS_FILE, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error reading users:', error);
      return [];
    }
  }

  /**
   * Save users to file
   */
  saveUsers(users) {
    try {
      fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
      return true;
    } catch (error) {
      console.error('Error saving users:', error);
      return false;
    }
  }

  /**
   * Find a user by username
   */
  findByUsername(username) {
    const users = this.getAllUsers();
    return users.find(user => user.username === username);
  }

  /**
   * Create a new user
   */
  createUser(username, hashedPassword) {
    const users = this.getAllUsers();
    
    const newUser = {
      id: Date.now().toString(),
      username,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    this.saveUsers(users);
    
    return newUser;
  }

  /**
   * Check if username already exists
   */
  userExists(username) {
    return this.findByUsername(username) !== undefined;
  }
}

module.exports = new UserStore();
