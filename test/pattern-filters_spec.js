'use strict';

var check = require('./test-util').checkFilter;
var filters = require('../lib/pattern-filters');
var fixture = require('./fixture.js');
var fs = require('fs');
var os = require('os');
var path = require('path');
var Vinyl = require('vinyl');

describe('pattern filters', function() {
	describe('glob()', function() {
		it('should filter with glob pattern', function(done) {
			check(fixture.files, filters.glob('*.js'), function(filenames) {
				expect(filenames).toEqual(['a.js', 'b.js']);
				done();
			});
		});

		it('should filter with an array of glob patterns', function(done) {
			check(fixture.files, filters.glob(['a.*', '*.less']), function(filenames) {
				expect(filenames).toEqual(['a.js', 'x.less', 'y.less']);
				done();
			});
		});

		it('should exclude negated patterns in an array', function(done) {
			check(fixture.files, filters.glob(['*.js', '!b.js']), function(filenames) {
				expect(filenames).toEqual(['a.js']);
				done();
			});
		});

		it('should pass everything but excluded files if all patterns are negated', function(done) {
			check(fixture.files, filters.glob(['!*.js', '!x.*']), function(filenames) {
				expect(filenames).toEqual(['y.less']);
				done();
			});
		});

		it('should accept a pattern with leading "./"', function(done) {
			check(fixture.files, filters.glob('./**/*.less'), function(filenames) {
				expect(filenames).toEqual(['x.less', 'y.less']);
				done();
			});
		});

		it('should respect the nonegate option', function(done) {
			check(fixture.files, filters.glob('!*.js', { nonegate: true }), function(filenames) {
				expect(filenames).toEqual([]);
				done();
			});
		});

		it('should throw an error if the pattern is invalid', function() {
			expect(function() {
				filters.glob(null);
			}).toThrow();
		});
	});

	describe('ignore()', function() {
		var dir;
		var ignoreFile;

		beforeEach(async function() {
			dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'gulp-custom-filter-'));
			ignoreFile = path.join(dir, '.myignore');
			await fs.promises.writeFile(ignoreFile, '*.js\n!b.js');
		});

		afterEach(async function() {
			await fs.promises.rm(dir, { recursive: true });
		});

		it('should pass files outside of the base directory', function(done) {
			var outside = new Vinyl({
				base: path.join(__dirname, 'sub'),
				path: path.join(__dirname, 'a.js')
			});
			check([outside], filters.ignore(ignoreFile), function(filenames) {
				expect(filenames).toEqual(['a.js']);
				done();
			}, done.fail);
		});

		it('should pass files which equals to ignore file, if file is succesfully loaded', function (done) {
			check(fixture.files, filters.ignore(ignoreFile), function (filenames) {
				expect(filenames).toEqual(['b.js', 'x.less', 'y.less']);
				done();
			});
		});

		it('should result in an error, if file is failed to be loaded', function (done) {
			var ignore;
			check(fixture.files, ignore = filters.ignore('<<enoent>>'), function (_) {
				fail();
				done();
			}, function() {
				ignore('A', undefined, function(err, result) {
					expect(err).toBeTruthy();
					done();
				});
			});
		});
	});
});
