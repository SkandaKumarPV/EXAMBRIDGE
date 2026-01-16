/**
 * College/Institution model definition
 */

class College {
  constructor(data) {
    this.id = data.id || Math.random().toString(36).substring(2, 15);
    this.name = data.name;
    this.code = data.code; // Unique college code
    this.address = data.address || '';
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }
}

module.exports = College;
