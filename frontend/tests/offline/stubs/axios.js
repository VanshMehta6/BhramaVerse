const inst = { get: async () => ({ data: { success: true, data: [] } }), post: async () => ({ data: { data: {} } }), put: async () => ({ data: { data: {} } }), patch: async () => ({ data: { data: {} } }), delete: async () => ({ data: { data: {} } }) };
export default { create: () => inst };
