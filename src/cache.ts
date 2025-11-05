import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

export function createWritableCache(key: string) {
  const decoder = new TextDecoder();
  let html = "";

  return new WritableStream({
    write(chunk) {
      const fragment = decoder.decode(chunk);
      const resolutionMatch =
        /^<template data-hono-target="H:(\d+)">(.*)<\/template>/.exec(fragment);

      if (!resolutionMatch) {
        html += fragment;
        return;
      }

      const index = resolutionMatch[1];
      const content = resolutionMatch[2];
      html = html.replace(
        new RegExp(`<template id="H:${index}"></template>.*?<!--/\\$-->`),
        content
      );
    },

    async close() {
      await mkdir(".cache", { recursive: true });
      await writeFile(getCachePath(key), html, {
        encoding: "utf8",
      });
    },
  });
}

export function getCachePath(key: string) {
  return resolve(
    ".cache",
    `${createHash("sha256").update(key).digest("base64url")}.html`
  );
}
