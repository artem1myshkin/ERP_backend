import { Client } from 'minio';

const minioClient = new Client({
  endPoint: process.env.MINIO_ENDPOINT ?? 'localhost',
  port: Number(process.env.MINIO_PORT ?? 9000),
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY ?? '',
  secretKey: process.env.MINIO_SECRET_KEY ?? '',
});

const BUCKET = process.env.MINIO_BUCKET ?? 'sto-images';

export async function ensureBucket(): Promise<void> {
  const exists = await minioClient.bucketExists(BUCKET);
  if (!exists) {
    await minioClient.makeBucket(BUCKET);
  }
}

export function imageKey(sto_id: number, id: number): string {
  return `sto_${sto_id}/${id}`;
}

export async function uploadImage(key: string, buffer: Buffer, mime: string): Promise<void> {
  await ensureBucket();
  await minioClient.putObject(BUCKET, key, buffer, buffer.length, { 'Content-Type': mime });
}

export async function getImageBuffer(key: string): Promise<Buffer> {
  const stream = await minioClient.getObject(BUCKET, key);
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array));
  }
  // Buffer.concat type mismatch in @types/node 20 — runtime is correct
  return Buffer.concat(chunks as unknown as Uint8Array[]);
}

export async function deleteImage(key: string): Promise<void> {
  await minioClient.removeObject(BUCKET, key);
}
