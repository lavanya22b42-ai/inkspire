import path from "path";
import { fileURLToPath } from "url";
import { existsSync } from "fs";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error("Set MONGO_URI and JWT_SECRET in .env");

const { Schema, model } = mongoose;
const userRef = { type: Schema.Types.ObjectId, ref: "User", required: true };
const User = model("User", new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
}));
const Post = model("Post", new Schema({
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true },
  category: { type: String, default: "General" },
  image: String,
  author: userRef,
}, { timestamps: true }));
const Comment = model("Comment", new Schema({
  text: { type: String, required: true, trim: true },
  post: { type: Schema.Types.ObjectId, ref: "Post", required: true },
  author: userRef,
}, { timestamps: true }));

const app = express();
app.use(cors(), express.json());

const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);
const fail = (res, code, message) => res.status(code).json({ message });
const auth = (req, res, next) => {
  try {
    req.userId = jwt.verify(req.headers.authorization?.split(" ")[1], JWT_SECRET).id;
    next();
  } catch { fail(res, 401, "Please log in again"); }
};
const session = (u) => ({
  token: jwt.sign({ id: u._id }, JWT_SECRET, { expiresIn: "7d" }),
  user: { id: u._id, name: u.name },
});

app.post("/api/auth/register", wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || String(password || "").length < 6)
    return fail(res, 400, "Name, email and a 6+ character password are required");
  if (await User.findOne({ email: String(email).toLowerCase() })) return fail(res, 409, "Email already registered");
  const user = await User.create({ name, email, password: await bcrypt.hash(String(password), 10) });
  res.status(201).json(session(user));
}));
app.post("/api/auth/login", wrap(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (!user || !(await bcrypt.compare(String(req.body.password), user.password)))
    return fail(res, 401, "Wrong email or password");
  res.json(session(user));
}));

const fields = ({ title, content, category, image }) => ({ title, content, category, image });

app.get("/api/posts", wrap(async (req, res) => {
  res.json(await Post.find().populate("author", "name").sort("-createdAt"));
}));
app.get("/api/posts/:id", wrap(async (req, res) => {
  const post = await Post.findById(req.params.id).populate("author", "name");
  if (!post) return fail(res, 404, "Post not found");
  const comments = await Comment.find({ post: post._id }).populate("author", "name").sort("createdAt");
  res.json({ post, comments });
}));
app.post("/api/posts", auth, wrap(async (req, res) => {
  res.status(201).json(await Post.create({ ...fields(req.body), author: req.userId }));
}));
app.put("/api/posts/:id", auth, wrap(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, author: req.userId });
  if (!post) return fail(res, 403, "You can edit only your own post");
  post.set(fields(req.body));
  res.json(await post.save());
}));
app.delete("/api/posts/:id", auth, wrap(async (req, res) => {
  const post = await Post.findOneAndDelete({ _id: req.params.id, author: req.userId });
  if (!post) return fail(res, 403, "You can delete only your own post");
  await Comment.deleteMany({ post: post._id });
  res.json({ ok: true });
}));
app.post("/api/posts/:id/comments", auth, wrap(async (req, res) => {
  if (!(await Post.exists({ _id: req.params.id }))) return fail(res, 404, "Post not found");
  const c = await Comment.create({ text: req.body.text, post: req.params.id, author: req.userId });
  res.status(201).json(await c.populate("author", "name"));
}));
app.delete("/api/comments/:id", auth, wrap(async (req, res) => {
  const c = await Comment.findOneAndDelete({ _id: req.params.id, author: req.userId });
  if (!c) return fail(res, 403, "You can delete only your own comment");
  res.json({ ok: true });
}));

app.use((err, req, res, next) => {
  const bad = ["ValidationError", "CastError"].includes(err.name);
  if (!bad) console.error(err);
  fail(res, bad ? 400 : 500, bad ? "Invalid input" : "Server error");
});

await mongoose.connect(MONGO_URI);
const clientDist = path.join(path.dirname(fileURLToPath(import.meta.url)), "../client/dist");
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(clientDist, "index.html")));
}
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
