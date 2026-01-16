/**
 * Initialize admin user
 * Run this script to create the default admin account
 */

const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const USERS_FILE = path.join(__dirname, '../data/users.json');

async function createAdminUser() {
  try {
    // Read existing users
    let users = [];
    if (fs.existsSync(USERS_FILE)) {
      const data = fs.readFileSync(USERS_FILE, 'utf8');
      users = JSON.parse(data);
    }

    // Check if admin already exists
    const adminExists = users.find(u => u.role === 'admin');
    if (adminExists) {
      console.log('Admin user already exists!');
      console.log(`Email: ${adminExists.email}`);
      return;
    }

    // Create admin user
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt); // Default password

    const adminUser = {
      id: 'admin_' + Math.random().toString(36).substring(2, 15),
      name: 'System Administrator',
      email: 'admin@exambridge.com',
      password: hashedPassword,
      role: 'admin',
      createdAt: new Date().toISOString(),
      lastLogin: null,
      disabilityType: 'none',
      verificationStatus: 'none',
      certificateUrl: null,
      recommendedFeatures: [],
      accessibilityFeatures: {
        tts: false,
        stt: false,
        dyslexicFont: false,
        highContrast: false,
        fontSize: 16,
        darkMode: false,
        extraTime: false,
        captions: false,
        keyboardOnly: false,
        wordSpacing: 0,
        colorTheme: 'default',
        lineFocusMode: false,
        screenMagnifier: false,
        customColorPalette: 'Default',
        lineHeight: 1.5
      }
    };

    users.push(adminUser);
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

    console.log('✅ Admin user created successfully!');
    console.log('📧 Email: admin@exambridge.com');
    console.log('🔑 Password: admin123');
    console.log('\n⚠️  Please change the password after first login!');
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  }
}

// Run the function
createAdminUser();
