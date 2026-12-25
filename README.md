# gulp-custom-filter
[![CI](https://github.com/a-miyashita/gulp-custom-filter/actions/workflows/ci.yml/badge.svg)](https://github.com/a-miyashita/gulp-custom-filter/actions/workflows/ci.yml)

A gulp plugin to filter files by customized filters.

## Install

```bash
$ npm install --save-dev gulp-custom-filter
```

Requires Node.js 22 or higher. Works with gulp 4 and gulp 5.

## Usage

```javascript
var filter = require('gulp-custom-filter');
var gulp = require('gulp');
var less = require('gulp-less');

function myFilter(file) {
	return file.basename.startsWith('my_');
}

gulp.task('less', function() {
	return gulp.src('./less/**/*.less')
		.pipe(filter(myFilter))
		.pipe(less())
		.pipe(gulp.dest('./css')
});
```

This is equivalent to:

```javascript
var filter = require('gulp-custom-filter');
var gulp = require('gulp');
var less = require('gulp-less');

gulp.task('less', function() {
	return gulp.src('./less/**/my_*.less')
		.pipe(less())
		.pipe(gulp.dest('./css')
});
```

You may set any predicate function to a vinyl file.

### Binary files with gulp 5

gulp 5 decodes files as UTF-8 by default, which corrupts binary files such as images.
This happens in `gulp.src()`, before any filter runs. Pass `encoding: false` for binary files:

```javascript
gulp.src('./images/**/*', { encoding: false })
	.pipe(filter(myFilter))
	.pipe(gulp.dest('./dist'));
```

### Basic filters

#### filter.not(fn)

Nagates filter conditions

```javascript
var not = filter.not;

gulp.src('./less/**/*.less')
	.pipe(filter(not(myFilter)) // will pass files which not satisfy myFilter
```	

This filter passes less files which its name does not start with 'my_'.

#### filter.and(fn1, fn2, ...)

Passes files which satisfy every filter conditions.

```javascript
var and = filter.and;

gulp.src('./less/**/*.less')
	.pipe(filter(and(myFilter1, myFilter2)) // will pass files which satisfy myFilter1 and myFilter2
```	

#### filter.or(fn1, fn2, ...)

Passes files which satisfy at least one of the filter conditions.

```javascript
var or = filter.or;

gulp.src('./less/**/*.less')
	.pipe(filter(or(myFilter1, myFilter2)) // will pass files which satisfy myFilter1 or myFilter2
```	

#### filter.all()

Passes every files. This is equivalent `function() { return true; }`

```javascript
var all = filter.all;

gulp.src('./less/**/*.less')
	.pipe(filter(all())) // no file will be filtered out.
```	

#### filter.none()

Passes no file. This is equivalent `function() { return false; }`

```javascript
var none = filter.none;

gulp.src('./less/**/*.less')
	.pipe(filter(none())) // no file will be passed.
```	

### Filename pattern filters

#### filter.glob(pattern, options)

Glob pattern filter for file name. Just a wrapper of minimatch.

```javascript
var glob = filter.glob;

gulp.src('./**/*.*')
	.pipe(filter(glob('./**/*.less')))
```	

* `pattern`: a string or an array of glob patterns, matched against `file.relative`.
  With an array, a file passes if it matches at least one pattern and is not excluded by any negated (`!`) pattern.
  The order of the patterns does not matter.
* `options`: optional options.

#### filter.ignore(filename)

Ignore list filter.

```javascript
var ignore = filter.ignore;

gulp.src('./**/*.*')
	.pipe(filter(ignore('.gitignore')))
```

* `filename`: filename to ignore file.

Files outside of the base directory (`file.relative` starts with `../`) are never ignored.

## Filter development guide

`gulp-custom-filter` accepts three type of predicate functions.

### Simple boolean predicates: function(file, [encode]): boolean

A predicate must have one or two argument(s).
It returns a boolean value `true`/`false`.

```javascript
gulp.src('./**/*.*')
	.pipe(filter(function(file, encode) {
		return file.isBuffer();
	});
```

To fail the predicate, just throw an error.

```javascript
gulp.src('./**/*.*')
	.pipe(filter(function(file, encode) {
		throw new Error('error');
	});
```


### Asynchronous predicates: function(file, [encode], done: function(err, result)): void

A predicate must have three arguments.
The third argument is a callback function to settle a result.

Call `done` with the second argument of `true`/`false`.

```javascript
gulp.src('./**/*.*')
	.pipe(filter(function(file, encode, done) {
		setTimeout(function() {
			done(null, file.isBuffer()); // 1st argument must be falsy.
		}, 0);
	});
```

To fail the predicate, call `done` with the first argument of non-falsy value.

```javascript
gulp.src('./**/*.*')
	.pipe(filter(function(file, encode, done) {
		setTimeout(function() {
			done(new Error('error'));
		}, 0);
	});
```

### Promise predicates: function(file, done: function(err, result)): Promise.<boolean>

A predicate must have one or two argument(s).
It returns a fulfilling promise of boolean value `true`/`false`.

```javascript
gulp.src('./**/*.*')
	.pipe(filter(function(file, encode) {
		return Promise.resolve(file.isBuffer());
	});
```

To fail the predicate, return a rejecting promise.

```javascript
gulp.src('./**/*.*')
	.pipe(filter(function(file, encode) {
		return Promise.reject(new Error('error'));
	});
```

## Release Notes

* v1.0.0
  * **Breaking:** Node.js 22 or higher is required
  * Support gulp 5 (gulp 4 is still supported)
  * Fix `glob()` failing when an array of patterns is given
  * Fix `glob()` never matching patterns with leading `./`
  * Fix `ignore()` failing on files outside of the base directory
  * Use native promises and streams; remove `promise` and `through2`
  * Security updates (library dependency)

* v0.4.4
  * Security updates (library dependency)
 
* v0.4.3
  * Update library dependency

* v0.3.0

  * Update library dependency
  * Update supporting version of Node.js
     * Now we support Node 6 or higher

* v0.2.5

	* Update supporting version of Node.js
	* Fix assertion error message of or() filter

## License

* MIT License
	* see [LICENSE](LICENSE)
