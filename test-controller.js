// Run this locally: node test-controller.js
const controllers = require('./src/controllers/studentController');

console.log('📦 Student Controller Exports:');
console.log('==============================');
Object.keys(controllers).forEach(key => {
  console.log(`✅ ${key}: ${typeof controllers[key] === 'function' ? 'function' : '❌ NOT A FUNCTION'}`);
});

if (typeof controllers.getStudents === 'function') {
  console.log('\n✅ All good! getStudents is exported correctly.');
} else {
  console.log('\n❌ CRITICAL: getStudents is NOT exported!');
}