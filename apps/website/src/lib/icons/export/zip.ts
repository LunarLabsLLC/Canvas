const crcTable = Uint32Array.from({ length: 256 }, (_, byte) => {
	let crc = byte;
	for (let i = 0; i < 8; i++) {
		crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
	}
	return crc;
});

function checksum(data: Uint8Array) {
	let crc = 0xffffffff;
	for (const byte of data) {
		crc = (crc >>> 8) ^ (crcTable[(crc ^ byte) & 255] ?? 0);
	}
	return crc ^ 0xffffffff;
}

export function zip(files: Map<string, Uint8Array<ArrayBuffer>>) {
	const content: BlobPart[] = [];
	const directory: BlobPart[] = [];
	let offset = 0;
	const encoder = new TextEncoder();
	for (const [path, data] of files) {
		const name = encoder.encode(path);
		const local = new DataView(new ArrayBuffer(30));
		local.setUint32(0, 0x04034b50, true);
		local.setUint16(4, 20, true);
		local.setUint16(12, 33, true);
		local.setUint32(14, checksum(data), true);
		local.setUint32(18, data.length, true);
		local.setUint32(22, data.length, true);
		local.setUint16(26, name.length, true);
		content.push(local, name, data);

		const entry = new DataView(new ArrayBuffer(46));
		entry.setUint32(0, 0x02014b50, true);
		entry.setUint16(4, 20, true);
		new Uint8Array(entry.buffer, 6, 26).set(new Uint8Array(local.buffer, 4));
		entry.setUint32(42, offset, true);
		directory.push(entry, name);
		offset += local.byteLength + name.length + data.length;
	}

	const records = new Blob(directory);
	const end = new DataView(new ArrayBuffer(22));
	end.setUint32(0, 0x06054b50, true);
	end.setUint16(8, files.size, true);
	end.setUint16(10, files.size, true);
	end.setUint32(12, records.size, true);
	end.setUint32(16, offset, true);
	return new Blob([...content, records, end], { type: "application/zip" });
}
