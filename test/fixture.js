'use strict';

var Vinyl = require('vinyl');
var path = require('path');

module.exports = {
	files: [
		new Vinyl({
			base: __dirname,
			path: path.join(__dirname, 'a.js'),
			contents: Buffer.from('var a = 10;')
		}),
		new Vinyl({
			base: __dirname,
			path: path.join(__dirname, 'b.js')
		}),
		new Vinyl({
			base: __dirname,
			path: path.join(__dirname, 'x.less'),
			contents: Buffer.from('* { color: black; }')
		}),
		new Vinyl({
			base: __dirname,
			path: path.join(__dirname, 'y.less')
		})
	],
	filters: {
		buffer: function(file) {
			return file.isBuffer();
		},
		javascript: function(file) {
			var filename = file.basename;
			return filename.length > 3 && filename.indexOf('.js') >= 0;
		},
		asyncJavascript: function(file, _, done) {
			var filename = file.basename;
			var result = filename.length > 3 && filename.indexOf('.js') >= 0;
			setTimeout(function() { done(null, result); }, 0);
		},
		throwError: function(file) {
			throw Error('error');
		},
		asyncThrowError: function(file, _, done) {
			setTimeout(function() { done('error'); }, 0);
		}
	}
};
