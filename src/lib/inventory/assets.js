import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
const API = "/api/v1/inventory";
export const fetchAssets = createAsyncThunk("inventory/fetch", async (p) => {
  const qs = new URLSearchParams();
  if (p.type) qs.set("type", p.type);
  if (p.q) qs.set("q", p.q);
  if (p.needsReview) qs.set("needs_review", "true");
  return (await fetch(`${API}/assets/?${qs}`)).json();
});
export const resolveAsset = createAsyncThunk("inventory/resolve", async (a) => {
  const { id, ...changes } = a;
  const r = await fetch(`${API}/assets/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  });
  if (!r.ok) throw new Error("Save failed");
  return r.json();
});
// Edit a record from the inventory modal (the record stays in the list)
export const updateAsset = createAsyncThunk("inventory/update", async (a) => {
  const r = await fetch(`${API}/assets/${a.id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(a.changes),
  });
  if (!r.ok) throw new Error("Save failed");
  return r.json();
});
export const deleteAsset = createAsyncThunk("inventory/delete", async (id) => {
  const r = await fetch(`${API}/assets/${id}/`, { method: "DELETE" });
  if (!r.ok) throw new Error("Delete failed");
  return id;
});
const slice = createSlice({
  name: "inventory",
  initialState: { items: [], loading: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchAssets.pending, (s) => {
      s.loading = true;
    });
    b.addCase(fetchAssets.fulfilled, (s, a) => {
      s.loading = false;
      s.items = Array.isArray(a.payload) ? a.payload : [];
    });
    b.addCase(resolveAsset.fulfilled, (s, a) => {
      s.items = s.items.filter((i) => i.id !== a.payload.id);
    });
    b.addCase(updateAsset.fulfilled, (s, a) => {
      s.items = s.items.map((i) => (i.id === a.payload.id ? a.payload : i));
    });
    b.addCase(deleteAsset.fulfilled, (s, a) => {
      s.items = s.items.filter((i) => i.id !== a.payload);
    });
  },
});
export default slice.reducer;
