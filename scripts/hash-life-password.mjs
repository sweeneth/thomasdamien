#!/usr/bin/env node
import { randomBytes, scrypt as scryptCb } from "node:crypto";
import { stdin, stdout } from "node:process";
import { promisify } from "node:util";
import { createInterface } from "node:readline";

const scrypt = promisify(scryptCb);

function askHidden(prompt) {
  return new Promise((resolve, reject) => {
    if (!stdin.isTTY) {
      const rl = createInterface({ input: stdin, output: stdout });
      rl.question(prompt, (answer) => {
        rl.close();
        resolve(answer);
      });
      return;
    }

    stdout.write(prompt);
    const chars = [];
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    const onData = (chunk) => {
      const text = String(chunk);
      if (text === "\n" || text === "\r" || text === "\u0004") {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.off("data", onData);
        stdout.write("\n");
        resolve(chars.join(""));
        return;
      }
      if (text === "\u0003") {
        stdin.setRawMode(false);
        reject(new Error("Cancelled"));
        return;
      }
      if (text === "\u007f") {
        chars.pop();
        return;
      }
      chars.push(text);
    };

    stdin.on("data", onData);
  });
}

const password = String(await askHidden("Life Architecture password: "));
if (!password) {
  console.error("A password is required.");
  process.exit(1);
}

const salt = randomBytes(16);
const derived = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 });
const hash = [
  "scrypt",
  "16384",
  "8",
  "1",
  salt.toString("base64url"),
  derived.toString("base64url"),
].join(":");

stdout.write(`${hash}\n`);
