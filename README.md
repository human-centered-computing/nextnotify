[English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md) · [العربية](README.ar.md) · [Kurmancî](README.ku.md) · [Español](README.es.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

# NextNotify

[Workflow and algorithm](docs/WORKFLOW.md)

> This private repository is initialized from the Framework specification. Implementation, release and operational readiness require separate review. The original Framework material and history are preserved.
>
> [Source specification](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextNotify/README.md) · [Planning and analysis](https://github.com/human-centered-computing/nextroadmap/tree/main/NextNotify)

> **README language standard:** English is canonical and the fallback. The eight README translations can be selected above. [HCC policy](https://github.com/human-centered-computing/.github/blob/main/POLICIES.md#10-multilingual-and-universal-design)

## Repository and module dependencies

- **Independent product repository:** [NextNotify](https://github.com/human-centered-computing/nextnotify)
- [Framework repository catalog](https://github.com/human-centered-computing/nextlife-framework/blob/main/README.md)

**Related modules and repositories (design references; not proof of runtime integration):**

- [NextIntegration](https://github.com/human-centered-computing/nextintegration) · [Framework specification](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextIntegration/README.md)
- [NextMessage](https://github.com/human-centered-computing/nextmessage) · [Framework specification](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextMessage/README.md)
- [NextID](https://github.com/human-centered-computing/nextid) · [Framework specification](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextID/README.md)

## Purpose

NextNotify is the NextLife application workspace for event-triggered alerts, notices, and delivery preferences.

## Design and acceptance criteria (proposed)

Specify event sources, communication channels, consent, delivery preferences, retries and accessibility. Avoid unnecessary or misleading alerts.

## Architecture

Application-specific configuration, interfaces, and integrations belong here. Shared open-source Core components should remain independently versioned and be referenced through the central [Core catalog](https://github.com/human-centered-computing/nextlife-framework/blob/main/Core/README.md), rather than copied into this module.

## Existing work

The personal NextLife repository contains an [existing NextNotify app workspace](https://github.com/muratdelen/NextLife/tree/main/apps/NextNotify). It is a reference for later assessment and migration; **its source code and configuration have not been copied here**. Review dependencies, licenses, privacy, and secrets before any migration.

**Historical status:** This started as a documentation scaffold. The independent MVP below is now implemented here.


## Implemented MVP

The independent notification API, source-confirmed read lifecycle and integration contract are now implemented. See [implementation and deployment](docs/IMPLEMENTATION.md). Companion NextLife and NextSupport changes are required before deployment. The migration notes above describe the historical scaffold.

## How notifications are handled

```mermaid
flowchart TD
    R["Receive an API request"] --> H{"Health check?"}
    H -->|Yes| OK["Return public health status"]
    H -->|No| A["Validate caller identity and role"]
    A --> P{"Request type"}
    P -->|Event| E["Check producer and source contract"]
    E --> S["Store accepted event for its recipients"]
    P -->|Inbox or count| I["Read only this user's notifications"]
    P -->|Mark as read| T["Verify the source receipt"]
    T --> U["Update read state"]
    P -->|Dismiss or preferences| D["Update this user's own settings or state"]
```

See the [API entry point](service/server.mjs) and the [lifecycle tests](test/lifecycle.test.mjs). The diagram describes the implemented API; it does not claim that every producer is connected in a deployment.
