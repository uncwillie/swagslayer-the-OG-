// Mock / In-Memory & LocalStorage backed client for standalone operation

const INITIAL_WARDROBE = [
  {
    id: "wardrobe-1",
    user_id: "mock-id",
    item_type: "Vintage Leather Biker Jacket",
    category: "Outerwear",
    color: "Black",
    brand: "Acne Studios",
    material: "Leather",
    style: "Streetwear",
    wear_condition: "excellent",
    wear_count: 5,
    image_url: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80",
    ai_description: "Classic oversized biker jacket with silver hardware accents.",
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: "wardrobe-2",
    user_id: "mock-id",
    item_type: "Relaxed Utility Cargo Pants",
    category: "Bottoms",
    color: "Charcoal Grey",
    brand: "Stüssy",
    material: "Cotton Twill",
    style: "Streetwear",
    wear_condition: "good",
    wear_count: 8,
    image_url: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop&q=80",
    ai_description: "Deep pocket utilitarian cargo trousers with loose drape.",
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "wardrobe-3",
    user_id: "mock-id",
    item_type: "Heavyweight Boxy Tee",
    category: "Tops",
    color: "Off-White",
    brand: "Fear of God",
    material: "100% Cotton",
    style: "Minimalist",
    wear_condition: "good",
    wear_count: 12,
    image_url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80",
    ai_description: "Premium heavy cotton t-shirt with dropped shoulder cut.",
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: "wardrobe-4",
    user_id: "mock-id",
    item_type: "Chunky Retro Runner Sneakers",
    category: "Footwear",
    color: "Silver & White",
    brand: "Asics",
    material: "Mesh & Leather",
    style: "Athleisure",
    wear_condition: "good",
    wear_count: 15,
    image_url: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&auto=format&fit=crop&q=80",
    ai_description: "Technical runner silhouette with responsive cushioned sole.",
    created_at: new Date().toISOString(),
  },
];

function getTableData(table: string): any[] {
  try {
    const raw = localStorage.getItem(`swag_${table}`);
    if (raw) return JSON.parse(raw);
    if (table === "wardrobe_items") {
      localStorage.setItem(`swag_${table}`, JSON.stringify(INITIAL_WARDROBE));
      return INITIAL_WARDROBE;
    }
    return [];
  } catch {
    return table === "wardrobe_items" ? INITIAL_WARDROBE : [];
  }
}

function setTableData(table: string, data: any[]) {
  try {
    localStorage.setItem(`swag_${table}`, JSON.stringify(data));
  } catch (e) {
    console.error("Storage error:", e);
  }
}

