import crypto from "crypto";

// Generate a random 32-byte secret
const secret = crypto.randomBytes(32).toString("hex");

console.log("32-byte secret:", secret);
console.log("Length:", secret.length); // should be 64 hex chars (32 bytes)
