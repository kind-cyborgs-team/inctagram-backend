# Files Microservice

The `files` microservice is responsible for managing file metadata and coordinating with S3-compatible storage (like MinIO or AWS S3) for actual file persistence.

## Responsibilities

- **Metadata Management**: Stores file details in the database via `DatabaseService`.
- **File Upload Processing**: Receives `FILE_UPLOADED` notifications from the `api-gateway` to persist file metadata.

## Data Model

The service manages the `File` entity, which includes:

- `id`: Unique identifier (UUID).
- `s3Key`: The unique identifier/path of the file in the S3 bucket.
- `mimetype`: The MIME type of the file.
- `originalName`: The original filename provided by the user.
- `size`: The size of the file in bytes.
- `bucket`: The S3 bucket name.
- `url`: The full URL of the file.
- `ownerUserId`: The ID of the user who owns the file (optional).
- `createdAt`: Timestamp when the record was created.
- `updatedAt`: Timestamp when the record was last updated.

## Integration

### Storage

The system uses S3-compatible storage. For local development, **MinIO** is used. 

**To start MinIO locally:**

1. Ensure Docker is running.
2. Run the following command from the project root to build and start MinIO, and verify the bucket creation:
   ```bash
   docker compose build --no-cache && docker compose up -d && docker compose logs -f minio minio-init
   ```
   
   **Expected logs for successful setup:**
   ```text
   Added `local` successfully.
   Bucket created successfully `local/inctagram-files`.
   MinIO bucket inctagram-files is ready
   ```

3. **Access Details:**
   - **MinIO Console (Browser):** [http://localhost:9001](http://localhost:9001)
     - **Login:** `minioadmin`
     - **Password:** `minioadmin`
   - **S3 API:** [http://localhost:9000](http://localhost:9000)

### Communication

The service communicates with the `api-gateway` using NestJS microservices patterns (TCP). When a file is uploaded to S3 via the gateway, it sends a `FILE_UPLOADED` pattern to this service to persist the metadata.

## Configuration

The following environment variables are used:

| Variable | Description | Default |
|----------|-------------|---------|
| `FILES_PORT` | Port the microservice listens on | `3003` |
| `FILES_HOST` | Host where the microservice is running | `localhost` |
