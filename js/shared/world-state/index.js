/*
 * Node entry point for Embervale shared world state.
 * The browser loads map.js and rules.js directly as classic scripts.
 */
'use strict';

module.exports = {
  ...require('./map.js'),
  ...require('./rules.js'),
};
