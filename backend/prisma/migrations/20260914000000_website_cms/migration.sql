CREATE TABLE "WebsiteSection" (
    "Key" TEXT NOT NULL,
    "Content" JSONB NOT NULL,
    "Revision" INTEGER NOT NULL DEFAULT 1,
    "UpdatedAt" TIMESTAMP(3) NOT NULL,
    "UpdatedBy" TEXT NOT NULL,
    CONSTRAINT "WebsiteSection_pkey" PRIMARY KEY ("Key")
);

CREATE TABLE "WebsiteEnquiry" (
    "Id" SERIAL NOT NULL,
    "FirstName" TEXT NOT NULL,
    "LastName" TEXT NOT NULL,
    "Email" TEXT NOT NULL,
    "Phone" TEXT NOT NULL,
    "Message" TEXT NOT NULL,
    "CreatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ReadAt" TIMESTAMP(3),
    CONSTRAINT "WebsiteEnquiry_pkey" PRIMARY KEY ("Id")
);
