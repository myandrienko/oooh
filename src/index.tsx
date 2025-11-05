import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { renderToReadableStream, Suspense } from "hono/jsx/streaming";
import { createWritableCache, getCachePath } from "./cache.js";
import { access } from "fs/promises";
import { serveStatic } from "@hono/node-server/serve-static";
import { User } from "./components/User.js";
import { Projects } from "./components/Projects.js";

const app = new Hono();

app.get("/", async (c, next) => {
  if (c.req.header("Cache-Control") !== "no-cache") {
    try {
      const path = getCachePath("/");
      await access(path);
      return serveStatic({ path })(c, next);
    } catch {}
  }

  const [bodyReader, cacheReader] = renderToReadableStream(
    <html>
      <head>
        <title>Out of Order Streaming + Cache</title>
        <style>{`
            body {
              font: 16px/20px sans-serif;
            }
          `}</style>
      </head>
      <body>
        <p>
          <Suspense fallback={<>Loading user data...</>}>
            <User />
          </Suspense>
        </p>
        <h3>Your projects</h3>
        <Suspense
          fallback={
            <ul>
              <li>Loading projects...</li>
            </ul>
          }
        >
          <Projects />
        </Suspense>
      </body>
    </html>
  ).tee();

  cacheReader.pipeTo(createWritableCache("/"));

  return c.body(bodyReader, {
    headers: {
      "Content-Type": "text/html; charset=UTF-8",
      "Transfer-Encoding": "chunked",
    },
  });
});

serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  }
);
