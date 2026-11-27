import mongoose from "mongoose";

const createCrudController = (Model, fields, { privateContact = false } = {}) => {
  const getData = (body) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw Object.assign(new Error("A JSON object is required"), { status: 400 });
    }
    const data = {};
    for (const field of fields) {
      if (body[field] === undefined) continue;
      const value = body[field];
      if (["completion", "ownerAccount"].includes(field) && (value === null || value === "")) { data[field] = null; continue; }
      if (typeof value !== "string") throw Object.assign(new Error(`${field} must be text`), { status: 400 });
      data[field] = value.trim();
    }
    if (!Object.keys(data).length) throw Object.assign(new Error("No valid fields supplied"), { status: 400 });
    return data;
  };
  const handleError = (res, err) => {
    if (err.status === 400 || ["ValidationError", "CastError"].includes(err.name)) return res.status(400).json({ error: err.message });
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  };
  // Only administrators may read other people's contact data.
  const filter = (req) => privateContact && req.account?.role !== "admin" ? { ownerAccount: req.account._id } : {};
  const create = async (req, res) => {
    try { res.status(201).json(await Model.create(getData(req.body))); }
    catch (err) { handleError(res, err); }
  };
  const list = async (req, res) => {
    try { res.json(await Model.find(filter(req)).sort({ _id: 1 })); }
    catch (err) { handleError(res, err); }
  };
  const publicList = async (req, res) => {
    try { res.json(await Model.find().select("title completion description projectRole outcome image tags school displayYear").sort({ _id: 1 })); }
    catch (err) { handleError(res, err); }
  };
  const read = async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "Invalid ID" });
      const item = await Model.findOne({ _id: req.params.id, ...filter(req) });
      if (!item) return res.status(404).json({ error: "Not found" });
      res.json(item);
    } catch (err) { handleError(res, err); }
  };
  const update = async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "Invalid ID" });
      const item = await Model.findByIdAndUpdate(req.params.id, { $set: getData(req.body) }, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      res.json(item);
    } catch (err) { handleError(res, err); }
  };
  const remove = async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "Invalid ID" });
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) return res.status(404).json({ error: "Not found" });
      res.json({ message: "Deleted successfully" });
    } catch (err) { handleError(res, err); }
  };
  const removeAll = async (req, res) => {
    try { const result = await Model.deleteMany({}); res.json({ message: "All records deleted successfully", deletedCount: result.deletedCount }); }
    catch (err) { handleError(res, err); }
  };
  return { create, list, publicList, read, update, remove, removeAll };
};
export default createCrudController;
