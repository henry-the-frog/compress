import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { rleEncode, rleDecode, rleEncodeString, rleDecodeString, lz77Encode, lz77Decode, dictEncode, dictDecode } from '../src/index.js';

describe('RLE (array)', () => {
  it('should encode runs', () => {
    assert.deepEqual(rleEncode([1, 1, 1, 2, 2, 3]), [[3, 1], [2, 2], [1, 3]]);
  });
  it('should roundtrip', () => {
    const data = [1, 1, 2, 3, 3, 3];
    assert.deepEqual(rleDecode(rleEncode(data)), data);
  });
  it('should handle single elements', () => {
    assert.deepEqual(rleEncode([5]), [[1, 5]]);
  });
  it('should handle empty', () => assert.deepEqual(rleEncode([]), []));
});

describe('RLE (string)', () => {
  it('should encode string', () => {
    assert.equal(rleEncodeString('aaabbc'), '3a2bc');
  });
  it('should roundtrip string', () => {
    const str = 'aaabbbccdddd';
    assert.equal(rleDecodeString(rleEncodeString(str)), str);
  });
});

describe('LZ77', () => {
  it('should compress repeated patterns', () => {
    const tokens = lz77Encode('abcabcabc');
    assert.ok(tokens.length < 'abcabcabc'.length);
  });
  it('should roundtrip', () => {
    const input = 'the cat sat on the mat the cat';
    assert.equal(lz77Decode(lz77Encode(input)), input);
  });
  it('should handle unique data', () => {
    const input = 'abcdef';
    assert.equal(lz77Decode(lz77Encode(input)), input);
  });
});

describe('Dictionary coding', () => {
  it('should encode to integers', () => {
    const { codes, dictionary } = dictEncode(['apple', 'banana', 'apple', 'cherry', 'banana']);
    assert.equal(codes.length, 5);
    assert.equal(codes[0], codes[2]); // Both 'apple'
    assert.ok(Object.keys(dictionary).length === 3);
  });
  it('should roundtrip', () => {
    const data = ['a', 'b', 'a', 'c', 'b', 'a'];
    const { codes, dictionary } = dictEncode(data);
    assert.deepEqual(dictDecode(codes, dictionary), data);
  });
});
