'use strict';

const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
	{ ignores: ['coverage/'] },
	js.configs.recommended,
	{
		languageOptions: {
			sourceType: 'commonjs',
			globals: globals.node
		},
		rules: {
			'no-console': 'error',
			'no-unused-vars': ['error', { args: 'none' }],
			'comma-dangle': ['error', 'never'],
			complexity: ['error', 11]
		}
	},
	{
		files: ['test/**/*.js'],
		languageOptions: { globals: globals.jasmine }
	}
];
