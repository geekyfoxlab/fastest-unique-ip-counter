# Fastest Unique IP Counter

[![make.fun · u-bryanphan-fastest-unique-ip-counter-dbee9529](https://make.fun/badge/u-bryanphan-fastest-unique-ip-counter-dbee9529.svg)](https://make.fun/bounty/u-bryanphan-fastest-unique-ip-counter-dbee9529?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-unique-ip-counter-dbee9529)
[![rank](https://make.fun/badge/u-bryanphan-fastest-unique-ip-counter-dbee9529/geekyfoxlab/fastest-unique-ip-counter/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-unique-ip-counter-dbee9529/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-unique-ip-counter-dbee9529)
[![reward](https://make.fun/badge/u-bryanphan-fastest-unique-ip-counter-dbee9529/geekyfoxlab/fastest-unique-ip-counter-dbee9529/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-unique-ip-counter-dbee9529?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-unique-ip-counter-dbee9529)

High-speed Node 22 IPv4 deduplication counter for [make.fun's Fastest Unique IP Counter](https://make.fun/bounty/u-bryanphan-fastest-unique-ip-counter-dbee9529) bounty.

## Overview

- **Entrypoint**: `main.ts` (Node 22 CommonJS, zero dependencies)
- **Algorithm**: Unrolled 4-octet byte parser + pre-sized open-addressing `Uint32Array` hash table (`STRATEGY.md`).
- **License**: MIT (`LICENSE`)
