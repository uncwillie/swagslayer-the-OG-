// Mock Supabase client for standalone / mock-mode operation
const createChainableMock = (): any => {
  const chain: any = {
    select: () => chain,
    insert: (data: any) => chain,
    update: (data: any) => chain,
    upsert: (data: any) => chain,
    delete: () => chain,
    eq: () => chain,
    neq: () => chain,
    gt: () => chain,
    gte: () => chain,
    lt: () => chain,
    lte: () => chain,
    like: () => chain,
    ilike: () => chain,
    is: () => chain,
    in: () => chain,
    contains: () => chain,
    containedBy: () => chain,
    range: () => chain,
    order: () => chain,
    limit: () => chain,
    single: async () => ({ data: null, error: null }),
    maybeSingle: async () => ({ data: null, error: null }),
    then: (resolve: any) => resolve({ data: [], error: null }),
  };
  return chain;
};

export const supabase: any = {
  auth: {
    getSession: async () => ({ data: { session: { user: { id: "mock-id" } } }, error: null }),
    getUser: async () => ({ data: { user: { id: "mock-id" } }, error: null }),
    signInWithPassword: async () => ({ data: { user: { id: "mock-id" }, session: {} }, error: null }),
    signUp: async () => ({ data: { user: { id: "mock-id" }, session: {} }, error: null }),
    signOut: async () => ({ error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
  },
  from: (_table: string) => createChainableMock(),
  storage: {
    from: (_bucket: string) => ({
      upload: async (_path: string, _file: any) => ({ data: { path: _path }, error: null }),
      getPublicUrl: (_path: string) => ({ data: { publicUrl: _path.startsWith("http") ? _path : `https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&q=80` } }),
    }),
  },
  functions: {
    invoke: async (_functionName: string, _options?: any) => ({
      data: {
        matches: [],
        rating: 8.5,
        feedback: "Looking fresh!",
        recommendations: ["Pair with sneakers"],
        text: "Looking fresh!",
      },
      error: null,
    }),
  },
};
