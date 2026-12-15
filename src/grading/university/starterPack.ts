export interface StarterFile {
  path: string;
  content: string;
}

const CRC32_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let bit = 0; bit < 8; bit++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

/**
 * Computes standard IEEE 802.3 CRC-32 (unsigned 32-bit integer).
 */
export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    const byte = bytes[i] ?? 0;
    const tableEntry = CRC32_TABLE[(crc ^ byte) & 0xff] ?? 0;
    crc = (tableEntry ^ (crc >>> 8)) >>> 0;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

interface EncodedZipEntry {
  nameBytes: Uint8Array;
  dataBytes: Uint8Array;
  crc: number;
  localHeaderOffset: number;
}

const LOCAL_FILE_HEADER_SIG = 0x04034b50;
const CENTRAL_DIR_HEADER_SIG = 0x02014b50;
const END_OF_CENTRAL_DIR_SIG = 0x06054b50;

const ZIP_VERSION_NEEDED = 20;
const ZIP_VERSION_MADE_BY = 20;
const ZIP_GP_FLAG_UTF8 = 0x0800;
const ZIP_METHOD_STORE = 0;
const ZIP_DOS_TIME = 0;
const ZIP_DOS_DATE = 0x0021; // 1980-01-01

/**
 * Builds a deterministic, uncompressed (STORE) PKZIP archive in memory.
 * Zero external dependencies; handles 0 or more UTF-8 files.
 */
export function buildZipArchive(files: readonly StarterFile[]): Uint8Array {
  const encoder = new TextEncoder();
  const entries: EncodedZipEntry[] = [];

  let localSectionBytes = 0;
  let centralSectionBytes = 0;

  for (const file of files) {
    const normalizedPath = file.path.replace(/^\/+/, "");
    const nameBytes = encoder.encode(normalizedPath);
    const dataBytes = encoder.encode(file.content);
    const crc = crc32(dataBytes);
    const localHeaderOffset = localSectionBytes;

    entries.push({
      nameBytes,
      dataBytes,
      crc,
      localHeaderOffset,
    });

    localSectionBytes += 30 + nameBytes.length + dataBytes.length;
    centralSectionBytes += 46 + nameBytes.length;
  }

  const eocdSize = 22;
  const totalBytes = localSectionBytes + centralSectionBytes + eocdSize;
  const buffer = new Uint8Array(totalBytes);
  const view = new DataView(buffer.buffer);

  let offset = 0;

  // 1. Local file headers + raw file bytes
  for (const entry of entries) {
    view.setUint32(offset, LOCAL_FILE_HEADER_SIG, true);
    view.setUint16(offset + 4, ZIP_VERSION_NEEDED, true);
    view.setUint16(offset + 6, ZIP_GP_FLAG_UTF8, true);
    view.setUint16(offset + 8, ZIP_METHOD_STORE, true);
    view.setUint16(offset + 10, ZIP_DOS_TIME, true);
    view.setUint16(offset + 12, ZIP_DOS_DATE, true);
    view.setUint32(offset + 14, entry.crc, true);
    view.setUint32(offset + 18, entry.dataBytes.length, true);
    view.setUint32(offset + 22, entry.dataBytes.length, true);
    view.setUint16(offset + 26, entry.nameBytes.length, true);
    view.setUint16(offset + 28, 0, true); // extra field length
    offset += 30;

    buffer.set(entry.nameBytes, offset);
    offset += entry.nameBytes.length;

    buffer.set(entry.dataBytes, offset);
    offset += entry.dataBytes.length;
  }

  const centralDirOffset = offset;

  // 2. Central directory headers
  for (const entry of entries) {
    view.setUint32(offset, CENTRAL_DIR_HEADER_SIG, true);
    view.setUint16(offset + 4, ZIP_VERSION_MADE_BY, true);
    view.setUint16(offset + 6, ZIP_VERSION_NEEDED, true);
    view.setUint16(offset + 8, ZIP_GP_FLAG_UTF8, true);
    view.setUint16(offset + 10, ZIP_METHOD_STORE, true);
    view.setUint16(offset + 12, ZIP_DOS_TIME, true);
    view.setUint16(offset + 14, ZIP_DOS_DATE, true);
    view.setUint32(offset + 16, entry.crc, true);
    view.setUint32(offset + 20, entry.dataBytes.length, true);
    view.setUint32(offset + 24, entry.dataBytes.length, true);
    view.setUint16(offset + 28, entry.nameBytes.length, true);
    view.setUint16(offset + 30, 0, true); // extra field length
    view.setUint16(offset + 32, 0, true); // comment length
    view.setUint16(offset + 34, 0, true); // disk number start
    view.setUint16(offset + 36, 0, true); // internal file attributes
    view.setUint32(offset + 38, 0, true); // external file attributes
    view.setUint32(offset + 42, entry.localHeaderOffset, true);
    offset += 46;

    buffer.set(entry.nameBytes, offset);
    offset += entry.nameBytes.length;
  }

  // 3. End of central directory record
  view.setUint32(offset, END_OF_CENTRAL_DIR_SIG, true);
  view.setUint16(offset + 4, 0, true); // number of this disk
  view.setUint16(offset + 6, 0, true); // disk where central dir starts
  view.setUint16(offset + 8, entries.length, true); // entries on this disk
  view.setUint16(offset + 10, entries.length, true); // total entries
  view.setUint32(offset + 12, centralSectionBytes, true);
  view.setUint32(offset + 16, centralDirOffset, true);
  view.setUint16(offset + 20, 0, true); // comment length

  return buffer;
}

export function zipFilenameForProject(projectId: string): string {
  return `nico-starter-${projectId}.zip`;
}