const createChainableQuery = (table: string) => {
  let filters: Array<(item: any) => boolean> = [];
  let sortField: string | null = null;
  let sortAscending = true;

  const chain: any = {
    select: (_cols?: string) => chain,
    order: (field: string, opts?: { ascending?: boolean }) => {
      sortField = field;
      sortAscending = opts?.ascending ?? true;
      return chain;
    },
    eq: (col: string, val: any) => {
      filters.push((item) => item[col] === val);
      return chain;
    },
    neq: (col: string, val: any) => {
      filters.push((item) => item[col] !== val);
      return chain;
    },
    gt: (col: string, val: any) => {
      filters.push((item) => item[col] > val);
      return chain;
    },
    gte: (col: string, val: any) => {
      filters.push((item) => item[col] >= val);
      return chain;
    },
    lt: (col: string, val: any) => {
      filters.push((item) => item[col] < val);
      return chain;
    },
    lte: (col: string, val: any) => {
      filters.push((item) => item[col] <= val);
      return chain;
    },
    in: (col: string, vals: any[]) => {
      filters.push((item) => vals.includes(item[col]));
      return chain;
    },
    single: async () => {
      const items = getTableData(table).filter((item) => filters.every((f) => f(item)));
      return { data: items[0] || null, error: null };
    },
    maybeSingle: async () => {
      const items = getTableData(table).filter((item) => filters.every((f) => f(item)));
      return { data: items[0] || null, error: null };
    },
    insert: async (newData: any) => {
      const current = getTableData(table);
      const itemsToInsert = Array.isArray(newData) ? newData : [newData];
      const withIds = itemsToInsert.map((d) => ({
        id: d.id || `item_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        created_at: d.created_at || new Date().toISOString(),
        ...d,
      }));
      const updated = [...withIds, ...current];
      setTableData(table, updated);
      return { data: withIds, error: null };
    },
    upsert: async (newData: any, _opts?: any) => {
      const current = getTableData(table);
      const dataObj = Array.isArray(newData) ? newData[0] : newData;
      const index = current.findIndex((item) => item.id === dataObj.id || (item.user_id && item.user_id === dataObj.user_id));
      if (index >= 0) {
        current[index] = { ...current[index], ...dataObj, updated_at: new Date().toISOString() };
      } else {
        current.unshift({
          id: dataObj.id || `item_${Date.now()}`,
          created_at: new Date().toISOString(),
          ...dataObj,
        });
      }
      setTableData(table, current);
      return { data: dataObj, error: null };
    },
    update: (updateData: any) => {
      const executeUpdate = async () => {
        const current = getTableData(table);
        const updated = current.map((item) => {
          if (filters.every((f) => f(item))) {
            return { ...item, ...updateData, updated_at: new Date().toISOString() };
          }
          return item;
        });
        setTableData(table, updated);
        return { data: updated, error: null };
      };
      // Allow further chaining (.eq(...))
      const updateChain = {
        ...chain,
        then: (resolve: any) => executeUpdate().then(resolve),
      };
      return updateChain;
    },
    delete: () => {
      const executeDelete = async () => {
        const current = getTableData(table);
        const remaining = current.filter((item) => !filters.every((f) => f(item)));
        setTableData(table, remaining);
        return { data: null, error: null };
      };
      const deleteChain = {
        ...chain,
        then: (resolve: any) => executeDelete().then(resolve),
      };
      return deleteChain;
    },
    then: (resolve: any) => {
      let items = getTableData(table).filter((item) => filters.every((f) => f(item)));
      if (sortField) {
        items.sort((a, b) => {
          if (a[sortField!] < b[sortField!]) return sortAscending ? -1 : 1;
          if (a[sortField!] > b[sortField!]) return sortAscending ? 1 : -1;
          return 0;
        });
      }
      return resolve({ data: items, error: null });
    },
  };

  return chain;
};

export const supabase: any = {
  auth: {
    getSession: async () => {
      const user = JSON.parse(localStorage.getItem("mock_user") || '{"id":"mock-id","email":"user@swagslayer.ai"}');
      return { data: { session: { user, access_token: "mock-token" } }, error: null };
    },
    getUser: async () => {
      const user = JSON.parse(localStorage.getItem("mock_user") || '{"id":"mock-id","email":"user@swagslayer.ai"}');
      return { data: { user }, error: null };
    },
    signInWithPassword: async () => {
      const user = { id: "mock-id", email: "user@swagslayer.ai" };
      localStorage.setItem("mock_user", JSON.stringify(user));
      return { data: { user, session: { user, access_token: "mock-token" } }, error: null };
    },
    signUp: async () => {
      const user = { id: "mock-id", email: "user@swagslayer.ai" };
      localStorage.setItem("mock_user", JSON.stringify(user));
      return { data: { user, session: { user, access_token: "mock-token" } }, error: null };
    },
    signOut: async () => {
      localStorage.removeItem("mock_user");
      return { error: null };
    },
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
  },
  from: (table: string) => createChainableQuery(table),
  storage: {
    from: (_bucket: string) => ({
      upload: async (path: string, file: any) => {
        let publicUrl = "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop&q=80";
        if (file && typeof file === "object" && file instanceof Blob) {
          try {
            publicUrl = URL.createObjectURL(file);
          } catch {
            // fallback
          }
        }
        return { data: { path, publicUrl }, error: null };
      },
      getPublicUrl: (path: string) => ({
        data: {
          publicUrl: path.startsWith("http") || path.startsWith("blob:") ? path : `https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop&q=80`,
        },
      }),
      remove: async (_paths: string[]) => ({ data: null, error: null }),
    }),
  },
  functions: {
    invoke: async (functionName: string, options?: any) => {
      try {
        const res = await fetch(`/api/functions/${functionName}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(options?.body || {}),
        });
        if (res.ok) {
          const data = await res.json();
          return { data, error: null };
        }
      } catch {
        // Fall back to server function response
      }

      return {
        data: {
          matches: [],
          rating: 8.8,
          feedback: "Great stylistic flow with strong streetwear presence!",
          recommendations: ["Pair with retro sneakers", "Add minimal silver accessories"],
          text: "Looking fresh!",
        },
        error: null,
      };
    },
  },
};
