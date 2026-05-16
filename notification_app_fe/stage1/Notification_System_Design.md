\# Stage 1



\## Priority Inbox — System Design



\### Approach

Each notification is scored using a composite priority score:



score = (type\_weight × 1,000,000) + unix\_timestamp



\### Type Weights

| Type      | Weight | Reason                           |

|-----------|--------|----------------------------------|

| Placement | 3      | Career-critical, highest urgency |

| Result    | 2      | Academic importance              |

| Event     | 1      | Informational, lowest urgency    |



\### Why This Formula?

\- Type always dominates: Multiplying by 1,000,000 ensures a Placement

&#x20; notification always outranks any Result or Event, no matter the timestamp.

\- Recency breaks ties: Within the same type, the most recent notification

&#x20; wins (unix timestamp increases with time).



\### Maintaining Top-10 Efficiently (Streaming / High Volume)

Since new notifications keep coming in, a min-heap of size N is the

efficient solution:

1\. Maintain a min-heap (priority queue) of size 10

2\. For each incoming notification, compute its score

3\. If heap has fewer than 10 items → push directly

4\. Else if new score > heap minimum → pop minimum, push new one

5\. Result: always O(log N) insertion, O(1) to read minimum



This avoids re-sorting the entire list on every new notification.



\### Logging

All operations are logged via the Logging Middleware to the test server.

No console.log is used for logging — only the structured Log function.

