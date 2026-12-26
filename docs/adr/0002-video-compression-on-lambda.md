# 0002. Video compression on AWS Lambda

- Status: Accepted
- Date: 2026-12-24

## Context

Videos of up to 2 minutes are compressed to 720p before viewing. Lambda accepts at most 6 MB in a synchronous request, and phone videos are nearly always larger.

## Decision

Compress on AWS Lambda with Mediabunny (`@mediabunny/server`), and pass the video through R2:

1. `apps/web` issues an upload-only URL for R2.
2. The browser uploads the original directly to R2.
3. `apps/web` sends the Lambda only the location of the video and does not wait. The author sees "processing".
4. The Lambda reads the original from R2, compresses it to 720p, and saves the result to R2.
5. The Lambda tells `apps/web` it is done, and the video becomes viewable.
6. The original is deleted after compression and transcription have both finished, because transcription uses its audio.

Changed on 2026-12-26: videos are up to 1 minute, and are not transcribed in the MVP. The original is deleted once compression has finished. The compressed video keeps its sound, so it can still be transcribed later.

## Alternatives considered

| Option                          | Why not chosen              |
| ------------------------------- | --------------------------- |
| Sending the video to the Lambda | Over the 6 MB request limit |

## Consequences

- Large videos never pass through the app's server, and a failed compression can be retried from the original.
- The Lambda needs its own deployment and access to R2.
- A trial with real videos must confirm that Mediabunny works on Lambda, how long one video takes, and that usage fits the free tier. If it fails, reconsider this decision.
