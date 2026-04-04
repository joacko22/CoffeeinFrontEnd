module.exports = {
  testEnvironment: 'node',
  transform: {
    '^.+\\.(js|jsx|mjs|cjs|ts|tsx)$': 'babel-jest',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(immer|@reduxjs/toolkit|redux-toolkit|socket\\.io-client|engine\\.io-client|socket\\.io-parser|@socket\\.io|debug|ms|@react-native-async-storage))',
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '<rootDir>/__tests__/App.test.tsx',
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
};
