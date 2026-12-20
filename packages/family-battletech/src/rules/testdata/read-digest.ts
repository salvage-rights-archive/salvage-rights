// Reads a Dig Digest from the submodule, for the tests of the rules, which may not import the shared package. No such file? git submodule update --init
import { readFile } from "node:fs/promises";

export async function readDigest<T>(id: string): Promise<T> {
  return (JSON.parse(await readFile(`digests/${id}.json`, "utf8")) as { data: T }).data;
}
