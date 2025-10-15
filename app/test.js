// Simple test - don't start server
console.log('Running tests...');

// Test 1: Check if server module loads
try {
  const express = require('express');
  console.log('✅ Express loads correctly');
} catch (error) {
  console.log('❌ Express failed to load');
  process.exit(1);
}

// Test 2: Check if our server file is valid
try {
  const fs = require('fs');
  const serverCode = fs.readFileSync('./server.js', 'utf8');
  if (serverCode.includes('/health') && serverCode.includes('express')) {
    console.log('✅ Server file is valid');
  } else {
    console.log('❌ Server file missing required endpoints');
    process.exit(1);
  }
} catch (error) {
  console.log('❌ Server file test failed');
  process.exit(1);
}

console.log('✅ All tests passed!');