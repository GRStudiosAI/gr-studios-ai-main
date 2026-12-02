import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown, {
    defaultUrlTransform
} from "react-markdown";
import remarkGfm from "remark-gfm";

import {
    generateAnnouncements
} from "./generate-announcements.mjs";

import {
    collectImages
} from "./sync-announcement-images.mjs";

const origin = "https://grstudios.shop";
const imagePrefix = "/announcements/images/";

export function validateMarkdown(post, images) {
    const errors = [];
    const referencedImages = new Set();

    function transform(url, key) {
        const sanitized = defaultUrlTransform(url);

        if (!sanitized) {
            errors.push("Unsafe or empty URL");
            return "";
        }

        try {
            const parsed = new URL(sanitized, origin);

            if (parsed.username || parsed.password) {
                errors.push("URL credentials are prohibited");
                return "";
            }

            if (key === "src") {
                if (
                    parsed.origin !== origin ||
                    !parsed.pathname.startsWith(imagePrefix) ||
                    parsed.search ||
                    parsed.hash
                ) {
                    errors.push("Invalid static image URL");
                    return "";
                }

                const name = parsed.pathname.slice(
                    imagePrefix.length
                );

                if (
                    !/^[A-Za-z0-9][A-Za-z0-9_-]{0,119}\.(png|jpe?g|webp|gif|avif)$/i.test(name)
                ) {
                    errors.push("Invalid image filename");
                    return "";
                }

                if (!images.has(name)) {
                    errors.push(`Missing image: ${name}`);
                    return "";
                }

                referencedImages.add(name);

                return parsed.pathname;
            }

            if (
                parsed.protocol !== "https:" &&
                parsed.origin !== origin
            ) {
                errors.push("Unsupported link protocol");
                return "";
            }

            return sanitized;

        } catch {
            errors.push("Malformed URL");
            return "";
        }
    }

    const html = renderToStaticMarkup(
        React.createElement(
            ReactMarkdown,
            {
                skipHtml: true,
                remarkPlugins: [remarkGfm],
                urlTransform: transform,
                components: {
                    img: ({ src, alt }) => src
                        ? React.createElement("img", {
                            src,
                            alt: alt || ""
                        })
                        : null
                }
            },
            post.text
        )
    );

    if (errors.length) {
        throw new Error(
            `${post.id}: ${errors.join("; ")}`
        );
    }

    return {
        html,
        referencedImages
    };
}

export function runSecurityTests() {
    const images = new Set(["test.png"]);

    const render = text =>
        validateMarkdown(
            { id: "security-test", text },
            images
        );

    const cases = [
        ["Standard Markdown accepted", () => {
            assert.match(
                render("**Test**").html,
                /<strong>Test<\/strong>/
            );
        }],

        ["HTTPS links accepted", () => {
            assert.match(
                render("[Link](https://example.com)").html,
                /href="https:\/\/example.com"/
            );
        }],

        ["Relative website links accepted", () => {
            assert.match(
                render("[Home](/)").html,
                /href="\/"/
            );
        }],

        ["JavaScript URLs rejected", () => {
            assert.throws(() =>
                render("[Unsafe](javascript:alert%281%29)")
            );
        }],

        ["Data URLs rejected", () => {
            assert.throws(() =>
                render("![Image](data:image/png;base64,AAAA)")
            );
        }],

        ["External HTTP links rejected", () => {
            assert.throws(() =>
                render("[Link](http://example.com)")
            );
        }],

        ["Credential URLs rejected", () => {
            assert.throws(() =>
                render("[Link](https://user:pass@example.com)")
            );
        }],

        ["Raw script HTML removed", () => {
            assert.doesNotMatch(
                render("<script>alert(1)</script>").html,
                /<script/i
            );
        }],

        ["Raw iframe HTML removed", () => {
            assert.doesNotMatch(
                render('<iframe src="https://example.com"></iframe>').html,
                /<iframe/i
            );
        }],

        ["Raw event handlers removed", () => {
            assert.doesNotMatch(
                render('<img src="x" onerror="alert(1)">').html,
                /onerror\s*=/i
            );
        }],

        ["Existing static image accepted", () => {
            const result = render(
                "![Image](/announcements/images/test.png)"
            );

            assert.ok(
                result.referencedImages.has("test.png")
            );
        }],

        ["Missing static image rejected", () => {
            assert.throws(() =>
                render("![Image](/announcements/images/missing.png)")
            );
        }],

        ["External image rejected", () => {
            assert.throws(() =>
                render("![Image](https://example.com/test.png)")
            );
        }],

        ["Image traversal rejected", () => {
            assert.throws(() =>
                render("![Image](/announcements/images/../test.png)")
            );
        }],

        ["SVG image rejected", () => {
            assert.throws(() =>
                render("![Image](/announcements/images/test.svg)")
            );
        }],

        ["Markdown reference images validated", () => {
            assert.throws(() =>
                render(
                    "![Image][asset]\n\n" +
                    "[asset]: /announcements/images/missing.png"
                )
            );
        }],

        ["Image query strings rejected", () => {
            assert.throws(() =>
                render("![Image](/announcements/images/test.png?v=1)")
            );
        }],

        ["Code blocks remain text", () => {
            assert.doesNotThrow(() =>
                render("`javascript:alert(1)`")
            );
        }]
    ];

    for (const [name, test] of cases) {
        test();
        console.log(`[PASS] ${name}`);
    }

    console.log(
        `Security tests passed: ${cases.length}/${cases.length}`
    );
}

export function readOfficialAnnouncement(wikiDirectory) {
    const filename =
        "GR-Studios-AI-LLC-\u2014-Official-Announcements.md";

    const source = path.join(wikiDirectory, filename);
    const info = fs.lstatSync(source);

    if (!info.isFile() || info.isSymbolicLink()) {
        throw new Error("Invalid official Wiki page");
    }

    if (info.size > 512000) {
        throw new Error("Official Wiki page too large");
    }

    const text = fs.readFileSync(source, "utf8")
        .replace(/^\uFEFF/, "")
        .trim();

    if (!text || text.length > 100000) {
        throw new Error("Invalid official Wiki content");
    }

    return {
        id: "official-announcements",
        status: "published",
        text
    };
}

export function validatePublication(wikiDirectory) {
    const posts = generateAnnouncements(wikiDirectory);
    const assets = collectImages(wikiDirectory);

    const images = new Set(
        assets.map(image => image.name)
    );

    const referenced = new Set();

    const official = readOfficialAnnouncement(wikiDirectory);

    for (const post of [...posts, official]) {
        const result = validateMarkdown(post, images);

        for (const name of result.referencedImages) {
            referenced.add(name);
        }

        console.log(`[PASS] Announcement validated: ${post.id}`);
    }

    console.log(`Published announcements: ${posts.length}`);
    console.log(`Available Wiki images: ${images.size}`);
    console.log(`Referenced images: ${referenced.size}`);
    console.log(`Unreferenced images: ${images.size - referenced.size}`);

    return {
        posts: posts.length,
        images: images.size,
        referenced: referenced.size
    };
}

if (
    process.argv[1] &&
    import.meta.url === pathToFileURL(
        path.resolve(process.argv[1])
    ).href
) {
    try {
        const wiki = process.argv[2];

        if (!wiki) {
            throw new Error(
                "Usage: node validate-announcements.mjs <wiki-directory>"
            );
        }

        runSecurityTests();
        validatePublication(wiki);

        console.log("Announcement publication validation passed");

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}
