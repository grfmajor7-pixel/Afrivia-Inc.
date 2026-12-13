import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'

const s3Client = new S3Client({
  region: 'auto',
  endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_ACCOUNT_ID || '',
    secretAccessKey: process.env.CLOUDFLARE_R2_API_TOKEN || ''
  }
})

const BUCKET_NAME = process.env.CLOUDFLARE_R2_BUCKET || ''

export async function uploadFileToS3(
  key: string,
  body: Buffer | Uint8Array,
  contentType: string
) {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: body,
    ContentType: contentType
  })

  await s3Client.send(command)
  return `/api/files/${key}`
}

export async function deleteFileFromS3(key: string) {
  const command = new DeleteObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key
  })

  await s3Client.send(command)
}

export async function getFileFromS3(key: string) {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key
  })

  const response = await s3Client.send(command)
  return response.Body
}

// Aliases for compatibility with existing code
export const getPrivate = getFileFromS3
export const putPrivate = uploadFileToS3
export const deletePrivate = deleteFileFromS3
