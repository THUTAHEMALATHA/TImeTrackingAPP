import { Hono } from "hono";
import { cors } from "hono/cors";
import { getCookie, setCookie } from "hono/cookie";
import {
  getOAuthRedirectUrl,
  exchangeCodeForSessionToken,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import { CreateActivitySchema, UpdateActivitySchema } from "@/shared/types";

const app = new Hono<{ Bindings: Env }>();

// Enable CORS
app.use("/*", cors());

// Auth endpoints
app.get("/api/oauth/google/redirect_url", async (c) => {
  const redirectUrl = await getOAuthRedirectUrl("google", {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

app.get("/api/users/me", authMiddleware, async (c) => {
  return c.json(c.get("user"));
});

app.get("/api/logout", async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === "string") {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// Activity endpoints
app.get("/api/activities", authMiddleware, async (c) => {
  const user = c.get("user")!;
  const date = c.req.query("date");

  if (!date) {
    return c.json({ error: "Date query parameter is required" }, 400);
  }

  const { results } = await c.env.DB.prepare(
    "SELECT * FROM activities WHERE user_id = ? AND activity_date = ? ORDER BY created_at ASC"
  )
    .bind(user.id, date)
    .all();

  return c.json(results);
});

app.post("/api/activities", authMiddleware, async (c) => {
  const user = c.get("user")!;
  const body = await c.req.json();

  const parsed = CreateActivitySchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid input", details: parsed.error }, 400);
  }

  const { activity_date, title, category, duration_minutes } = parsed.data;

  // Check total minutes for the date
  const { total_minutes } = await c.env.DB.prepare(
    "SELECT COALESCE(SUM(duration_minutes), 0) as total_minutes FROM activities WHERE user_id = ? AND activity_date = ?"
  )
    .bind(user.id, activity_date)
    .first() as { total_minutes: number };

  if (total_minutes + duration_minutes > 1440) {
    return c.json({ 
      error: "Total minutes for this date would exceed 1440 minutes (24 hours)",
      current_total: total_minutes,
      attempted_add: duration_minutes,
      remaining: 1440 - total_minutes
    }, 400);
  }

  const now = new Date().toISOString();
  const result = await c.env.DB.prepare(
    "INSERT INTO activities (user_id, activity_date, title, category, duration_minutes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  )
    .bind(user.id, activity_date, title, category, duration_minutes, now, now)
    .run();

  const activity = await c.env.DB.prepare(
    "SELECT * FROM activities WHERE id = ?"
  )
    .bind(result.meta.last_row_id)
    .first();

  return c.json(activity, 201);
});

app.put("/api/activities/:id", authMiddleware, async (c) => {
  const user = c.get("user")!;
  const id = c.req.param("id");
  const body = await c.req.json();

  const parsed = UpdateActivitySchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid input", details: parsed.error }, 400);
  }

  // Check if activity exists and belongs to user
  const activity = await c.env.DB.prepare(
    "SELECT * FROM activities WHERE id = ? AND user_id = ?"
  )
    .bind(id, user.id)
    .first() as { id: number; activity_date: string; duration_minutes: number } | null;

  if (!activity) {
    return c.json({ error: "Activity not found" }, 404);
  }

  const updates = parsed.data;
  
  // If updating duration, check total minutes
  if (updates.duration_minutes !== undefined) {
    const { total_minutes } = await c.env.DB.prepare(
      "SELECT COALESCE(SUM(duration_minutes), 0) as total_minutes FROM activities WHERE user_id = ? AND activity_date = ? AND id != ?"
    )
      .bind(user.id, activity.activity_date, id)
      .first() as { total_minutes: number };

    if (total_minutes + updates.duration_minutes > 1440) {
      return c.json({ 
        error: "Total minutes for this date would exceed 1440 minutes (24 hours)",
        current_total: total_minutes,
        attempted_add: updates.duration_minutes,
        remaining: 1440 - total_minutes
      }, 400);
    }
  }

  const fields = [];
  const values = [];

  if (updates.title !== undefined) {
    fields.push("title = ?");
    values.push(updates.title);
  }
  if (updates.category !== undefined) {
    fields.push("category = ?");
    values.push(updates.category);
  }
  if (updates.duration_minutes !== undefined) {
    fields.push("duration_minutes = ?");
    values.push(updates.duration_minutes);
  }

  fields.push("updated_at = ?");
  values.push(new Date().toISOString());

  values.push(id);
  values.push(user.id);

  await c.env.DB.prepare(
    `UPDATE activities SET ${fields.join(", ")} WHERE id = ? AND user_id = ?`
  )
    .bind(...values)
    .run();

  const updated = await c.env.DB.prepare(
    "SELECT * FROM activities WHERE id = ?"
  )
    .bind(id)
    .first();

  return c.json(updated);
});

app.delete("/api/activities/:id", authMiddleware, async (c) => {
  const user = c.get("user")!;
  const id = c.req.param("id");

  const activity = await c.env.DB.prepare(
    "SELECT * FROM activities WHERE id = ? AND user_id = ?"
  )
    .bind(id, user.id)
    .first();

  if (!activity) {
    return c.json({ error: "Activity not found" }, 404);
  }

  await c.env.DB.prepare(
    "DELETE FROM activities WHERE id = ? AND user_id = ?"
  )
    .bind(id, user.id)
    .run();

  return c.json({ success: true });
});

export default app;
