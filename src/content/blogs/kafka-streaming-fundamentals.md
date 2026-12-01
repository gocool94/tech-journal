---
title: Apache Kafka Explained: Topics, Partitions & Consumer Groups
date: 2026-11-12
tags: Kafka, Streaming, System Design
excerpt: Understand how Kafka scales event streaming cleanly using partitioned logs, offsets, keys, and consumer group rebalancing.
---

Every real-time analytics interview tests whether you truly understand how **Apache Kafka** moves millions of events reliably.

## Core Concepts in 5 Minutes
- **Topic:** A logical feed name (e.g., `orders.created`).
- **Partition:** An ordered, immutable commit log inside a topic. **Throughput scales with partition count.**
- **Message Key (`user_id`):** Guarantees that all events for the same user hash into the **same partition**, preserving strict ordering per user.
- **Offset:** A monotonically increasing integer ID marking a consumer's position inside a partition.

## Consumer Groups Rule of Thumb
Each partition in a topic is consumed by **exactly one** consumer instance inside a given `consumer_group_id`. If your topic has `6 partitions`, running more than `6` consumers in the same group leaves extra instances idle!

> Pair this with [System Design Lessons](/learn/system-design) and the [Data Engineering Roadmap](/roadmap/data-engineering).
