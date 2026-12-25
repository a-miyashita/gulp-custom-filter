'use strict';

var filter = require('../');
var fs = require('fs');
var gulp = require('gulp');
var os = require('os');
var path = require('path');
var pipeline = require('stream').promises.pipeline;

describe('integration with gulp', function() {
	var dir;

	beforeEach(async function() {
		dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'gulp-custom-filter-'));
		await fs.promises.mkdir(path.join(dir, 'src'));
	});

	afterEach(async function() {
		await fs.promises.rm(dir, { recursive: true });
	});

	function run(targetFilter, options) {
		return pipeline(
			gulp.src('src/*', Object.assign({ cwd: dir }, options)),
			filter(targetFilter),
			gulp.dest(path.join(dir, 'out'))
		);
	}

	it('should not lose files beyond the stream buffer size', async function() {
		for (var i = 0; i < 100; i++) {
			await fs.promises.writeFile(path.join(dir, 'src', i + (i % 2 ? '.js' : '.less')), 'x');
		}
		await run(filter.glob('*.js'));
		var files = await fs.promises.readdir(path.join(dir, 'out'));
		expect(files.length).toBe(50);
		expect(files.every(function(name) { return name.endsWith('.js'); })).toBe(true);
	});

	it('should keep binary contents with encoding: false', async function() {
		var contents = Buffer.from([0xff, 0x00, 0xfe, 0x80]);
		await fs.promises.writeFile(path.join(dir, 'src', 'image.png'), contents);
		await run(filter.all(), { encoding: false });
		expect(await fs.promises.readFile(path.join(dir, 'out', 'image.png'))).toEqual(contents);
	});

	it('should propagate a predicate error', async function() {
		await fs.promises.writeFile(path.join(dir, 'src', 'a.js'), 'x');
		await expectAsync(run(function() { throw new Error('predicate failed'); }))
			.toBeRejectedWithError('predicate failed');
	});
});
