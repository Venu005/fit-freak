import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";
export const config = {
  projectId: "ghfmt7hv",
  dataset: "production",
  apiVersion: "2024-01-01",
  useCdn: false,
};

export const client = createClient(config);

const adminConfig = {
  ...config,
  token: process.env.EXPO_PUBLIC_SANITY_API_TOKEN,
};

export const adminClient = createClient(adminConfig);

const builder = imageUrlBuilder(client);
export const urlFor = (source: string) => builder.image(source);
