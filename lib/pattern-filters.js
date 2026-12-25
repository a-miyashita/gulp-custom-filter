'use strict';

var assertIsString = require('./assertions').isString;
var assertIsStringOrArray = require('./assertions').isStringOrArray;
var colors = require('ansi-colors');
var fs = require('fs');
var ig = require('ignore');
var log = require('fancy-log');
var minimatch = require('minimatch');
var path = require('path');

function glob(pattern, options) {
	assertIsStringOrArray(pattern, 'glob', 'pattern');
	var patterns = [].concat(pattern).map(stripLeadingDot);
	var isNegated = function(p) {
		return /^!*/.exec(p)[0].length % 2 === 1 && !(options && options.nonegate);
	};
	var negatives = patterns.filter(isNegated);
	var positives = patterns.filter(function(p) { return !isNegated(p); });

	return function(file, encode) {
		var matches = function(p) {
			return minimatch(file.relative, p, options);
		};
		// A negated pattern "matches" the files which it does not exclude.
		return (positives.length === 0 || positives.some(matches)) && negatives.every(matches);
	};
}

// `file.relative` never starts with "./", so such a pattern would match nothing.
function stripLeadingDot(pattern) {
	return typeof pattern === 'string' ? pattern.replace(/^(!*)(?:\.\/)+/, '$1') : pattern;
}

function ignore(filename) {
	assertIsString(filename, 'ignore', 'filename');
	var ignoreFilter = null;
	var error = null;
	var queue = [];

	fs.readFile(filename, function(err, data) {
		if (err) {
			log(colors.red('gulp-custom-filter.ignore: ' + err));
			error = err;
		} else {
			var rules = ig().add(
				data.toString('utf-8')
					.replace(/\r/g, '\n').trim().split('\n')
					.filter(function (str) {
						return str.length > 0;
					})
					.map(normalize)
			);
			ignoreFilter = function(filename) {
				// Ignore rules never apply to files outside of the base directory.
				return !ig.isPathValid(filename) || !rules.ignores(filename);
			};
		}
		queue.forEach(function(entry) {
			if (error) {
				entry.callback(error);
			} else {
				entry.callback(null, ignoreFilter(normalize(entry.filename)));
			}
		});
	});

	return function(file, encode, callback) {
		if (error) {
			callback(error);
		} else if (ignoreFilter !== null) {
			callback(null, ignoreFilter(normalize(file.relative)));
		} else {
			queue.push({
				callback: callback,
				filename: file.relative
			});
		}
	};
}

function normalize(filename) {
	return path.normalize(filename).replace(/\\/g, '/');
}

module.exports = {
	glob: glob,
	ignore: ignore
};
