// If the real `mongoose` package is installed it is used as is. Otherwise (e.g. an offline machine) a tiny stand-in
// that only records schema definitions is installed, so schema/seed consistency tests can still run.
const Module = require('module');
let real = true;
try { require.resolve('mongoose'); } catch (e) { real = false; }

if (!real) {
  class Schema {
    constructor(obj) { this.obj = { ...obj }; this.paths = {}; Object.keys(obj).forEach((k) => { this.paths[k] = obj[k]; }); }
    add(o) { Object.assign(this.obj, o); Object.keys(o).forEach((k) => { this.paths[k] = o[k]; }); }
    plugin(fn) { fn(this); }
    index() {} pre() {} post() {}
    get methods() { return (this._m = this._m || {}); }
  }
  Schema.Types = { ObjectId: 'ObjectId', Mixed: 'Mixed' };
  const models = {};
  const stub = {
    Schema, set() {}, Types: { ObjectId: class ObjectId { constructor(v) { if (!/^[0-9a-fA-F]{24}$/.test(String(v))) throw new Error('bad id'); this.v = String(v); } toString() { return this.v; } static isValid(v) { return /^[0-9a-fA-F]{24}$/.test(String(v)); } } },
    model(name, schema) { if (schema) models[name] = { modelName: name, schema }; return models[name]; },
    models, connection: { readyState: 0 },
  };
  const orig = Module._load;
  Module._load = function load(request, ...rest) {
    if (request === 'mongoose') return stub;
    if (request === 'bcryptjs') return { hash: async (x) => x, compare: async () => true };
    return orig.call(this, request, ...rest);
  };
}
module.exports = { usingRealMongoose: real };
