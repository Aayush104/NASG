CREATE TABLE "WebsitePage" (
    "Key" VARCHAR(40) NOT NULL PRIMARY KEY,
    "Draft" JSONB NOT NULL CHECK (jsonb_typeof("Draft") = 'object'),
    "Revision" INTEGER NOT NULL CHECK ("Revision" > 0),
    "Published" JSONB CHECK (jsonb_typeof("Published") = 'object'),
    "PublishedRevision" INTEGER CHECK ("PublishedRevision" BETWEEN 1 AND "Revision"),
    "UpdatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "PublishedAt" TIMESTAMPTZ(6),
    CHECK (("Published" IS NULL) = ("PublishedRevision" IS NULL)),
    CHECK (("Published" IS NULL) = ("PublishedAt" IS NULL))
);

CREATE TABLE "WebsitePageVersion" (
    "PageKey" VARCHAR(40) NOT NULL REFERENCES "WebsitePage"("Key") ON DELETE CASCADE ON UPDATE CASCADE,
    "Revision" INTEGER NOT NULL CHECK ("Revision" > 0),
    "Snapshot" JSONB NOT NULL CHECK (jsonb_typeof("Snapshot") = 'object'),
    "CreatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY ("PageKey", "Revision")
);
