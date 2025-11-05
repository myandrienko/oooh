import { delayed } from "../delayed.js";

export async function Tasks(props: { project: string }) {
  const tasks = await (props.project === "Moon Launch"
    ? delayed(["Build rocket", "Fuel it up", "3-2-1... Liftoff!"], 1000)
    : delayed(["pnpm init", "????", "PROFIT"], 1500));

  return (
    <ul>
      {tasks.map((task) => (
        <li>{task}</li>
      ))}
    </ul>
  );
}
