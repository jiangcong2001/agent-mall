const Datastore = require('nedb-promises');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '..', 'data');

const collections = {};

function createCollection(name, options = {}) {
  const filePath = path.join(DB_PATH, `${name}.db`);
  const db = Datastore.create({ filename: filePath, autoload: true, ...options });

  const methods = {
    async find(filter = {}) { return db.find(filter); },
    async findOne(filter = {}) { return db.findOne(filter); },
    async findById(id, ...args) { return db.findOne({ _id: id }, ...args); },
    async findByIdAndUpdate(id, update, opts = {}) {
      const doc = await db.findOne({ _id: id });
      if (!doc) return opts.new ? null : null;
      Object.assign(doc, update, { updatedAt: new Date() });
      if (opts.new) await db.update({ _id: id }, doc, {});
      else await db.update({ _id: id }, doc, {});
      return opts.new ? doc : doc;
    },
    async findOneAndUpdate(filter, update, opts = {}) {
      const doc = await db.findOne(filter);
      if (!doc) return null;
      Object.assign(doc, update, { updatedAt: new Date() });
      const num = await db.update(filter, doc, {});
      return opts.new ? doc : doc;
    },
    async create(data) {
      const doc = { ...data, _id: generateId(), createdAt: new Date(), updatedAt: new Date() };
      await db.insert(doc);
      return doc;
    },
    async insert(data) { return db.insert({ ...data, _id: generateId(), createdAt: new Date(), updatedAt: new Date() }); },
    async update(filter, update, opts = {}) {
      const docs = await db.find(filter);
      for (const doc of docs) {
        Object.assign(doc, update, { updatedAt: new Date() });
        await db.update({ _id: doc._id }, doc, {});
      }
      return docs.length;
    },
    async count(filter = {}) { return db.count(filter); },
    async findByIdAndDelete(id) {
      const doc = await db.findOne({ _id: id });
      if (doc) await db.remove({ _id: id }, {});
      return doc;
    },
    async deleteMany(filter = {}) { return db.remove(filter, { multi: true }); },

    aggregate(pipeline) { return aggregateStub(db, pipeline); },
    populate(path, select) { return this; },
    sort(criteria) {
      this._sort = criteria;
      return this;
    },
    skip(n) { this._skip = n; return this; },
    limit(n) { this._limit = n; return this; },
    async exec() { return db.find({}); },
    then(resolve) { resolve(db.find({}).then(r => r)); },
  };

  Object.defineProperty(methods, '_id', { value: '_id' });
  methods.populate = function () { return this; };
  methods.__proto__ = {};

  return methods;
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

async function aggregateStub(db, pipeline) {
  const allDocs = await db.find({});
  let result = allDocs;
  for (const stage of pipeline) {
    if (stage.$match) {
      result = result.filter(doc => matchFilter(doc, stage.$match));
    }
    if (stage.$group) {
      const groups = {};
      const idField = stage.$group._id;
      for (const doc of result) {
        const key = typeof idField === 'string' && idField.startsWith('$') ? resolveField(doc, idField) : JSON.stringify(idField);
        if (!groups[key]) groups[key] = {};
        for (const [k, v] of Object.entries(stage.$group)) {
          if (k === '_id') continue;
          if (v.$sum) {
            const field = v.$sum;
            groups[key][k] = (groups[key][k] || 0) + (field === 1 ? 1 : (resolveField(doc, field) || 0));
          }
          if (v.$first) groups[key][k] = resolveField(doc, v.$first);
        }
      }
      result = Object.entries(groups).map(([key, val]) => ({ _id: key, ...val }));
    }
    if (stage.$sort) {
      for (const [k, v] of Object.entries(stage.$sort)) {
        result.sort((a, b) => v > 0 ? (a[k] > b[k] ? 1 : -1) : (a[k] < b[k] ? 1 : -1));
      }
    }
  }
  return result;
}

function resolveField(obj, path) {
  const parts = typeof path === 'string' ? path.replace(/^\$/, '').split('.') : [path];
  let val = obj;
  for (const p of parts) { val = val?.[p]; }
  return val;
}

function matchFilter(doc, filter) {
  for (const [key, val] of Object.entries(filter)) {
    if (val && typeof val === 'object') {
      if (val.$gte !== undefined && doc[key] < val.$gte) return false;
      if (val.$lte !== undefined && doc[key] > val.$lte) return false;
      if (val.$in && !val.$in.includes(doc[key])) return false;
      if (val.$regex) {
        const re = new RegExp(val.$regex, val.$options || '');
        if (!re.test(doc[key] || '')) return false;
      }
    } else {
      if (doc[key] !== val) return false;
    }
  }
  return true;
}

module.exports = { createCollection, generateId };
