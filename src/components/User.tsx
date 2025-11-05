import { delayed } from "../delayed.js";

export async function User() {
  const userName = await delayed("John Doe", 1000);

  return (
    <>
      <strong>User</strong>: {userName}
    </>
  );
}
