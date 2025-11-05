import { Suspense } from "hono/jsx";
import { delayed } from "../delayed.js";
import { Tasks } from "./Tasks.js";

export async function Projects() {
  const projects = await delayed(
    ["Moon Launch", "Out of Order Streaming with Cache"],
    2000
  );

  return (
    <ul>
      {projects.map((project) => (
        <li>
          <p>
            <strong>{project}</strong>
          </p>
          <Suspense
            fallback={
              <ul>
                <li>Loading tasks</li>
              </ul>
            }
          >
            <Tasks project={project} />
          </Suspense>
        </li>
      ))}
    </ul>
  );
}
