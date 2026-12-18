-- CreateTable
CREATE TABLE "recommendations" (
    "id" TEXT NOT NULL,
    "author_name" TEXT NOT NULL,
    "author_role" TEXT,
    "company" TEXT,
    "relationship" TEXT,
    "content" TEXT NOT NULL,
    "author_url" TEXT,
    "file_url" TEXT,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "is_visible" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "recommendations_is_visible_display_order_idx" ON "recommendations"("is_visible", "display_order");
