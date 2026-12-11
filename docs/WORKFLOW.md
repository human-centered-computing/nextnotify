# NextNotify · Source event to acknowledged notice

[English](WORKFLOW.md) · [Türkçe](WORKFLOW.tr.md) · [Module page](../README.md)

**Documented MVP · deployment not implied.** This documentation change is not evidence of a new runtime test or deployment.

![Workflow and stop condition](../assets/workflow.en.svg)

## Algorithm

1. **Accept the authorized source event.** `POST /api/nextnotify/events` accepts a versioned event from an allowed source. Institution scope comes from the authenticated source, not a request field.
2. **Deliver only to eligible recipients.** Use source-owned recipient selection, receiver preferences and replay deduplication; protect the underlying source data.
3. **Show the person's own inbox.** `/nextnotify` and the shell unread badge use the same authorized inbox/count. An unavailable count is not zero. Email and SMS are not part of this MVP.
4. **Load the target before marking read.** Require successful source authorization/loading and a matching source-issued receipt for `/notifications/{id}/read`. Click, denial and navigation failure do not confirm a read.
5. **Keep read, dismissal and outcomes separate.** Dismiss only on request; preserve history without recording a read. Neither state changes the source operation or proves a person's outcome.

## Stop condition

**Source cannot confirm access.** Keep the notice unread.

## Proposed acceptance checks

- A replayed synthetic event creates one delivery per eligible recipient.
- A failed source load leaves the notice unread.
- Dismissal keeps history without marking the notice read.

## Sources and scope

- Reviewed `main` commit: `9c44ef662d11f8e601d0233add340ca4d7ae3d8b`.
- [MVP implementation](IMPLEMENTATION.md)
- [NextNotify roadmap](https://github.com/human-centered-computing/nextroadmap/blob/main/NextNotify/IMPLEMENTATION-ROADMAP.md)
