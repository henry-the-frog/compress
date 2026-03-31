// compress.js — Compression algorithms

// Run-Length Encoding
export function rleEncode(data) {
  if (!data.length) return [];
  const result = [];
  let count = 1;
  for (let i = 1; i <= data.length; i++) {
    if (i < data.length && data[i] === data[i - 1]) { count++; }
    else { result.push([count, data[i - 1]]); count = 1; }
  }
  return result;
}

export function rleDecode(encoded) {
  const result = [];
  for (const [count, value] of encoded) {
    for (let i = 0; i < count; i++) result.push(value);
  }
  return result;
}

// RLE for strings
export function rleEncodeString(str) {
  if (!str) return '';
  let result = '';
  let count = 1;
  for (let i = 1; i <= str.length; i++) {
    if (i < str.length && str[i] === str[i - 1]) { count++; }
    else { result += (count > 1 ? count : '') + str[i - 1]; count = 1; }
  }
  return result;
}

export function rleDecodeString(encoded) {
  let result = '';
  let num = '';
  for (const ch of encoded) {
    if (ch >= '0' && ch <= '9') { num += ch; }
    else { result += ch.repeat(num ? parseInt(num) : 1); num = ''; }
  }
  return result;
}

// LZ77 compression
export function lz77Encode(input, windowSize = 256, lookAheadSize = 16) {
  const tokens = [];
  let i = 0;
  while (i < input.length) {
    let bestOffset = 0, bestLength = 0;
    const searchStart = Math.max(0, i - windowSize);
    
    for (let j = searchStart; j < i; j++) {
      let len = 0;
      while (len < lookAheadSize && i + len < input.length && input[j + len] === input[i + len]) len++;
      if (len > bestLength) { bestOffset = i - j; bestLength = len; }
    }

    if (bestLength > 2) {
      tokens.push([bestOffset, bestLength, input[i + bestLength] || '']);
      i += bestLength + 1;
    } else {
      tokens.push([0, 0, input[i]]);
      i++;
    }
  }
  return tokens;
}

export function lz77Decode(tokens) {
  let output = '';
  for (const [offset, length, next] of tokens) {
    if (length > 0) {
      const start = output.length - offset;
      for (let i = 0; i < length; i++) output += output[start + i];
    }
    if (next) output += next;
  }
  return output;
}

// Dictionary coding
export function dictEncode(input) {
  const dict = new Map();
  const encoded = [];
  let nextCode = 0;

  for (const item of input) {
    if (!dict.has(item)) dict.set(item, nextCode++);
    encoded.push(dict.get(item));
  }

  return { codes: encoded, dictionary: Object.fromEntries(dict) };
}

export function dictDecode(codes, dictionary) {
  const reverse = Object.fromEntries(Object.entries(dictionary).map(([k, v]) => [v, k]));
  return codes.map(c => reverse[c]);
}

// Compression ratio helper
export function ratio(original, compressed) {
  const origSize = typeof original === 'string' ? original.length : original.length;
  const compSize = JSON.stringify(compressed).length;
  return { original: origSize, compressed: compSize, ratio: compSize / origSize };
}
