CREATE TABLE "ActivityLogs" (
  "Id" SERIAL PRIMARY KEY,
  "Action" TEXT NOT NULL,
  "Module" TEXT NOT NULL,
  "Description" TEXT NOT NULL,
  "Actor" TEXT NOT NULL,
  "CreatedAt" TIMESTAMPTZ(6) NOT NULL,
  "UpdatedAt" TIMESTAMPTZ(6) NOT NULL,
  "IsDeleted" BOOLEAN NOT NULL,
  "DeletedAt" TIMESTAMPTZ(6),
  "CreatedBy" TEXT,
  "UpdatedBy" TEXT
);

CREATE TABLE "Announcements" (
  "Id" SERIAL PRIMARY KEY,
  "Title" TEXT NOT NULL,
  "Description" TEXT NOT NULL,
  "AnnouncementDate" TIMESTAMPTZ(6) NOT NULL,
  "Priority" INTEGER NOT NULL,
  "AttachmentUrl" TEXT,
  "StartDate" TIMESTAMPTZ(6),
  "EndDate" TIMESTAMPTZ(6),
  "Status" INTEGER NOT NULL,
  "CreatedAt" TIMESTAMPTZ(6) NOT NULL,
  "UpdatedAt" TIMESTAMPTZ(6) NOT NULL,
  "IsDeleted" BOOLEAN NOT NULL,
  "DeletedAt" TIMESTAMPTZ(6),
  "CreatedBy" TEXT,
  "UpdatedBy" TEXT
);

CREATE TABLE "AspNetRoles" (
  "Id" TEXT PRIMARY KEY,
  "Name" VARCHAR(256),
  "NormalizedName" VARCHAR(256),
  "ConcurrencyStamp" TEXT
);

