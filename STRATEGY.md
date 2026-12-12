# Strategy — Unrolled 4-Octet Parser & Open-Addressing `Uint32Array` Hash Set

## Approach

1. **Branch-Minimal Unrolled 4-Octet IPv4 Parser**:
   Reads the entire input file into a single unpooled `Buffer` via `fs.openSync` / `fs.readSync`. Empty lines (`0x0A`) are skipped immediately; non-empty lines parse each of the four `1..3` digit decimal octets directly into a 32-bit unsigned integer `((a << 24) | (b << 16) | (c << 8) | d) >>> 0` without string splitting or inner per-byte loops, handling final lines without trailing `LF`.
2. **Zero-Rehash Open-Addressing `Uint32Array` Hash Table**:
   Capacity is sized once as the next power of two above $2 \times \lfloor \text{size} / 7 \rfloor$ (load factor $< 0.5$, fitting inside L3 cache for 8 MB inputs). Slot `0` marks empty buckets while `0.0.0.0` (`key === 0`) is tracked by a dedicated `seenZero` flag (`255.255.255.255` maps to `0xFFFFFFFF !== 0` and hashes normally). Murmur3-style avalanche mixing avoids clustering across consecutive `/16` and `/10` subnet runs, replacing $O(N \log N)$ sorting with single-pass $O(N)$ deduplication.
