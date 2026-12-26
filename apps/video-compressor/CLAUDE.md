# apps/video-compressor

An AWS Lambda function that compresses one video of up to 1 minute to 720p, keeping its sound, with Mediabunny (`@mediabunny/server`) ([ADR 0002](../../docs/adr/0002-video-compression-on-lambda.md)). No code yet. Do the trial in docs/architecture.md before building on it.

## Rules

- Input is the location of the original in R2, such as `{ "key": "original/abc.mp4" }`, never the video itself.
- It only reads the original, writes the compressed file to R2, and reports success or failure to `apps/web`. It has no database access and no knowledge of stores, versions, or permissions.
- It never deletes the original. `apps/web` does, after compression has finished.
- Lambda can run the same job more than once. Write to an output key derived from the input key, so a repeat gives the same result.
- Remove temporary files in `/tmp` at the end of each run, because the next run may share it.
- `@mediabunny/server` contains native code, so install it for the Lambda's operating system and CPU, not the Mac's.
