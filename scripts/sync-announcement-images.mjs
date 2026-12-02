import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_TOTAL_BYTES = 100 * 1024 * 1024;

export function validateImage(name, data) {
    if (
        !/^[A-Za-z0-9][A-Za-z0-9_-]{0,119}\.(png|jpe?g|webp|gif|avif)$/i.test(name)
    ) {
        throw new Error(`Unsupported image filename: ${name}`);
    }

    if (
        !Buffer.isBuffer(data) ||
        data.length < 16 ||
        data.length > MAX_IMAGE_BYTES
    ) {
        throw new Error(`Invalid image size: ${name}`);
    }

    const ext = path.extname(name).toLowerCase();

    let valid = false;

    switch (ext) {
        case ".png":
            valid = data.subarray(0, 8).equals(
                Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
            );
            break;

        case ".jpg":
        case ".jpeg":
            valid =
                data[0] === 255 &&
                data[1] === 216 &&
                data[2] === 255;
            break;

        case ".webp":
            valid =
                data.toString("ascii", 0, 4) === "RIFF" &&
                data.toString("ascii", 8, 12) === "WEBP" &&
                data.readUInt32LE(4) === data.length - 8;
            break;

        case ".gif":
            valid = ["GIF87a", "GIF89a"].includes(
                data.toString("ascii", 0, 6)
            );
            break;

        case ".avif":
            valid =
                data.toString("ascii", 4, 8) === "ftyp" &&
                ["avif", "avis"].includes(
                    data.toString("ascii", 8, 12)
                );
            break;
    }

    if (!valid) {
        throw new Error(`Invalid image signature: ${name}`);
    }

    return true;
}

export function collectImages(wikiDirectory) {
    const directory = path.join(
        path.resolve(wikiDirectory),
        "images"
    );

    if (!fs.existsSync(directory)) {
        return [];
    }

    const stat = fs.lstatSync(directory);

    if (!stat.isDirectory() || stat.isSymbolicLink()) {
        throw new Error("Invalid Wiki image directory");
    }

    const images = [];
    const names = new Set();
    let totalBytes = 0;

    for (const entry of fs.readdirSync(directory, {
        withFileTypes: true
    })) {
        if (entry.name === ".gitkeep") continue;

        if (!entry.isFile() || entry.isSymbolicLink()) {
            throw new Error(
                `Unsupported image directory entry: ${entry.name}`
            );
        }

        const identity = entry.name.toLowerCase();

        if (names.has(identity)) {
            throw new Error(
                `Duplicate image filename: ${entry.name}`
            );
        }

        names.add(identity);

        const filename = path.join(directory, entry.name);
        const size = fs.statSync(filename).size;

        if (size > MAX_IMAGE_BYTES) {
            throw new Error(`Image too large: ${entry.name}`);
        }

        totalBytes += size;

        if (totalBytes > MAX_TOTAL_BYTES) {
            throw new Error("Total image size limit exceeded");
        }

        const data = fs.readFileSync(filename);

        validateImage(entry.name, data);

        images.push({
            name: entry.name,
            data
        });
    }

    return images;
}

export function syncImages(wikiDirectory, outputDirectory) {
    const images = collectImages(wikiDirectory);
    const output = path.resolve(outputDirectory);

    if (fs.existsSync(output)) {
        throw new Error(
            "Image output directory already exists; use a fresh build directory"
        );
    }

    fs.mkdirSync(output, { recursive: true });

    for (const image of images) {
        fs.writeFileSync(
            path.join(output, image.name),
            image.data,
            { flag: "wx" }
        );
    }

    return images.length;
}

if (
    process.argv[1] &&
    import.meta.url === pathToFileURL(
        path.resolve(process.argv[1])
    ).href
) {
    try {
        const [wiki, output] = process.argv.slice(2);

        if (!wiki || !output) {
            throw new Error(
                "Usage: node sync-announcement-images.mjs <wiki> <output>"
            );
        }

        const count = syncImages(wiki, output);

        console.log(`Static announcement images copied: ${count}`);
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}
