// Adds an `isArchived` flag. Archived content is hidden from the public site but kept (and restorable) in the admin.
module.exports = function archivable(schema) {
  schema.add({ isArchived: { type: Boolean, default: false } });
};
