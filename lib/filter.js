'use strict';

var assertIsFunction = require('./assertions').isFunction;
var promisenize = require('./promisenize');
var Transform = require('stream').Transform;

function filter(fn) {
	assertIsFunction(fn);
	var predicate = promisenize(fn);
	return new Transform({
		objectMode: true,
		transform: function(file, encode, done) {
			predicate(file, encode).then(function(isTarget) {
				if (isTarget) {
					done(null, file);
				} else {
					done();
				}
			}, done);
		}
	});
}

module.exports = filter;
