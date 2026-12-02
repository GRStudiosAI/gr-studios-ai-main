import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import {
    generateAnnouncements
} from "./generate-announcements.mjs";

import {
    collectImages
} from "./sync-announcement-images.mjs";

import {
    validateMarkdown,
    readOfficialAnnouncement
} from "./validate-announcements.mjs";

export function selectPublicationImages(posts, assets) {
    const available = new Set(
        assets.map(asset => asset.name)
    );

    const referenced = new Set();

    for (const post of posts) {
        if (post.status !== "published") continue;

        const result = validateMarkdown(post, available);

        for (const name of result.referencedImages) {
            referenced.add(name);
        }
    }

    return assets.filter(
        asset => referenced.has(asset.name)
    );
}

export function preparePublication(wikiDirectory) {
    const posts = generateAnnouncements(wikiDirectory);
    const assets = collectImages(wikiDirectory);

    const official = readOfficialAnnouncement(wikiDirectory);

    const images = selectPublicationImages(
        [...posts, official],
        assets
    );

    return {
        posts,
        images,
        excludedImages: assets.length - images.length
    };
}

export function publishAnnouncements(
    wikiDirectory,
    outputDirectory
) {
    const publication = preparePublication(wikiDirectory);

    const output = path.resolve(outputDirectory);
    const imageDirectory = path.join(output, "images");
    const jsonFile = path.join(output, "posts.json");

    if (
        fs.existsSync(imageDirectory) ||
        fs.existsSync(jsonFile)
    ) {
        throw new Error(
            "Announcement output already exists"
        );
    }

    fs.mkdirSync(imageDirectory, {
        recursive: true
    });

    for (const image of publication.images) {
        fs.writeFileSync(
            path.join(imageDirectory, image.name),
            image.data,
            { flag: "wx" }
        );
    }

    fs.writeFileSync(
        jsonFile,
        JSON.stringify(publication.posts, null, 2) + "\n",
        {
            encoding: "utf8",
            flag: "wx"
        }
    );

    console.log(
        `Published announcements: ${publication.posts.length}`
    );

    console.log(
        `Published images: ${publication.images.length}`
    );

    console.log(
        `Unreferenced images excluded: ${publication.excludedImages}`
    );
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
                "Usage: node publish-announcements.mjs <wiki> <output>"
            );
        }

        publishAnnouncements(wiki, output);

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}
