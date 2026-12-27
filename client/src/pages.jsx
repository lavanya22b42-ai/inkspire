import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "./api";
import Typed from "./Typed";
import ImagePicker from "./ImagePicker";
import Celebrate from "./Celebrate";

const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
});
const ErrorText = ({ text }) => text ? <p className="error fade">{text}</p> : null;

function useSubmit() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async (fn) => {
    setBusy(true); setError("");
    try { await fn(); } catch (e) { setError(e.message); }
    setBusy(false);
  };
  return { error, busy, run };
}

export function Home() {
  const [posts, setPosts] = useState(null);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { api("/posts").then(setPosts).catch((e) => setError(e.message)); }, []);
  const counts = {};
  posts?.forEach((p) => { const c = (p.category || "General").toLowerCase(); counts[c] = (counts[c] || 0) + 1; });
  const shown = posts?.filter((p) => `${p.title} ${p.category}`.toLowerCase().includes(q.toLowerCase()));

  return <>
    <motion.header {...rise()}>
      <h1>Write what <Typed /> you</h1>
      <p>Share your stories and join the conversation.</p>
      <input placeholder="Search by title or category" value={q} onChange={(e) => setQ(e.target.value)} />
    </motion.header>
    <div className="ribbon" aria-hidden="true"><div>{"✦ Write ✦ Share ✦ Comment ✦ Inspire ".repeat(8)}</div></div>
    <ErrorText text={error} />
    {posts?.length > 0 && <motion.section {...rise()}>
      <h2>Browse by category</h2>
      <div className="chips">
        <button onClick={() => setQ("")}>All ({posts.length})</button>
        {Object.entries(counts).map(([c, n]) => <button key={c} onClick={() => setQ(c)}>{c} ({n})</button>)}
      </div>
      <h2>Featured</h2>
      <Link to={`/posts/${posts[0]._id}`} className="featured">
        <small>{posts[0].category}</small>
        <h3>{posts[0].title}</h3>
        <p>{posts[0].content.slice(0, 160)}</p>
      </Link>
      <h2>All posts</h2>
    </motion.section>}
    {!posts && !error && <p>Loading posts</p>}
    {shown?.length === 0 && <p>No posts found. Log in and write one.</p>}
    <div className="grid">
      {shown?.map((p, i) => (
        <motion.div key={p._id} {...rise((i % 3) * 0.1)}>
          <Link to={`/posts/${p._id}`} className="card">
            {p.image && <div className="img"><img src={p.image} alt="" /></div>}
            <small>{p.category}</small>
            <h3>{p.title}</h3>
            <p>{p.content.slice(0, 90)}</p>
            <span>By {p.author?.name} <b>→</b></span>
          </Link>
        </motion.div>
      ))}
    </div>
  </>;
}

export function Auth({ register, onDone }) {
  const { error, busy, run } = useSubmit();
  const submit = (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    run(async () => onDone(await api(`/auth/${register ? "register" : "login"}`, "POST", body)));
  };
  return (
    <form onSubmit={submit} className="box">
      <h2>{register ? "Create account" : "Log in"}</h2>
      {register && <input name="name" placeholder="Name" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength={6} required />
      <ErrorText text={error} />
      <button disabled={busy}>{busy ? "Please wait" : register ? "Register" : "Log in"}</button>
    </form>
  );
}

export function Write() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { error, busy, run } = useSubmit();
  const [form, setForm] = useState({ title: "", category: "", image: "", content: "" });
  useEffect(() => {
    setForm({ title: "", category: "", image: "", content: "" });
    if (id) run(async () => {
      const { post } = await api(`/posts/${id}`);
      setForm({ title: post.title, category: post.category, image: post.image || "", content: post.content });
    });
  }, [id]);
  const bind = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });
  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      const post = await api(id ? `/posts/${id}` : "/posts", id ? "PUT" : "POST", form);
      navigate(`/posts/${post._id}`, { state: { saved: true } });
    });
  };
  return (
    <form onSubmit={submit} className="box wide">
      <h2>{id ? "Edit post" : "New post"}</h2>
      <input placeholder="Title" required {...bind("title")} />
      <input placeholder="Category" {...bind("category")} />
      <ImagePicker value={form.image} onChange={(v) => setForm({ ...form, image: v })} />
      {form.image && <img key={form.image} src={form.image} alt="Preview" className="fade" />}
      <textarea placeholder="Your story" rows={10} required {...bind("content")} />
      <ErrorText text={error} />
      <button disabled={busy}>{busy ? "Saving" : "Publish"}</button>
    </form>
  );
}

export function PostPage({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { error, busy, run } = useSubmit();
  const [data, setData] = useState(null);
  const [text, setText] = useState("");
  const { state } = useLocation();
  useEffect(() => { run(async () => setData(await api(`/posts/${id}`))); }, [id]);
  if (!data) return error ? <ErrorText text={error} /> : <p>Loading</p>;
  const { post, comments } = data;

  const remove = () => confirm("Delete this post?") &&
    run(async () => { await api(`/posts/${id}`, "DELETE"); navigate("/"); });
  const add = (e) => {
    e.preventDefault();
    run(async () => {
      const c = await api(`/posts/${id}/comments`, "POST", { text });
      setData({ post, comments: [...comments, c] });
      setText("");
    });
  };
  const removeComment = (cid) => run(async () => {
    await api(`/comments/${cid}`, "DELETE");
    setData({ post, comments: comments.filter((c) => c._id !== cid) });
  });

  return (
    <article>
      {state?.saved && <p className="toast" role="status">✓ Post saved</p>}
      {state?.saved && <Celebrate />}
      {post.image && <img src={post.image} alt="" />}
      <small>{post.category}</small>
      <h1>{post.title}</h1>
      <p>By {post.author?.name}</p>
      {user?.id === post.author?._id && <p>
        <Link to={`/edit/${id}`} className="btn">Edit</Link> <button onClick={remove}>Delete</button>
      </p>}
      <p className="body">{post.content}</p>
      <h3>Comments ({comments.length})</h3>
      {comments.map((c) => (
        <motion.div key={c._id} className="comment" {...rise()}>
          <b>{c.author?.name}</b><p>{c.text}</p>
          {user?.id === c.author?._id && <button onClick={() => removeComment(c._id)}>Delete</button>}
        </motion.div>
      ))}
      {user ? <form onSubmit={add}>
        <textarea placeholder="Add a comment" required value={text} onChange={(e) => setText(e.target.value)} />
        <button disabled={busy}>Post comment</button>
      </form> : <p><Link to="/login">Log in</Link> to comment.</p>}
      <ErrorText text={error} />
    </article>
  );
}
