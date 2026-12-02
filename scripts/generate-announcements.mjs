import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const excludedPages = new Set([
    "Announcement-Management.md",
    "Announcement-Template.md"
]);

const requiredFields = [
    "title",
    "publishedAt",
    "updatedAt",
    "category",
    "pinned",
    "status"
];

function fail(file, message) {
    throw new Error(`${file}: ${message}`);
}

function parseString(value, file, key) {
    if (value.startsWith('"')) {
        try {
            value = JSON.parse(value);
        } catch {
            fail(file, `Invalid quoted value for ${key}`);
        }
    }

    if (typeof value !== "string" || !value.trim()) {
        fail(file, `Invalid value for ${key}`);
    }

    return value.trim();
}

function validateDate(value, file, key) {
    if (
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value) ||
        !Number.isFinite(Date.parse(value))
    ) {
        fail(file, `Invalid UTC date for ${key}`);
    }

    const normalized = new Date(value).toISOString();

    const expected = value.includes(".")
        ? value
        : value.replace("Z", ".000Z");

    if (normalized !== expected) {
        fail(file, `Invalid calendar date for ${key}`);
    }

    return normalized;
}

export function parseAnnouncement(file, source) {
    const normalized = source
        .replace(/^\uFEFF/, "")
        .replace(/\r\n?/g, "\n");

    const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(normalized);

    if (!match) {
        fail(file, "Missing announcement metadata");
    }

    const metadata = Object.create(null);

    for (const line of match[1].split("\n")) {
        if (!line.trim()) continue;

        const field = /^([A-Za-z][A-Za-z0-9]*):\s*(.*?)\s*$/.exec(line);

        if (!field) {
            fail(file, "Invalid metadata line");
        }

        const [, key, value] = field;

        if (!requiredFields.includes(key)) {
            fail(file, `Unsupported metadata field: ${key}`);
        }

        if (Object.hasOwn(metadata, key)) {
            fail(file, `Duplicate metadata field: ${key}`);
        }

        metadata[key] = parseString(value, file, key);
    }

    for (const key of requiredFields) {
        if (!Object.hasOwn(metadata, key)) {
            fail(file, `Missing metadata field: ${key}`);
        }
    }

    const id = file
        .replace(/^Announcement-/, "")
        .replace(/\.md$/, "");

    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,119}$/.test(id)) {
        fail(file, "Invalid announcement identifier");
    }

    if (!["published", "draft", "archived"].includes(metadata.status)) {
        fail(file, "Invalid publication status");
    }

    if (!["true", "false"].includes(metadata.pinned)) {
        fail(file, "Pinned must be true or false");
    }

    const publishedAt = validateDate(
        metadata.publishedAt,
        file,
        "publishedAt"
    );

    const updatedAt = validateDate(
        metadata.updatedAt,
        file,
        "updatedAt"
    );

    if (updatedAt < publishedAt) {
        fail(file, "Updated date precedes publication date");
    }

    const text = normalized.slice(match[0].length).trim();

    if (metadata.status === "published" && !text) {
        fail(file, "Published announcement has no content");
    }

    if (metadata.title.length > 120) {
        fail(file, "Title exceeds 120 characters");
    }

    if (metadata.category.length > 100) {
        fail(file, "Category exceeds 100 characters");
    }

    if (text.length > 100000) {
        fail(file, "Announcement content exceeds size limit");
    }

    return {
        id,
        title: metadata.title,
        text,
        bodyFormat: "markdown",
        publishedAt,
        updatedAt,
        category: metadata.category,
        pinned: metadata.pinned === "true",
        status: metadata.status
    };
}

export function generateAnnouncements(wikiDirectory) {
    const root = path.resolve(wikiDirectory);

    if (!fs.statSync(root).isDirectory()) {
        throw new Error("Wiki directory is invalid");
    }

    if (!fs.statSync(path.join(root, "GR-Studios-AI-LLC-—-Official-Announcements.md")).isFile()) {
        throw new Error("Official Wiki announcements page is missing");
    }

    const entries = fs.readdirSync(root, {
        withFileTypes: true
    });

    const posts = [];
    const identifiers = new Set();

    for (const entry of entries) {
        if (
            !entry.name.startsWith("Announcement-") ||
            !entry.name.endsWith(".md") ||
            excludedPages.has(entry.name)
        ) {
            continue;
        }

        if (!entry.isFile() || entry.isSymbolicLink()) {
            fail(entry.name, "Invalid announcement file");
        }

        const filename = path.join(root, entry.name);

        if (fs.statSync(filename).size > 512000) {
            fail(entry.name, "Announcement file too large");
        }

        const post = parseAnnouncement(
            entry.name,
            fs.readFileSync(filename, "utf8")
        );

        const identity = post.id.toLowerCase();

        if (identifiers.has(identity)) {
            fail(entry.name, "Duplicate announcement identifier");
        }

        identifiers.add(identity);

        if (post.status === "published") {
            posts.push(post);
        }
    }

    posts.sort((a, b) =>
        Number(b.pinned) - Number(a.pinned) ||
        b.publishedAt.localeCompare(a.publishedAt) ||
        a.id.localeCompare(b.id)
    );

    return posts;
}

function main() {
    const [wikiDirectory, outputFile] = process.argv.slice(2);

    if (!wikiDirectory || !outputFile) {
        throw new Error(
            "Usage: node generate-announcements.mjs <wiki-directory> <output-file>"
        );
    }

    // Validate every announcement before writing output.
    const posts = generateAnnouncements(wikiDirectory);

    const output = path.resolve(outputFile);

    fs.mkdirSync(path.dirname(output), {
        recursive: true
    });

    fs.writeFileSync(
        output,
        JSON.stringify(posts, null, 2) + "\n",
        "utf8"
    );

    console.log(`Published announcements: ${posts.length}`);
    console.log(`Static JSON generated: ${output}`);
}

if (
    process.argv[1] &&
    import.meta.url === pathToFileURL(
        path.resolve(process.argv[1])
    ).href
) {
    try {
        main();
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}
