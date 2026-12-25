import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import { publicRoutes } from "./routes/public.js";
import { authRoutes } from "./routes/auth.js";
import { adminRoutes } from "./routes/admin.js";
import { isAdminConfigured } from "./auth.js";
import { isDbConfigured } from "./db.js";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", true); // behind Render/Railway's proxy

// Browsers never need to call this API directly (the frontend calls it from its server),
// but allow the frontend's own address(es) in case you do — e.g. FRONTEND_URL=https://my-site.vercel.app
const allowed = (process.env.FRONTEND_URL ?? "").split(",").map((s) => s.trim()).filter(Boolean);
app.use(cors({ origin: allowed.length ? allowed : false }));

app.use((req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  next();
});
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => res.json({ ok: true, service: "portfolio-backend", docs: "See backend/README.md" }));
app.use(publicRoutes);
app.use(authRoutes);
app.use(adminRoutes);

app.use((_req, res) => res.status(404).json({ error: "Not found" }));
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[backend]", err.message);
  res.status(500).json({ error: "Something went wrong on the server." });
});

// On Vercel the app is exported and run as a serverless function; elsewhere (local, Render) it listens on a port.
if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => {
    console.log(`Portfolio backend on http://localhost:${port}  (admin: ${isAdminConfigured() ? "on" : "off"}, database: ${isDbConfigured() ? "on" : "off"})`);
  });
}

export default app;
