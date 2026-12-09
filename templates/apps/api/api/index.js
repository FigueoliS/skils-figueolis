// Vercel Serverless Function: every route is rewritten here (see vercel.json).
// The Nest app is compiled to dist/ by the build command before this runs.
module.exports = require("../dist/serverless").default;