CREATE TABLE "AspNetUsers" (
  "Id" TEXT PRIMARY KEY,
  "FullName" TEXT NOT NULL,
  "IsActive" BOOLEAN NOT NULL,
  "LastLoginAt" TIMESTAMPTZ(6),
  "UserName" VARCHAR(256),
  "NormalizedUserName" VARCHAR(256),
  "Email" VARCHAR(256),
  "NormalizedEmail" VARCHAR(256),
  "EmailConfirmed" BOOLEAN NOT NULL,
  "PasswordHash" TEXT,
  "SecurityStamp" TEXT,
  "ConcurrencyStamp" TEXT,
  "PhoneNumber" TEXT,
  "PhoneNumberConfirmed" BOOLEAN NOT NULL,
  "TwoFactorEnabled" BOOLEAN NOT NULL,
  "LockoutEnd" TIMESTAMPTZ(6),
  "LockoutEnabled" BOOLEAN NOT NULL,
  "AccessFailedCount" INTEGER NOT NULL,
  "Address" TEXT,
  "CreatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "AspNetRoleClaims" (
  "Id" SERIAL PRIMARY KEY,
  "RoleId" TEXT NOT NULL,
  "ClaimType" TEXT,
  "ClaimValue" TEXT,
  CONSTRAINT "FK_AspNetRoleClaims_AspNetRoles_RoleId" FOREIGN KEY ("RoleId") REFERENCES "AspNetRoles"("Id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE TABLE "AspNetUserClaims" (
  "Id" SERIAL PRIMARY KEY,
  "UserId" TEXT NOT NULL,
  "ClaimType" TEXT,
  "ClaimValue" TEXT,
  CONSTRAINT "FK_AspNetUserClaims_AspNetUsers_UserId" FOREIGN KEY ("UserId") REFERENCES "AspNetUsers"("Id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE TABLE "AspNetUserLogins" (
  "LoginProvider" TEXT NOT NULL,
  "ProviderKey" TEXT NOT NULL,
  "ProviderDisplayName" TEXT,
  "UserId" TEXT NOT NULL,
  CONSTRAINT "PK_AspNetUserLogins" PRIMARY KEY ("LoginProvider", "ProviderKey"),
  CONSTRAINT "FK_AspNetUserLogins_AspNetUsers_UserId" FOREIGN KEY ("UserId") REFERENCES "AspNetUsers"("Id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE TABLE "AspNetUserRoles" (
  "UserId" TEXT NOT NULL,
  "RoleId" TEXT NOT NULL,
  CONSTRAINT "PK_AspNetUserRoles" PRIMARY KEY ("UserId", "RoleId"),
  CONSTRAINT "FK_AspNetUserRoles_AspNetRoles_RoleId" FOREIGN KEY ("RoleId") REFERENCES "AspNetRoles"("Id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "FK_AspNetUserRoles_AspNetUsers_UserId" FOREIGN KEY ("UserId") REFERENCES "AspNetUsers"("Id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE TABLE "AspNetUserTokens" (
  "UserId" TEXT NOT NULL,
  "LoginProvider" TEXT NOT NULL,
  "Name" TEXT NOT NULL,
  "Value" TEXT,
  CONSTRAINT "PK_AspNetUserTokens" PRIMARY KEY ("UserId", "LoginProvider", "Name"),
  CONSTRAINT "FK_AspNetUserTokens_AspNetUsers_UserId" FOREIGN KEY ("UserId") REFERENCES "AspNetUsers"("Id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE TABLE "Blogs" (
  "Id" SERIAL PRIMARY KEY,
  "Title" TEXT NOT NULL,
  "Slug" TEXT NOT NULL,
  "FeaturedImage" TEXT,
  "Author" TEXT NOT NULL,
  "Category" TEXT NOT NULL,
  "Tags" TEXT,
  "Content" TEXT NOT NULL,
  "SeoTitle" TEXT,
  "SeoDescription" TEXT,
  "PublishDate" TIMESTAMPTZ(6),
  "Status" INTEGER NOT NULL,
  "CreatedAt" TIMESTAMPTZ(6) NOT NULL,
  "UpdatedAt" TIMESTAMPTZ(6) NOT NULL,
  "IsDeleted" BOOLEAN NOT NULL,
  "DeletedAt" TIMESTAMPTZ(6),
  "CreatedBy" TEXT,
  "UpdatedBy" TEXT
);

CREATE TABLE "Conferences" (
  "Id" SERIAL PRIMARY KEY,
  "ConferenceName" TEXT NOT NULL,
  "Theme" TEXT NOT NULL,
  "Description" TEXT NOT NULL,
  "ConferenceDate" TIMESTAMPTZ(6) NOT NULL,
  "ConferenceTime" INTERVAL,
  "Venue" TEXT NOT NULL,
  "Organizer" TEXT NOT NULL,
  "Speakers" TEXT,
  "Image" TEXT,
  "BrochureUrl" TEXT,
  "RegistrationLink" TEXT,
  "IsRegistrationOpen" BOOLEAN NOT NULL,
  "Status" INTEGER NOT NULL,
  "CreatedAt" TIMESTAMPTZ(6) NOT NULL,
  "UpdatedAt" TIMESTAMPTZ(6) NOT NULL,
  "IsDeleted" BOOLEAN NOT NULL,
  "DeletedAt" TIMESTAMPTZ(6),
  "CreatedBy" TEXT,
  "UpdatedBy" TEXT
);

CREATE TABLE "Events" (
  "Id" SERIAL PRIMARY KEY,
  "EventTitle" TEXT NOT NULL,
  "Description" TEXT NOT NULL,
  "EventDate" TIMESTAMPTZ(6) NOT NULL,
  "EventTime" INTERVAL,
  "Location" TEXT NOT NULL,
  "Organizer" TEXT NOT NULL,
  "Image" TEXT,
  "RegistrationLink" TEXT,
  "Status" INTEGER NOT NULL,
  "CreatedAt" TIMESTAMPTZ(6) NOT NULL,
  "UpdatedAt" TIMESTAMPTZ(6) NOT NULL,
  "IsDeleted" BOOLEAN NOT NULL,
  "DeletedAt" TIMESTAMPTZ(6),
  "CreatedBy" TEXT,
  "UpdatedBy" TEXT,
  "ShortDescription" TEXT
);

CREATE TABLE "GalleryAlbums" (
  "Id" SERIAL PRIMARY KEY,
  "AlbumName" TEXT NOT NULL,
  "Description" TEXT,
  "CoverImage" TEXT,
  "AlbumDate" TIMESTAMPTZ(6) NOT NULL,
  "Status" INTEGER NOT NULL,
  "CreatedAt" TIMESTAMPTZ(6) NOT NULL,
  "UpdatedAt" TIMESTAMPTZ(6) NOT NULL,
  "IsDeleted" BOOLEAN NOT NULL,
  "DeletedAt" TIMESTAMPTZ(6),
  "CreatedBy" TEXT,
  "UpdatedBy" TEXT
);

CREATE TABLE "GalleryImages" (
  "Id" SERIAL PRIMARY KEY,
  "AlbumId" INTEGER NOT NULL,
  "ImageUrl" TEXT NOT NULL,
  "Caption" TEXT,
  "SortOrder" INTEGER NOT NULL,
  "Status" INTEGER NOT NULL,
  "CreatedAt" TIMESTAMPTZ(6) NOT NULL,
  "UpdatedAt" TIMESTAMPTZ(6) NOT NULL,
  "IsDeleted" BOOLEAN NOT NULL,
  "DeletedAt" TIMESTAMPTZ(6),
  "CreatedBy" TEXT,
  "UpdatedBy" TEXT,
  CONSTRAINT "FK_GalleryImages_GalleryAlbums_AlbumId" FOREIGN KEY ("AlbumId") REFERENCES "GalleryAlbums"("Id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE TABLE "MembershipTypes" (
  "Id" SERIAL PRIMARY KEY,
  "TypeName" TEXT NOT NULL,
  "Description" TEXT,
  "AnnualFee" DECIMAL(18,2),
  "IsActive" BOOLEAN NOT NULL,
  "CreatedAt" TIMESTAMPTZ(6) NOT NULL,
  "UpdatedAt" TIMESTAMPTZ(6) NOT NULL,
  "IsDeleted" BOOLEAN NOT NULL,
  "DeletedAt" TIMESTAMPTZ(6),
  "CreatedBy" TEXT,
  "UpdatedBy" TEXT
);

CREATE TABLE "Members" (
  "Id" SERIAL PRIMARY KEY,
  "FullName" TEXT NOT NULL,
  "Email" TEXT NOT NULL,
  "Phone" TEXT,
  "Address" TEXT,
  "MembershipTypeId" INTEGER NOT NULL,
  "Status" INTEGER NOT NULL,
  "ApplicationDate" TIMESTAMPTZ(6),
  "ApprovalDate" TIMESTAMPTZ(6),
  "MembershipStartDate" TIMESTAMPTZ(6),
  "MembershipEndDate" TIMESTAMPTZ(6),
  "RejectionReason" TEXT,
  "DocumentUrl" TEXT,
  "MemberNumber" TEXT,
  "ReviewedBy" TEXT,
  "CreatedAt" TIMESTAMPTZ(6) NOT NULL,
  "UpdatedAt" TIMESTAMPTZ(6) NOT NULL,
  "IsDeleted" BOOLEAN NOT NULL,
  "DeletedAt" TIMESTAMPTZ(6),
  "CreatedBy" TEXT,
  "UpdatedBy" TEXT,
  "ApplicationDataJson" TEXT,
  "FirstName" TEXT NOT NULL DEFAULT '',
  "LastName" TEXT NOT NULL DEFAULT '',
  "MiddleName" TEXT,
  "PaymentVoucherUrl" VARCHAR(500),
  CONSTRAINT "FK_Members_MembershipTypes_MembershipTypeId" FOREIGN KEY ("MembershipTypeId") REFERENCES "MembershipTypes"("Id") ON DELETE RESTRICT ON UPDATE NO ACTION
);

CREATE TABLE "News" (
  "Id" SERIAL PRIMARY KEY,
  "Title" TEXT NOT NULL,
  "Category" TEXT NOT NULL,
  "ShortDescription" TEXT NOT NULL,
  "FullContent" TEXT NOT NULL,
  "FeaturedImage" TEXT,
  "Tags" TEXT,
  "PublishDate" TIMESTAMPTZ(6),
  "Status" INTEGER NOT NULL,
  "CreatedAt" TIMESTAMPTZ(6) NOT NULL,
  "UpdatedAt" TIMESTAMPTZ(6) NOT NULL,
  "IsDeleted" BOOLEAN NOT NULL,
  "DeletedAt" TIMESTAMPTZ(6),
  "CreatedBy" TEXT,
  "UpdatedBy" TEXT
);

CREATE TABLE "__EFMigrationsHistory" (
  "MigrationId" VARCHAR(150) NOT NULL,
  "ProductVersion" VARCHAR(32) NOT NULL,
  CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

CREATE INDEX "IX_AspNetRoleClaims_RoleId" ON "AspNetRoleClaims"("RoleId");
CREATE UNIQUE INDEX "RoleNameIndex" ON "AspNetRoles"("NormalizedName");
CREATE INDEX "IX_AspNetUserClaims_UserId" ON "AspNetUserClaims"("UserId");
CREATE INDEX "IX_AspNetUserLogins_UserId" ON "AspNetUserLogins"("UserId");
CREATE INDEX "IX_AspNetUserRoles_RoleId" ON "AspNetUserRoles"("RoleId");
CREATE UNIQUE INDEX "UserNameIndex" ON "AspNetUsers"("NormalizedUserName");
CREATE INDEX "EmailIndex" ON "AspNetUsers"("NormalizedEmail");
CREATE UNIQUE INDEX "IX_Blogs_Slug" ON "Blogs"("Slug");
CREATE INDEX "IX_GalleryImages_AlbumId" ON "GalleryImages"("AlbumId");
CREATE UNIQUE INDEX "IX_Members_Email" ON "Members"("Email");
CREATE INDEX "IX_Members_MembershipTypeId" ON "Members"("MembershipTypeId");
