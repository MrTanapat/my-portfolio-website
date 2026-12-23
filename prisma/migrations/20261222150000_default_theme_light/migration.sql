-- Redesign v3 (Task 2.3): light mode becomes the default theme.
-- Only changes the column default for NEW rows. The existing "default"
-- SiteConfig row keeps its value; switch it in Admin > Config.
ALTER TABLE "SiteConfig" ALTER COLUMN "defaultTheme" SET DEFAULT 'light';
