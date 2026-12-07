// Local development launcher.
//
// `npm run dev` in this folder normally expects a MongoDB to already be running
// on the URI in backend/.env. On a fresh Windows checkout there is often no
// MongoDB and no Docker, so this launcher starts the in-memory MongoDB binary
// that ships with the backend's devDependencies and keeps its data in
// `.data/mongo` between restarts.
//
// It stays out of the way when you point MONGODB_URI at Atlas, or when something
// (Docker, a native mongod) is already listening on 127.0.0.1:27017.

import {spawn} from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import {fileURLToPath} from "node:url";

import dotenv from "dotenv";
import {MongoMemoryServer} from "mongodb-memory-server";

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

dotenv.config({path: path.join(backendRoot, ".env"), override: false});

const MONGO_PORT = 27017;
const uri = process.env.MONGODB_URI || "";
// Only the default local URI from backend/.env.example gets a fallback server.
// Anything else (Atlas, Firestore compat, a different port) is left untouched.
const isDefaultLocalUri =
  /^mongodb:\/\/(?:127\.0\.0\.1|localhost|\[::1\]):27017(?:\/|$)/i.test(uri);

const isPortOpen = (port) =>
  new Promise((resolve) => {
    const socket = net.connect({host: "127.0.0.1", port});
    socket.setTimeout(750);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => resolve(false));
  });

let memoryMongo = null;

if (isDefaultLocalUri && !(await isPortOpen(MONGO_PORT))) {
  const dbPath = path.join(backendRoot, ".data", "mongo");
  fs.mkdirSync(dbPath, {recursive: true});
  console.log(
    `[dev] No MongoDB on 127.0.0.1:${MONGO_PORT}; starting a local one. Data is kept in ${path.relative(backendRoot, dbPath)}.`,
  );
  memoryMongo = await MongoMemoryServer.create({
    instance: {port: MONGO_PORT, dbPath, storageEngine: "wiredTiger"},
  });
  console.log(`[dev] MongoDB ready at ${memoryMongo.getUri()}`);
}

const child = spawn(process.execPath, ["--watch", "src/server.js"], {
  cwd: backendRoot,
  stdio: "inherit",
  env: process.env,
});

let stopping = false;
const stop = async (code) => {
  if (stopping) return;
  stopping = true;
  child.kill();
  if (memoryMongo) await memoryMongo.stop().catch(() => {});
  process.exit(code);
};

child.on("exit", (code, signal) => {
  // A signal already means the API was asked to stop; don't mask it as success.
  void stop(signal ? 1 : (code ?? 0));
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    child.kill(signal);
  });
}
