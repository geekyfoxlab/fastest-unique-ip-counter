// Fastest Unique IP Counter (v2: Unrolled 4-Octet Parser + Pre-Sized Open-Addressing Uint32 Hash Set)
//
// 算法核心：
// 1. 直接 openSync/readSync 将输入读入单个未池化 Buffer。
// 2. 利用 IPv4 点分十进制每段 1~3 位数字的结构直接展开四段解析，省去逐字节分支循环。
// 3. 采用 2 的幂次容量 Uint32Array 开放寻址哈希集合在线去重（0 作为空槽哨兵，0.0.0.0 由独立标志位 seenZero 单独计数，
//    255.255.255.255 = 0xFFFFFFFF 正常入表），将 O(N log N) 排序降为单遍 O(N) L3 缓存命中去重。
const fs = require('node:fs');

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const entries = fs.readdirSync(inDir);
let inName = '';
for (let i = 0; i < entries.length; i++) {
  const name = entries[i];
  if (name.length > 3 && name.endsWith('.in')) {
    inName = name;
    break;
  }
}

const fd = fs.openSync(inDir + '/' + inName, 'r');
const size = fs.fstatSync(fd).size;

let distinct = 0;

if (size > 0) {
  const buf = Buffer.allocUnsafeSlow(size);
  let off = 0;
  while (off < size) {
    const r = fs.readSync(fd, buf, off, size - off, off);
    if (r <= 0) break;
    off += r;
  }
  fs.closeSync(fd);

  // 最短非空 IP 行 "0.0.0.0\n" 为 8 字节，按最大可能行数 * 2 预分配一次哈希表，全程零扩容
  const maxPossible = ((size / 7) | 0) + 2;
  let cap = 256;
  while (cap < maxPossible * 2) cap <<= 1;
  const mask = cap - 1;
  const table = new Uint32Array(cap);
  let seenZero = 0;

  let i = 0;
  while (i < size) {
    let b = buf[i++];
    if (b === 10) continue;

    // 第 1 段
    let o = b - 48;
    b = buf[i++];
    if (b !== 46) {
      o = o * 10 + (b - 48);
      b = buf[i++];
      if (b !== 46) {
        o = o * 10 + (b - 48);
        i += 1; // 跳过 '.'
      }
    }
    let ip = o << 24;

    // 第 2 段
    o = buf[i++] - 48;
    b = buf[i++];
    if (b !== 46) {
      o = o * 10 + (b - 48);
      b = buf[i++];
      if (b !== 46) {
        o = o * 10 + (b - 48);
        i += 1;
      }
    }
    ip |= o << 16;

    // 第 3 段
    o = buf[i++] - 48;
    b = buf[i++];
    if (b !== 46) {
      o = o * 10 + (b - 48);
      b = buf[i++];
      if (b !== 46) {
        o = o * 10 + (b - 48);
        i += 1;
      }
    }
    ip |= o << 8;

    // 第 4 段（以 LF 或文件末尾结束）
    o = buf[i++] - 48;
    if (i < size) {
      b = buf[i++];
      if (b !== 10) {
        o = o * 10 + (b - 48);
        if (i < size) {
          b = buf[i++];
          if (b !== 10) {
            o = o * 10 + (b - 48);
            if (i < size) i += 1; // 消费该行末尾的 LF
          }
        }
      }
    }

    const key = (ip | o) >>> 0;
    if (key === 0) {
      if (seenZero === 0) {
        seenZero = 1;
        distinct += 1;
      }
    } else {
      let h = key ^ (key >>> 16);
      h = Math.imul(h, 0x85ebca6b);
      h ^= h >>> 13;
      let slot = h & mask;
      while (true) {
        const cur = table[slot];
        if (cur === key) break;
        if (cur === 0) {
          table[slot] = key;
          distinct += 1;
          break;
        }
        slot = (slot + 1) & mask;
      }
    }
  }
} else {
  fs.closeSync(fd);
}

fs.writeFileSync(outDir + '/' + inName.slice(0, -3) + '.out', distinct + '\n');

