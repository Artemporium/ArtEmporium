import "server-only";
import { createHmac, randomUUID } from "node:crypto";
import { env } from "./env";

/**
 * One-time credentials that let the admin's browser upload a file straight
 * to ImageKit (so large photos never pass through our server).
 * See https://imagekit.io/docs/api-reference/upload-file/upload-file#how-to-implement-client-side-file-upload
 */
export function imagekitUploadAuth() {
  const token = randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 30 * 60; // 30 minutes, must be under 1 hour
  const signature = createHmac("sha1", env.imagekitPrivateKey).update(token + expire).digest("hex");
  return { token, expire, signature, publicKey: env.imagekitPublicKey };
}
